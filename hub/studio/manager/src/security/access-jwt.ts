import type { StudioManagerEnv } from '../types.js';

interface JwkKey {
  kid?: string;
  kty: string;
  alg?: string;
  n?: string;
  e?: string;
}

interface AccessJwtPayload {
  aud?: string | string[];
  iss?: string;
  exp?: number;
  email?: string;
  sub?: string;
}

export interface AccessAuthResult {
  authenticated: boolean;
  email?: string;
  reason?: string;
}

const jwksCache = new Map<string, { keys: JwkKey[]; fetchedAt: number }>();
const JWKS_TTL_MS = 5 * 60 * 1000;

function base64UrlDecode(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function fetchJwks(teamDomain: string): Promise<JwkKey[]> {
  const now = Date.now();
  const cached = jwksCache.get(teamDomain);
  if (cached && now - cached.fetchedAt < JWKS_TTL_MS) {
    return cached.keys;
  }

  const res = await fetch(`${teamDomain.replace(/\/$/, '')}/cdn-cgi/access/certs`);
  if (!res.ok) {
    throw new Error(`Failed to fetch Access JWKS (${res.status})`);
  }
  const data = (await res.json()) as { keys?: JwkKey[] };
  const keys = data.keys ?? [];
  jwksCache.set(teamDomain, { keys, fetchedAt: now });
  return keys;
}

export async function verifyCloudflareAccessJwt(
  request: Request,
  env: StudioManagerEnv,
): Promise<AccessAuthResult> {
  if (env.ALLOW_LOCAL_DEV_AUTH === 'true') {
    return { authenticated: true, email: 'local-dev@tupynambalucas.dev' };
  }

  const teamDomain = env.ACCESS_TEAM_DOMAIN?.replace(/\/$/, '');
  const policyAud = env.ACCESS_POLICY_AUD;
  if (
    teamDomain === undefined ||
    teamDomain === '' ||
    policyAud === undefined ||
    policyAud === ''
  ) {
    return { authenticated: false, reason: 'Missing ACCESS_TEAM_DOMAIN or ACCESS_POLICY_AUD' };
  }

  const token = request.headers.get('cf-access-jwt-assertion');
  if (token === null || token === '') {
    return { authenticated: false, reason: 'Missing Cf-Access-Jwt-Assertion header' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { authenticated: false, reason: 'Malformed JWT' };
  }

  try {
    const [headerB64, payloadB64, signatureB64] = parts;
    if (!headerB64 || !payloadB64 || !signatureB64) {
      return { authenticated: false, reason: 'Malformed JWT segments' };
    }

    const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(headerB64))) as {
      kid?: string;
      alg?: string;
    };
    const payload = JSON.parse(
      new TextDecoder().decode(base64UrlDecode(payloadB64)),
    ) as AccessJwtPayload;

    if (payload.iss !== teamDomain) {
      return { authenticated: false, reason: 'Invalid JWT issuer' };
    }

    const audList = Array.isArray(payload.aud)
      ? payload.aud
      : payload.aud !== undefined && payload.aud !== ''
        ? [payload.aud]
        : [];
    if (!audList.includes(policyAud)) {
      return { authenticated: false, reason: 'Invalid JWT audience' };
    }

    if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) {
      return { authenticated: false, reason: 'Expired JWT' };
    }

    const keys = await fetchJwks(teamDomain);
    const matchingKey = keys.find((k) => k.kid === header.kid) ?? keys[0];
    if (matchingKey === undefined) {
      return { authenticated: false, reason: 'No matching JWKS key' };
    }

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      matchingKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );

    const signedData = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlDecode(signatureB64);
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      new Uint8Array(signature),
      new Uint8Array(signedData),
    );

    if (!valid) {
      return { authenticated: false, reason: 'Invalid JWT signature' };
    }

    return {
      authenticated: true,
      email: payload.email ?? payload.sub ?? 'authenticated@tupynambalucas.dev',
    };
  } catch (err: unknown) {
    return {
      authenticated: false,
      reason: err instanceof Error ? err.message : 'JWT verification error',
    };
  }
}
