import { z } from 'zod';

export const TURNSTILE_SITEVERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify' as const;

export const TurnstileVerifyResponseSchema = z.object({
  success: z.boolean(),
  challenge_ts: z.string().optional(),
  hostname: z.string().optional(),
  action: z.string().optional(),
  cdata: z.string().optional(),
  'error-codes': z.array(z.string()).optional(),
});

export type TurnstileVerifyResponse = z.infer<typeof TurnstileVerifyResponseSchema>;

export interface VerifyTurnstileOptions {
  secretKey: string;
  token: string;
  remoteIp?: string | null;
  expectedHostname?: string;
  expectedAction?: string;
  fetchImpl?: typeof fetch;
}

export interface VerifyTurnstileResult {
  ok: boolean;
  errorCodes: string[];
  hostname?: string;
  action?: string;
}

/**
 * Runtime-agnostic Cloudflare Turnstile server-side siteverify helper.
 * Compatible with Cloudflare Workers and Node.js 22+ via Web Standard fetch.
 */
export async function verifyTurnstileToken(
  options: VerifyTurnstileOptions,
): Promise<VerifyTurnstileResult> {
  if (options.secretKey.trim().length === 0 || options.token.trim().length === 0) {
    return { ok: false, errorCodes: ['missing-input'] };
  }

  const body = new URLSearchParams({
    secret: options.secretKey,
    response: options.token,
  });
  if (
    options.remoteIp !== null &&
    options.remoteIp !== undefined &&
    options.remoteIp.trim().length > 0
  ) {
    body.set('remoteip', options.remoteIp.trim());
  }

  const fetcher = options.fetchImpl ?? fetch;
  const res = await fetcher(TURNSTILE_SITEVERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    return { ok: false, errorCodes: [`http-${String(res.status)}`] };
  }

  const parsed = TurnstileVerifyResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    return { ok: false, errorCodes: ['invalid-siteverify-response'] };
  }

  const errorCodes = parsed.data['error-codes'] ?? [];
  if (!parsed.data.success) {
    return { ok: false, errorCodes };
  }

  if (
    options.expectedHostname !== undefined &&
    options.expectedHostname.length > 0 &&
    parsed.data.hostname !== options.expectedHostname
  ) {
    return {
      ok: false,
      errorCodes: ['hostname-mismatch'],
      hostname: parsed.data.hostname,
      action: parsed.data.action,
    };
  }

  if (
    options.expectedAction !== undefined &&
    options.expectedAction.length > 0 &&
    parsed.data.action !== options.expectedAction
  ) {
    return {
      ok: false,
      errorCodes: ['action-mismatch'],
      hostname: parsed.data.hostname,
      action: parsed.data.action,
    };
  }

  return {
    ok: true,
    errorCodes,
    hostname: parsed.data.hostname,
    action: parsed.data.action,
  };
}
