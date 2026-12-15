import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AppProviderSchema,
  CanonicalAppDriftPointerSchema,
  computeHmacSha256Hex,
  HealthCheckResponseSchema,
  redactSecrets,
  stripUnicodeEmojis,
  timingSafeEqualHex,
  truncateSafe,
  verifyHmacSha256,
  verifyTurnstileToken,
} from './index.js';

describe('@tupynambalucas-dev/shared-core', () => {
  it('computes and verifies HMAC-SHA256 signatures in constant time', async () => {
    const secret = 'test-webhook-secret';
    const body = '{"object":"whatsapp_business_account"}';
    const hex = await computeHmacSha256Hex(secret, body);

    assert.equal(await verifyHmacSha256(secret, body, `sha256=${hex}`), true);
    assert.equal(await verifyHmacSha256(secret, `${body}!`, `sha256=${hex}`), false);
    assert.equal(await verifyHmacSha256(secret, body, 'sha256=deadbeef'), false);
    assert.equal(timingSafeEqualHex(hex, hex.toUpperCase()), true);
  });

  it('redacts tokens and webhook URLs and strips Unicode emojis', () => {
    const raw =
      'Authorization: Bearer abcdef123456 https://discord.com/api/webhooks/12345/secretTokenValue?wait=true';
    const redacted = redactSecrets(raw);
    assert.equal(redacted.includes('abcdef123456'), false);
    assert.equal(redacted.includes('secretTokenValue'), false);
    assert.equal(stripUnicodeEmojis('Hello \u{1F680} World'), 'Hello World');
    assert.equal(truncateSafe('abcdef', 5), 'ab...');
  });

  it('verifies Cloudflare Turnstile tokens with hostname and action checks', async () => {
    const okResult = await verifyTurnstileToken({
      secretKey: 'turnstile-secret',
      token: 'turnstile-token',
      expectedHostname: 'tupynambalucas.dev',
      expectedAction: 'contact',
      fetchImpl: () =>
        Promise.resolve(
          Response.json({
            success: true,
            hostname: 'tupynambalucas.dev',
            action: 'contact',
          }),
        ),
    });
    assert.equal(okResult.ok, true);

    const badHost = await verifyTurnstileToken({
      secretKey: 'turnstile-secret',
      token: 'turnstile-token',
      expectedHostname: 'tupynambalucas.dev',
      fetchImpl: () =>
        Promise.resolve(
          Response.json({
            success: true,
            hostname: 'evil.example',
          }),
        ),
    });
    assert.equal(badHost.ok, false);
    assert.deepEqual(badHost.errorCodes, ['hostname-mismatch']);
  });

  it('validates canonical providers, health envelopes, and zero-leakage drift pointers', () => {
    assert.equal(AppProviderSchema.parse('meta'), 'meta');
    const drift = CanonicalAppDriftPointerSchema.parse({
      provider: 'discord',
      appSlug: 'org-ops',
      appName: 'tupynambalucas-org-ops',
      driftCount: 2,
      severity: 'warning',
      trigger: 'scheduled-drift',
    });
    assert.equal(drift.driftCount, 2);

    const health = HealthCheckResponseSchema.parse({
      status: 'ok',
      service: 'tupynambalucas-communications-meta',
      timestamp: new Date().toISOString(),
      bindings: { metaAppSecret: true },
    });
    assert.equal(health.status, 'ok');
  });
});
