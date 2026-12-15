import { timingSafeEqualHex } from '@tupynambalucas-dev/shared-core/crypto';

export function isAuthorizedMetaAdmin(request: Request, expectedKey: string | undefined): boolean {
  if (!expectedKey) {
    return false;
  }
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) {
    return false;
  }
  const provided = auth.slice('Bearer '.length).trim();
  return timingSafeEqualHex(provided, expectedKey);
}
