import { handleInstagramMediaPublish } from './modules/instagram/handler.js';
import {
  handleMetaWebhookEvent,
  handleMetaWebhookVerification,
} from './modules/webhooks/handler.js';
import { handleWhatsAppTemplateSend } from './modules/whatsapp/handler.js';
import { handleMetaHealth } from './routes/health.js';
import type { MetaEnv } from './types.js';

export async function routeMetaRequest(
  request: Request,
  env: MetaEnv,
  fetchImpl?: typeof fetch,
): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === '/api/health' && request.method === 'GET') {
    return handleMetaHealth(env);
  }

  if (pathname === '/api/webhooks/meta' && request.method === 'GET') {
    return handleMetaWebhookVerification(request, env);
  }

  if (pathname === '/api/webhooks/meta' && request.method === 'POST') {
    return handleMetaWebhookEvent(request, env);
  }

  if (pathname === '/api/whatsapp/templates/send' && request.method === 'POST') {
    return handleWhatsAppTemplateSend(request, env, fetchImpl);
  }

  if (pathname === '/api/instagram/media/publish' && request.method === 'POST') {
    return handleInstagramMediaPublish(request, env, fetchImpl);
  }

  return Response.json({ error: 'Not Found' }, { status: 404 });
}
