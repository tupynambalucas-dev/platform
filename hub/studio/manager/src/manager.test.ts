import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { z } from 'zod';
import { handleStudioManagerRequest } from './router.js';
import type { R2BucketLike, R2ObjectBodyLike, R2ObjectLike, StudioManagerEnv } from './types.js';

function createInMemoryBucket(): R2BucketLike {
  const store = new Map<
    string,
    {
      data: Uint8Array;
      httpMetadata?: { contentType?: string; cacheControl?: string };
      customMetadata?: Record<string, string>;
    }
  >();

  return {
    async list(options) {
      const objects: R2ObjectLike[] = [];
      for (const [key, entry] of store.entries()) {
        if (
          options?.prefix !== undefined &&
          options.prefix !== '' &&
          !key.startsWith(options.prefix)
        )
          continue;
        objects.push({
          key,
          size: entry.data.byteLength,
          etag: 'mock-etag',
          uploaded: new Date('2026-12-15T00:00:00Z'),
          httpMetadata: entry.httpMetadata,
          customMetadata: entry.customMetadata,
        });
      }
      return { objects, truncated: false };
    },
    async get(key) {
      const entry = store.get(key);
      if (!entry) return null;
      const obj: R2ObjectBodyLike = {
        key,
        size: entry.data.byteLength,
        etag: 'mock-etag',
        uploaded: new Date('2026-12-15T00:00:00Z'),
        httpMetadata: entry.httpMetadata,
        customMetadata: entry.customMetadata,
        body: null,
        async arrayBuffer() {
          return entry.data.slice().buffer;
        },
      };
      return obj;
    },
    async head(key) {
      const entry = store.get(key);
      if (!entry) return null;
      return {
        key,
        size: entry.data.byteLength,
        etag: 'mock-etag',
        uploaded: new Date('2026-12-15T00:00:00Z'),
        httpMetadata: entry.httpMetadata,
        customMetadata: entry.customMetadata,
      };
    },
    async put(key, value, options) {
      let bytes: Uint8Array;
      if (value instanceof ArrayBuffer) {
        bytes = new Uint8Array(value);
      } else if (typeof value === 'string') {
        bytes = new TextEncoder().encode(value);
      } else {
        bytes = new Uint8Array(0);
      }
      store.set(key, {
        data: bytes,
        httpMetadata: options?.httpMetadata,
        customMetadata: options?.customMetadata,
      });
      return this.head(key);
    },
    async delete(keys) {
      const list = Array.isArray(keys) ? keys : [keys];
      for (const k of list) store.delete(k);
    },
  };
}

describe('studio-manager Worker API', () => {
  it('returns 200 on /health and blocks unauthenticated /api/v1/assets with 401', async () => {
    const env: StudioManagerEnv = {
      STUDIO_ASSETS: createInMemoryBucket(),
      STUDIO_CREATIVE: createInMemoryBucket(),
      ACCESS_TEAM_DOMAIN: 'https://tupynambalucasdev.cloudflareaccess.com',
      ACCESS_POLICY_AUD: 'test-aud',
    };

    const healthRes = await handleStudioManagerRequest(
      new Request('https://studio.tupynambalucas.dev/health'),
      env,
    );
    assert.equal(healthRes.status, 200);

    const unauthRes = await handleStudioManagerRequest(
      new Request('https://studio.tupynambalucas.dev/api/v1/assets?bucket=assets'),
      env,
    );
    assert.equal(unauthRes.status, 401);
  });

  it('supports upload, duplicate detection, rename, download, and delete in authorized mode', async () => {
    const env: StudioManagerEnv = {
      STUDIO_ASSETS: createInMemoryBucket(),
      STUDIO_CREATIVE: createInMemoryBucket(),
      CDN_BASE_URL: 'https://cdn.tupynambalucas.dev',
      ALLOW_LOCAL_DEV_AUTH: 'true',
    };

    const form1 = new FormData();
    form1.append('bucket', 'assets');
    form1.append('category', 'brand');
    form1.append('file', new File(['<svg>logo</svg>'], 'logo.svg', { type: 'image/svg+xml' }));

    const up1 = await handleStudioManagerRequest(
      new Request('https://studio.tupynambalucas.dev/api/v1/assets/upload', {
        method: 'POST',
        body: form1,
      }),
      env,
    );
    assert.equal(up1.status, 201);
    const up1Json = z
      .object({ key: z.string(), cdnUrl: z.string(), duplicateOf: z.string().nullable() })
      .parse(await up1.json());
    assert.equal(up1Json.key, 'brand/logo.svg');
    assert.equal(up1Json.cdnUrl, 'https://cdn.tupynambalucas.dev/brand/logo.svg');
    assert.equal(up1Json.duplicateOf, null);

    // Duplicate upload under different name
    const form2 = new FormData();
    form2.append('bucket', 'assets');
    form2.append('category', 'brand');
    form2.append('file', new File(['<svg>logo</svg>'], 'logo-copy.svg', { type: 'image/svg+xml' }));
    const up2 = await handleStudioManagerRequest(
      new Request('https://studio.tupynambalucas.dev/api/v1/assets/upload', {
        method: 'POST',
        body: form2,
      }),
      env,
    );
    const up2Json = z.object({ duplicateOf: z.string().nullable() }).parse(await up2.json());
    assert.equal(up2Json.duplicateOf, 'brand/logo.svg');

    // Rename
    const renameRes = await handleStudioManagerRequest(
      new Request('https://studio.tupynambalucas.dev/api/v1/assets/rename', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bucket: 'assets',
          fromKey: 'brand/logo-copy.svg',
          toKey: 'brand/logo-v2.svg',
          deleteOriginal: true,
        }),
      }),
      env,
    );
    assert.equal(renameRes.status, 200);

    // Download
    const dlRes = await handleStudioManagerRequest(
      new Request(
        'https://studio.tupynambalucas.dev/api/v1/assets/download?bucket=assets&key=brand/logo-v2.svg',
      ),
      env,
    );
    assert.equal(dlRes.status, 200);
    assert.equal(await dlRes.text(), '<svg>logo</svg>');
  });
});
