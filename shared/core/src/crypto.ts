const encoder = new TextEncoder();

export function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) {
    out += byte.toString(16).padStart(2, '0');
  }
  return out;
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (normA.length === 0 || normA.length !== normB.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < normA.length; i += 1) {
    diff |= normA.charCodeAt(i) ^ normB.charCodeAt(i);
  }
  return diff === 0;
}

export async function computeHmacSha256Hex(
  secret: string,
  rawBody: string | Uint8Array,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const payload = typeof rawBody === 'string' ? encoder.encode(rawBody) : new Uint8Array(rawBody);
  const sig = await crypto.subtle.sign('HMAC', key, payload);
  return bytesToHex(new Uint8Array(sig));
}

export async function verifyHmacSha256(
  secret: string,
  rawBody: string | Uint8Array,
  signatureHeader: string | null | undefined,
  prefix = 'sha256=',
): Promise<boolean> {
  if (
    secret.length === 0 ||
    signatureHeader === null ||
    signatureHeader === undefined ||
    signatureHeader.length === 0
  ) {
    return false;
  }
  const normalizedHeader = signatureHeader.trim();
  if (prefix.length > 0 && !normalizedHeader.startsWith(prefix)) {
    return false;
  }
  const expectedHex = normalizedHeader.slice(prefix.length);
  if (!/^[a-fA-F0-9]{64}$/.test(expectedHex)) {
    return false;
  }
  const computedHex = await computeHmacSha256Hex(secret, rawBody);
  return timingSafeEqualHex(computedHex, expectedHex);
}
