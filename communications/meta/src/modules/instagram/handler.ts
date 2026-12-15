import { InstagramEditorialPostSchema } from '@tupynambalucas-dev/communications-core/meta';
import { MetaGraphClient, MetaGraphError } from '../../acl/meta/graph-client.js';
import { isAuthorizedMetaAdmin } from '../../security/auth.js';
import type { MetaEnv } from '../../types.js';

export async function handleInstagramMediaPublish(
  request: Request,
  env: MetaEnv,
  fetchImpl?: typeof fetch,
): Promise<Response> {
  if (!isAuthorizedMetaAdmin(request, env.META_ADMIN_API_KEY)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = InstagramEditorialPostSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.dryRun) {
    return Response.json(
      { dryRun: true, channel: 'instagram', post: parsed.data },
      { status: 200 },
    );
  }

  if (!env.META_SYSTEM_USER_TOKEN || !env.META_IG_USER_ID) {
    return Response.json(
      { error: 'META_SYSTEM_USER_TOKEN or META_IG_USER_ID not configured' },
      { status: 503 },
    );
  }

  const client = new MetaGraphClient({
    accessToken: env.META_SYSTEM_USER_TOKEN,
    apiVersion: env.META_GRAPH_API_VERSION,
    fetchImpl,
  });

  try {
    const containerBody: Record<string, unknown> = { caption: parsed.data.caption };
    if (parsed.data.mediaType === 'IMAGE') {
      containerBody.image_url = parsed.data.imageUrl;
    } else if (parsed.data.mediaType === 'REELS') {
      containerBody.media_type = 'REELS';
      containerBody.video_url = parsed.data.videoUrl;
    } else {
      const childIds: string[] = [];
      for (const childUrl of parsed.data.childrenUrls ?? []) {
        const child = await client.postJson<{ id: string }>(`/${env.META_IG_USER_ID}/media`, {
          image_url: childUrl,
          is_carousel_item: true,
        });
        childIds.push(child.id);
      }
      containerBody.media_type = 'CAROUSEL';
      containerBody.children = childIds.join(',');
    }

    const container = await client.postJson<{ id: string }>(
      `/${env.META_IG_USER_ID}/media`,
      containerBody,
    );
    const published = await client.postJson<{ id: string }>(
      `/${env.META_IG_USER_ID}/media_publish`,
      { creation_id: container.id },
    );

    return Response.json(
      {
        published: true,
        channel: 'instagram',
        containerId: container.id,
        mediaId: published.id,
      },
      { status: 202 },
    );
  } catch (err) {
    if (err instanceof MetaGraphError) {
      const status =
        err.category === 'rate_limit' ? 429 : err.category === 'permanent_policy' ? 422 : 502;
      return Response.json(
        {
          error: err.message,
          category: err.category,
          graphCode: err.graphCode,
          graphSubcode: err.graphSubcode,
        },
        { status },
      );
    }
    return Response.json({ error: 'Unexpected Instagram publish error' }, { status: 500 });
  }
}
