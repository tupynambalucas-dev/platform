import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeHmacSha256Hex } from '@tupynambalucas-dev/shared-core/crypto';
import { z } from 'zod';
import { classifyMetaGraphError } from './acl/meta/graph-client.js';
import { routeMetaRequest } from './router.js';
import type { MetaEnv } from './types.js';

const BASE_ENV: MetaEnv = {
  META_GRAPH_API_VERSION: 'v21.0',
  META_APP_SECRET: 'test-meta-app-secret',
  META_WEBHOOK_VERIFY_TOKEN: 'verify-token-123',
  META_SYSTEM_USER_TOKEN: 'sys-token-xyz',
  META_PHONE_NUMBER_ID: '100200300',
  META_IG_USER_ID: '900800700',
  META_ADMIN_API_KEY: 'deadbeef0123456789',
};

describe('@tupynambalucas-dev/communications-meta', () => {
  it('returns binding readiness on GET /api/health', async () => {
    const res = await routeMetaRequest(
      new Request('https://meta.tupynambalucas.dev/api/health'),
      BASE_ENV,
    );
    assert.equal(res.status, 200);
    const body = z.object({ status: z.string(), service: z.string() }).parse(await res.json());
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'tupynambalucas-communications-meta');
  });

  it('validates Meta GET /api/webhooks/meta hub challenge', async () => {
    const okRes = await routeMetaRequest(
      new Request(
        'https://meta.tupynambalucas.dev/api/webhooks/meta?hub.mode=subscribe&hub.verify_token=verify-token-123&hub.challenge=987654',
      ),
      BASE_ENV,
    );
    assert.equal(okRes.status, 200);
    assert.equal(await okRes.text(), '987654');

    const badRes = await routeMetaRequest(
      new Request(
        'https://meta.tupynambalucas.dev/api/webhooks/meta?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=987654',
      ),
      BASE_ENV,
    );
    assert.equal(badRes.status, 403);
  });

  it('verifies X-Hub-Signature-256 on POST /api/webhooks/meta against rawBody', async () => {
    const payload = JSON.stringify({
      object: 'whatsapp_business_account',
      entry: [{ id: 'waba-1', changes: [] }],
    });
    const sig = await computeHmacSha256Hex(BASE_ENV.META_APP_SECRET!, payload);

    const okRes = await routeMetaRequest(
      new Request('https://meta.tupynambalucas.dev/api/webhooks/meta', {
        method: 'POST',
        headers: { 'X-Hub-Signature-256': `sha256=${sig}` },
        body: payload,
      }),
      BASE_ENV,
    );
    assert.equal(okRes.status, 200);
    const data = z.object({ accepted: z.boolean(), object: z.string() }).parse(await okRes.json());
    assert.equal(data.accepted, true);
    assert.equal(data.object, 'whatsapp_business_account');

    const invalidRes = await routeMetaRequest(
      new Request('https://meta.tupynambalucas.dev/api/webhooks/meta', {
        method: 'POST',
        headers: { 'X-Hub-Signature-256': 'sha256=' + '0'.repeat(64) },
        body: payload,
      }),
      BASE_ENV,
    );
    assert.equal(invalidRes.status, 401);
  });

  it('classifies Meta Graph API rate-limit vs permanent policy errors identically to omnichannel', () => {
    assert.equal(classifyMetaGraphError(429), 'rate_limit');
    assert.equal(classifyMetaGraphError(400, 130429), 'rate_limit');
    assert.equal(classifyMetaGraphError(400, 131056), 'rate_limit');
    assert.equal(classifyMetaGraphError(400, 131026), 'permanent_policy');
    assert.equal(classifyMetaGraphError(400, 131047), 'permanent_policy');
    assert.equal(classifyMetaGraphError(400, 10, 2534022), 'permanent_policy');
    assert.equal(classifyMetaGraphError(500), 'transient');
  });

  it('supports dry-run validation for WhatsApp HSM and Instagram editorial endpoints', async () => {
    const waRes = await routeMetaRequest(
      new Request('https://meta.tupynambalucas.dev/api/whatsapp/templates/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${BASE_ENV.META_ADMIN_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: '5511999998888',
          templateName: 'release_announcement',
          languageCode: 'pt_BR',
          bodyParameters: ['v2.0.0'],
          dryRun: true,
        }),
      }),
      BASE_ENV,
    );
    assert.equal(waRes.status, 200);

    const igRes = await routeMetaRequest(
      new Request('https://meta.tupynambalucas.dev/api/instagram/media/publish', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${BASE_ENV.META_ADMIN_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mediaType: 'IMAGE',
          imageUrl: 'https://assets.tupynambalucas.dev/editorial/release.png',
          caption: 'New platform release live.',
          dryRun: true,
        }),
      }),
      BASE_ENV,
    );
    assert.equal(igRes.status, 200);
  });
});
