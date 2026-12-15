import { HealthCheckResponseSchema } from '@tupynambalucas-dev/shared-core/schemas';
import type { MetaEnv } from '../types.js';

export function handleMetaHealth(env: MetaEnv): Response {
  const bindings = {
    metaAppSecret: Boolean(env.META_APP_SECRET),
    metaWebhookVerifyToken: Boolean(env.META_WEBHOOK_VERIFY_TOKEN),
    metaSystemUserToken: Boolean(env.META_SYSTEM_USER_TOKEN),
    metaPhoneNumberId: Boolean(env.META_PHONE_NUMBER_ID),
    metaIgUserId: Boolean(env.META_IG_USER_ID),
    metaAdminApiKey: Boolean(env.META_ADMIN_API_KEY),
  };

  const allReady = Object.values(bindings).every(Boolean);
  const payload = HealthCheckResponseSchema.parse({
    status: allReady ? 'ok' : 'degraded',
    service: 'tupynambalucas-communications-meta',
    timestamp: new Date().toISOString(),
    bindings,
  });

  return Response.json(payload, { status: 200 });
}
