import { WhatsAppTemplateDispatchSchema } from '@tupynambalucas-dev/communications-core/meta';
import { MetaGraphClient, MetaGraphError } from '../../acl/meta/graph-client.js';
import { isAuthorizedMetaAdmin } from '../../security/auth.js';
import type { MetaEnv } from '../../types.js';

export async function handleWhatsAppTemplateSend(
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

  const parsed = WhatsAppTemplateDispatchSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const payload: Record<string, unknown> = {
    messaging_product: 'whatsapp',
    to: parsed.data.to,
    type: 'template',
    template: {
      name: parsed.data.templateName,
      language: { code: parsed.data.languageCode },
      ...(parsed.data.bodyParameters.length > 0
        ? {
            components: [
              {
                type: 'body',
                parameters: parsed.data.bodyParameters.map((text) => ({ type: 'text', text })),
              },
            ],
          }
        : {}),
    },
  };

  if (parsed.data.dryRun) {
    return Response.json({ dryRun: true, channel: 'whatsapp', payload }, { status: 200 });
  }

  if (!env.META_SYSTEM_USER_TOKEN || !env.META_PHONE_NUMBER_ID) {
    return Response.json(
      { error: 'META_SYSTEM_USER_TOKEN or META_PHONE_NUMBER_ID not configured' },
      { status: 503 },
    );
  }

  const client = new MetaGraphClient({
    accessToken: env.META_SYSTEM_USER_TOKEN,
    apiVersion: env.META_GRAPH_API_VERSION,
    fetchImpl,
  });

  try {
    const result = await client.postJson<Record<string, unknown>>(
      `/${env.META_PHONE_NUMBER_ID}/messages`,
      payload,
    );
    return Response.json({ dispatched: true, channel: 'whatsapp', result }, { status: 202 });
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
    return Response.json({ error: 'Unexpected WhatsApp dispatch error' }, { status: 500 });
  }
}
