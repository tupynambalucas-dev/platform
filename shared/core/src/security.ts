const EMOJI_REGEX = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

export function stripUnicodeEmojis(input: string): string {
  return input
    .replace(EMOJI_REGEX, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function truncateSafe(input: string, maxLength: number): string {
  if (maxLength <= 0) {
    return '';
  }
  if (input.length <= maxLength) {
    return input;
  }
  if (maxLength <= 3) {
    return input.slice(0, maxLength);
  }
  return `${input.slice(0, maxLength - 3)}...`;
}

export function redactSecrets(input: string): string {
  return input
    .replace(/\b(Bearer|Bot)\s+[A-Za-z0-9._~+/=-]{8,}\b/gi, '$1 [REDACTED]')
    .replace(/(access_token|api_key|token|secret)=([^&\s]+)/gi, '$1=[REDACTED]')
    .replace(
      /(https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/)[^\s/?#]+/gi,
      '$1[REDACTED]',
    );
}
