import { verifyHmacSha256 } from '@tupynambalucas-dev/shared-core/crypto';

/**
 * Verifies Meta Graph API X-Hub-Signature-256 against the exact raw request body
 * using constant-time Web Crypto HMAC-SHA256 verification.
 */
export async function verifyMetaWebhookSignature(
  appSecret: string | undefined,
  rawBody: string | Uint8Array,
  signatureHeader: string | null | undefined,
): Promise<boolean> {
  if (!appSecret) {
    return false;
  }
  return verifyHmacSha256(appSecret, rawBody, signatureHeader, 'sha256=');
}
