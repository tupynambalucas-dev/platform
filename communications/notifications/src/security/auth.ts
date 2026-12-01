import { timingSafeEqual } from 'node:crypto';
import type { NotificationsEnv, RuntimeOptions } from '../types.js';

const TURNSTILE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const DEFAULT_ALLOWED_ORIGINS = ['https://tupynambalucas.dev', 'https://www.tupynambalucas.dev'];

/**
 * Constant-time string comparison using timingSafeEqual (supported natively in Node.js and Cloudflare Workers nodejs_compat).
 * Prevents timing side-channel leaks on Bearer API keys.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bytesA = encoder.encode(a);
  const bytesB = encoder.encode(b);

  if (bytesA.byteLength !== bytesB.byteLength) {
    // Compare against self to keep execution shape consistent before returning false
    timingSafeEqual(bytesA, bytesA);
    return false;
  }

  return timingSafeEqual(bytesA, bytesB);
}

/**
 * Authenticates an Authorization: Bearer <token> header against env.NOTIFICATIONS_API_KEY.
 */
export function authenticateBearerRequest(
  request: Request,
  env: NotificationsEnv,
): Response | null {
  const expectedKey = env.NOTIFICATIONS_API_KEY?.trim();
  if (!expectedKey) {
    return Response.json(
      { error: 'Notifications API key is not configured on this Worker.' },
      { status: 503 },
    );
  }

  const authHeader = request.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return Response.json({ error: 'Missing Bearer authentication token.' }, { status: 401 });
  }

  const providedToken = authHeader.slice('Bearer '.length).trim();
  if (!providedToken || !constantTimeEqual(providedToken, expectedKey)) {
    return Response.json({ error: 'Invalid authentication token.' }, { status: 403 });
  }

  return null;
}

/**
 * Checks whether an Origin header is permitted for public browser requests (/api/contact).
 * Allows exact matches from ALLOWED_ORIGINS plus any https://*.tupynambalucas.dev subdomain.
 */
export function isAllowedOrigin(origin: string | null, env: NotificationsEnv): boolean {
  if (!origin) {
    return false;
  }

  const configured = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const allowList = configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS;

  if (allowList.includes(origin)) {
    return true;
  }

  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    return (
      parsed.hostname === 'tupynambalucas.dev' || parsed.hostname.endsWith('.tupynambalucas.dev')
    );
  } catch {
    return false;
  }
}

export function buildCorsHeaders(origin: string | null, env: NotificationsEnv): Headers {
  const headers = new Headers();
  if (origin && isAllowedOrigin(origin, env)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
  }
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type');
  headers.set('Access-Control-Max-Age', '86400');
  return headers;
}

export interface TurnstileVerificationResult {
  success: boolean;
  errorCodes: string[];
}

interface TurnstileApiResponse {
  success?: boolean;
  'error-codes'?: string[];
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp: string | null,
  env: NotificationsEnv,
  options: RuntimeOptions = {},
): Promise<TurnstileVerificationResult> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { success: false, errorCodes: ['missing-turnstile-secret'] };
  }

  const fetcher = options.fetcher ?? fetch;
  const formBody = new URLSearchParams();
  formBody.set('secret', secret);
  formBody.set('response', token);
  if (remoteIp) {
    formBody.set('remoteip', remoteIp);
  }

  try {
    const response = await fetcher(TURNSTILE_SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody.toString(),
    });

    if (!response.ok) {
      return { success: false, errorCodes: [`http-${response.status}`] };
    }

    const payload = await response.json<TurnstileApiResponse>();
    return {
      success: payload.success === true,
      errorCodes: Array.isArray(payload['error-codes']) ? payload['error-codes'] : [],
    };
  } catch {
    return { success: false, errorCodes: ['turnstile-network-error'] };
  }
}
