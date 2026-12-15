import {
  MetaWebhookEnvelopeSchema,
  MetaWebhookVerifyQuerySchema,
} from '@tupynambalucas-dev/communications-core/meta';
import { verifyMetaWebhookSignature } from '../../acl/meta/webhook-security.js';
import type { MetaEnv } from '../../types.js';

export function handleMetaWebhookVerification(request: Request, env: MetaEnv): Response {
  if (!env.META_WEBHOOK_VERIFY_TOKEN) {
    return Response.json({ error: 'META_WEBHOOK_VERIFY_TOKEN not configured' }, { status: 503 });
  }

  const url = new URL(request.url);
  const parsed = MetaWebhookVerifyQuerySchema.safeParse({
    'hub.mode': url.searchParams.get('hub.mode'),
    'hub.verify_token': url.searchParams.get('hub.verify_token'),
    'hub.challenge': url.searchParams.get('hub.challenge'),
  });

  if (!parsed.success) {
    return Response.json({ error: 'Invalid Meta webhook verification query' }, { status: 400 });
  }

  if (parsed.data['hub.verify_token'] !== env.META_WEBHOOK_VERIFY_TOKEN) {
    return Response.json({ error: 'Webhook verification token mismatch' }, { status: 403 });
  }

  return new Response(parsed.data['hub.challenge'], {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export async function handleMetaWebhookEvent(request: Request, env: MetaEnv): Promise<Response> {
  if (!env.META_APP_SECRET) {
    return Response.json({ error: 'META_APP_SECRET not configured' }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get('X-Hub-Signature-256');
  const valid = await verifyMetaWebhookSignature(env.META_APP_SECRET, rawBody, signature);
  if (!valid) {
    return Response.json({ error: 'Invalid X-Hub-Signature-256 signature' }, { status: 401 });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  const parsed = MetaWebhookEnvelopeSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: 'Unsupported Meta webhook envelope' }, { status: 400 });
  }

  // Outbound & editorial status webhook intake only.
  // 1:1 conversational inbox remains strictly in ecosystem/commercial/omnichannel (Tenant Zero).
  return Response.json(
    {
      accepted: true,
      object: parsed.data.object,
      entries: parsed.data.entry.length,
    },
    { status: 200 },
  );
}
