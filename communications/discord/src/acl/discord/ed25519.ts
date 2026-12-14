function hexToUint8Array(hex: string): Uint8Array | null {
  const normalized = hex.trim();
  if (
    normalized.length === 0 ||
    normalized.length % 2 !== 0 ||
    !/^[0-9a-fA-F]+$/.test(normalized)
  ) {
    return null;
  }
  const bytes = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < normalized.length; i += 2) {
    bytes[i / 2] = Number.parseInt(normalized.slice(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Verifies Discord HTTP Interactions Ed25519 request signatures using the native Web Crypto API.
 * Strictly validates both X-Signature-Ed25519 and X-Signature-Timestamp over raw request bytes.
 */
export async function verifyDiscordEd25519Signature(
  rawBody: string,
  signatureHex: string | null,
  timestamp: string | null,
  publicKeyHex: string | undefined,
): Promise<boolean> {
  if (!signatureHex || !timestamp || !publicKeyHex) {
    return false;
  }

  const signatureBytes = hexToUint8Array(signatureHex);
  const publicKeyBytes = hexToUint8Array(publicKeyHex);
  if (
    !signatureBytes ||
    !publicKeyBytes ||
    signatureBytes.length !== 64 ||
    publicKeyBytes.length !== 32
  ) {
    return false;
  }

  try {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      publicKeyBytes as BufferSource,
      { name: 'Ed25519' },
      false,
      ['verify'],
    );
    const message = new TextEncoder().encode(`${timestamp}${rawBody}`);
    return await crypto.subtle.verify(
      'Ed25519',
      cryptoKey,
      signatureBytes as BufferSource,
      message,
    );
  } catch {
    return false;
  }
}
