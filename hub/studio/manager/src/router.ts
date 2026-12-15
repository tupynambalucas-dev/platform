import { z } from 'zod';
import { verifyCloudflareAccessJwt } from './security/access-jwt.js';
import type { BucketKind, R2BucketLike, StudioManagerEnv } from './types.js';

function buildSecurityHeaders(): Headers {
  return new Headers({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'private, no-store',
  });
}

const BucketSchema = z.enum(['assets', 'creative']);

const RenameBodySchema = z.object({
  bucket: BucketSchema,
  fromKey: z.string().min(1),
  toKey: z.string().min(1),
  deleteOriginal: z.boolean().default(true),
});

function jsonResponse(payload: unknown, status = 200): Response {
  const headers = buildSecurityHeaders();
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(payload), { status, headers });
}

function sanitizeKey(rawKey: string): string {
  const cleaned = rawKey.replace(/\\/g, '/').replace(/^\/+/, '').replace(/\.\./g, '');
  if (!cleaned || cleaned.endsWith('/')) {
    throw new Error('Invalid object key');
  }
  return cleaned;
}

function deriveCategory(key: string): string {
  const first = key.split('/')[0];
  return first && first.length > 0 ? first : 'uncategorized';
}

function getBucket(env: StudioManagerEnv, kind: BucketKind): R2BucketLike {
  return kind === 'creative' ? env.STUDIO_CREATIVE : env.STUDIO_ASSETS;
}

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function handleStudioManagerRequest(
  request: Request,
  env: StudioManagerEnv,
): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === '/health' && request.method === 'GET') {
    return jsonResponse({
      status: 'ok',
      service: 'tupynambalucas-hub-studio-manager',
      timestamp: new Date().toISOString(),
      bindings: {
        assetsBucket: Boolean(env.STUDIO_ASSETS),
        creativeBucket: Boolean(env.STUDIO_CREATIVE),
        accessConfigured: Boolean(
          env.ACCESS_POLICY_AUD !== undefined &&
          env.ACCESS_POLICY_AUD !== '' &&
          env.ACCESS_TEAM_DOMAIN !== undefined &&
          env.ACCESS_TEAM_DOMAIN !== '',
        ),
      },
    });
  }

  if (url.pathname.startsWith('/api/v1/')) {
    const auth = await verifyCloudflareAccessJwt(request, env);
    if (!auth.authenticated) {
      return jsonResponse({ error: 'Unauthorized', detail: auth.reason }, 401);
    }

    if (url.pathname === '/api/v1/assets' && request.method === 'GET') {
      const parsedBucket = BucketSchema.safeParse(url.searchParams.get('bucket') ?? 'assets');
      if (!parsedBucket.success) {
        return jsonResponse({ error: 'Invalid bucket parameter' }, 400);
      }

      const bucketKind = parsedBucket.data;
      const prefix = url.searchParams.get('prefix') ?? undefined;
      const bucket = getBucket(env, bucketKind);
      const listed = await bucket.list({
        prefix,
        limit: 500,
        include: ['httpMetadata', 'customMetadata'],
      });

      const cdnBase = (env.CDN_BASE_URL ?? 'https://cdn.tupynambalucas.dev').replace(/\/$/, '');
      const hashGroups = new Map<string, string[]>();

      const items = listed.objects.map((obj) => {
        const sha256 = obj.customMetadata?.sha256 ?? '';
        const category = obj.customMetadata?.category ?? deriveCategory(obj.key);
        if (sha256) {
          const list = hashGroups.get(sha256) ?? [];
          list.push(obj.key);
          hashGroups.set(sha256, list);
        }
        return {
          key: obj.key,
          size: obj.size,
          etag: obj.etag,
          uploaded: obj.uploaded.toISOString(),
          contentType: obj.httpMetadata?.contentType ?? 'application/octet-stream',
          sha256,
          category,
          cdnUrl: bucketKind === 'assets' ? `${cdnBase}/${obj.key}` : null,
        };
      });

      const duplicates = Array.from(hashGroups.entries())
        .filter(([, keys]) => keys.length > 1)
        .map(([sha256, keys]) => ({ sha256, keys }));

      return jsonResponse({
        bucket: bucketKind,
        user: auth.email,
        count: items.length,
        duplicates,
        items,
      });
    }

    if (url.pathname === '/api/v1/assets/upload' && request.method === 'POST') {
      const form = await request.formData();
      const parsedBucket = BucketSchema.safeParse(form.get('bucket') ?? 'assets');
      const fileEntry = form.get('file');
      const categoryEntry = form.get('category');
      const keyEntry = form.get('key');
      const categoryRaw = typeof categoryEntry === 'string' ? categoryEntry.trim() : '';
      const customKeyRaw = typeof keyEntry === 'string' ? keyEntry.trim() : '';

      if (!parsedBucket.success || !(fileEntry instanceof File)) {
        return jsonResponse({ error: 'Missing file or invalid bucket' }, 400);
      }

      const bucketKind = parsedBucket.data;
      const bucket = getBucket(env, bucketKind);
      const rawKey =
        customKeyRaw || (categoryRaw ? `${categoryRaw}/${fileEntry.name}` : fileEntry.name);
      const key = sanitizeKey(rawKey);
      const category = categoryRaw || deriveCategory(key);

      const arrayBuffer = await fileEntry.arrayBuffer();
      const sha256 = await computeSha256Hex(arrayBuffer);

      const existing = await bucket.list({ limit: 500, include: ['customMetadata'] });
      const duplicateMatch = existing.objects.find(
        (o) => o.customMetadata?.sha256 === sha256 && o.key !== key,
      );

      await bucket.put(key, arrayBuffer, {
        httpMetadata: {
          contentType: fileEntry.type || 'application/octet-stream',
          cacheControl:
            bucketKind === 'assets' ? 'public, max-age=31536000, immutable' : 'private, no-store',
        },
        customMetadata: {
          sha256,
          category,
          uploadedBy: auth.email ?? 'unknown',
        },
      });

      const cdnBase = (env.CDN_BASE_URL ?? 'https://cdn.tupynambalucas.dev').replace(/\/$/, '');
      return jsonResponse(
        {
          ok: true,
          bucket: bucketKind,
          key,
          size: arrayBuffer.byteLength,
          sha256,
          category,
          cdnUrl: bucketKind === 'assets' ? `${cdnBase}/${key}` : null,
          duplicateOf: duplicateMatch?.key ?? null,
        },
        201,
      );
    }

    if (url.pathname === '/api/v1/assets/download' && request.method === 'GET') {
      const parsedBucket = BucketSchema.safeParse(url.searchParams.get('bucket') ?? 'assets');
      const rawKey = url.searchParams.get('key') ?? '';
      if (!parsedBucket.success || !rawKey) {
        return jsonResponse({ error: 'Missing bucket or key' }, 400);
      }

      const key = sanitizeKey(rawKey);
      const obj = await getBucket(env, parsedBucket.data).get(key);
      if (!obj) {
        return jsonResponse({ error: 'Object not found' }, 404);
      }

      const filename = key.split('/').pop() ?? 'asset';
      const headers = buildSecurityHeaders();
      headers.set('Content-Type', obj.httpMetadata?.contentType ?? 'application/octet-stream');
      headers.set('Content-Disposition', `attachment; filename="${filename}"`);
      return new Response(obj.body ?? (await obj.arrayBuffer()), { status: 200, headers });
    }

    if (url.pathname === '/api/v1/assets/rename' && request.method === 'POST') {
      const parsed = RenameBodySchema.safeParse(await request.json());
      if (!parsed.success) {
        return jsonResponse({ error: 'Invalid rename payload' }, 400);
      }

      const bucket = getBucket(env, parsed.data.bucket);
      const fromKey = sanitizeKey(parsed.data.fromKey);
      const toKey = sanitizeKey(parsed.data.toKey);

      const source = await bucket.get(fromKey);
      if (!source) {
        return jsonResponse({ error: `Source object not found: ${fromKey}` }, 404);
      }

      const content = await source.arrayBuffer();
      const sha256 =
        source.customMetadata?.sha256 !== undefined && source.customMetadata.sha256 !== ''
          ? source.customMetadata.sha256
          : await computeSha256Hex(content);
      await bucket.put(toKey, content, {
        httpMetadata: source.httpMetadata,
        customMetadata: {
          ...source.customMetadata,
          sha256,
          category: deriveCategory(toKey),
          renamedFrom: fromKey,
        },
      });

      if (parsed.data.deleteOriginal && fromKey !== toKey) {
        await bucket.delete(fromKey);
      }

      return jsonResponse({
        ok: true,
        fromKey,
        toKey,
        deletedOriginal: parsed.data.deleteOriginal,
      });
    }

    if (url.pathname === '/api/v1/assets' && request.method === 'DELETE') {
      const parsedBucket = BucketSchema.safeParse(url.searchParams.get('bucket') ?? 'assets');
      const rawKey = url.searchParams.get('key') ?? '';
      if (!parsedBucket.success || !rawKey) {
        return jsonResponse({ error: 'Missing bucket or key' }, 400);
      }

      const key = sanitizeKey(rawKey);
      await getBucket(env, parsedBucket.data).delete(key);
      return jsonResponse({ ok: true, deleted: key });
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  }

  if (env.ASSETS) {
    return env.ASSETS.fetch(request);
  }

  return jsonResponse({ error: 'Static UI assets binding unavailable' }, 404);
}
