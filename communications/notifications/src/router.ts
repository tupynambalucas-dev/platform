import { handleAppChanges } from './routes/app-changes.js';
import { handleContact } from './routes/contact.js';
import { handleDispatch } from './routes/dispatch.js';
import { handleHealth } from './routes/health.js';
import type { NotificationsEnv, RuntimeOptions } from './types.js';

function applySecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function handleRequest(
  request: Request,
  env: NotificationsEnv,
  options: RuntimeOptions = {},
): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === '/api/health') {
    return applySecurityHeaders(handleHealth(env));
  }

  if (url.pathname === '/api/contact') {
    const res = await handleContact(request, env, options);
    return applySecurityHeaders(res);
  }

  if (url.pathname === '/api/notify') {
    const res = await handleDispatch(request, env, options);
    return applySecurityHeaders(res);
  }

  if (url.pathname === '/api/notify/app-change') {
    const res = await handleAppChanges(request, env, options);
    return applySecurityHeaders(res);
  }

  return applySecurityHeaders(Response.json({ error: 'Not found.' }, { status: 404 }));
}
