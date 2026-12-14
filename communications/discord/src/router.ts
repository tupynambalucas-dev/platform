import { handleOrgOpsInteraction } from './modules/ops/handler.js';
import type { DiscordEnv, DiscordRuntimeOptions } from './types.js';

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

async function constantTimeTokenEqual(expected: string, provided: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
  ]);
  const bytesA = new Uint8Array(a);
  const bytesB = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function handleHealth(env: DiscordEnv): Promise<Response> {
  let gatewayStatus: unknown = null;
  if (env.COMMUNITY_GATEWAY && env.DISCORD_GUILD_ID) {
    try {
      const stub = env.COMMUNITY_GATEWAY.getByName(env.DISCORD_GUILD_ID);
      gatewayStatus = await stub.getStatus();
    } catch {
      gatewayStatus = { error: 'unavailable' };
    }
  }

  return Response.json({
    status: 'ok',
    service: 'tupynambalucas-communications-discord',
    guildId: env.DISCORD_GUILD_ID || null,
    bindings: {
      orgOpsPublicKey: Boolean(env.ORG_OPS_DISCORD_PUBLIC_KEY?.trim()),
      orgOpsBotToken: Boolean(env.ORG_OPS_DISCORD_BOT_TOKEN?.trim()),
      orgCommunityBotToken: Boolean(env.ORG_COMMUNITY_DISCORD_BOT_TOKEN?.trim()),
      adminApiKey: Boolean(env.DISCORD_ADMIN_API_KEY?.trim()),
      communityGatewayDo: Boolean(env.COMMUNITY_GATEWAY),
    },
    communityGateway: gatewayStatus,
    timestamp: new Date().toISOString(),
  });
}

async function handleAdminSyncMembers(request: Request, env: DiscordEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }

  const expectedKey = env.DISCORD_ADMIN_API_KEY?.trim();
  const authHeader = request.headers.get('Authorization') || '';
  const providedKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!expectedKey || !providedKey || !(await constantTimeTokenEqual(expectedKey, providedKey))) {
    return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  if (!env.COMMUNITY_GATEWAY || !env.DISCORD_GUILD_ID) {
    return Response.json({ error: 'CommunityGatewayDO binding not configured.' }, { status: 503 });
  }

  const stub = env.COMMUNITY_GATEWAY.getByName(env.DISCORD_GUILD_ID);
  const summary = await stub.syncMembers();
  return Response.json(summary, { status: summary.ok ? 200 : 202 });
}

export async function handleRequest(
  request: Request,
  env: DiscordEnv,
  options: DiscordRuntimeOptions = {},
): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === '/api/health') {
    return applySecurityHeaders(await handleHealth(env));
  }

  if (url.pathname === '/api/interactions/org-ops') {
    return applySecurityHeaders(await handleOrgOpsInteraction(request, env, options));
  }

  if (url.pathname === '/api/admin/sync-members') {
    return applySecurityHeaders(await handleAdminSyncMembers(request, env));
  }

  return applySecurityHeaders(Response.json({ error: 'Not found.' }, { status: 404 }));
}
