import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AppDriftPointerAlertSchema,
  AppManualChangeAlertSchema,
  CORPORATE_EMAILS,
  DISCORD_LIMITS,
  sanitizeDiscordEmbed,
  sanitizeDiscordPayload,
} from '@tupynambalucas-dev/communications-core';
import { sendViaCloudflareEmail } from './channels/cloudflare-email.adapter.js';
import { sendDiscordWebhook } from './channels/discord-webhook.adapter.js';
import { handleRequest } from './router.js';
import { executeAppDriftAlert } from './routes/app-changes.js';
import { constantTimeEqual, isAllowedOrigin } from './security/auth.js';
import type { NotificationsEnv } from './types.js';

function createMockEmailBinding(captured: EmailMessageBuilder[]): SendEmail {
  return {
    send: (messageOrBuilder: EmailMessage | EmailMessageBuilder) => {
      captured.push(messageOrBuilder as EmailMessageBuilder);
      return Promise.resolve({ messageId: 'msg-cf-001' });
    },
  };
}

function requestInputToUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') {
    return input;
  }
  if (input instanceof URL) {
    return input.toString();
  }
  return input.url;
}

describe('communications-core: Discord sanitization and Zero-Leakage schemas', () => {
  it('sanitizes empty field names/values and enforces 256/1024/4096/6000 Discord bounds', () => {
    const oversizedTitle = 'T'.repeat(500);
    const oversizedDesc = 'D'.repeat(5000);
    const oversizedFieldValue = 'V'.repeat(2000);

    const embed = sanitizeDiscordEmbed({
      title: oversizedTitle,
      description: oversizedDesc,
      fields: [
        { name: '', value: '' },
        { name: '   ', value: undefined },
        { name: 'LargeField', value: oversizedFieldValue },
        { name: 'OverflowField1', value: 'X'.repeat(1024) },
        { name: 'OverflowField2', value: 'Y'.repeat(1024) },
      ],
    });

    assert.ok(embed.title);
    assert.equal(embed.title.length, DISCORD_LIMITS.maxTitleLength);
    assert.ok(embed.description);
    assert.equal(embed.description.length, DISCORD_LIMITS.maxDescriptionLength);
    assert.ok(embed.fields && embed.fields.length >= 2);
    assert.equal(embed.fields[0].name, 'Field');
    assert.equal(embed.fields[0].value, '(none)');
    assert.equal(embed.fields[1].name, 'Field');
    assert.equal(embed.fields[1].value, '(none)');

    const totalChars =
      embed.title.length +
      embed.description.length +
      (embed.footer?.text.length ?? 0) +
      (embed.author?.name.length ?? 0) +
      embed.fields.reduce((sum, f) => sum + f.name.length + f.value.length, 0);

    assert.ok(
      totalChars <= DISCORD_LIMITS.maxTotalEmbedChars,
      `Expected total embed chars <= 6000, got ${totalChars}`,
    );
  });

  it('sets allowed_mentions.parse to empty array by default', () => {
    const payload = sanitizeDiscordPayload({
      embeds: [{ title: 'Safe Alert', description: 'No accidental @everyone pings' }],
    });

    assert.deepEqual(payload.allowed_mentions, { parse: [] });
  });

  it('rejects raw diff fields in AppDriftPointerAlertSchema (Zero-Leakage)', () => {
    const leakedPayload = {
      provider: 'github',
      appSlug: 'org-guardian',
      appName: 'tupynambalucas-dev-org-guardian',
      driftCount: 2,
      diffs: [{ field: 'permissions', expected: 'write', actual: 'read' }],
    };

    const parsed = AppDriftPointerAlertSchema.safeParse(leakedPayload);
    assert.equal(parsed.success, false);
    assert.equal(AppManualChangeAlertSchema, AppDriftPointerAlertSchema);
  });

  it('rejects non-portal drift URLs in AppDriftPointerAlertSchema', () => {
    const parsed = AppDriftPointerAlertSchema.safeParse({
      provider: 'github',
      appSlug: 'org-guardian',
      appName: 'tupynambalucas-dev-org-guardian',
      driftCount: 1,
      portalDriftUrl: 'https://evil.example.com/apps/org-guardian/drift',
    });

    assert.equal(parsed.success, false);
  });
});

describe('communications-notifications: security helpers & adapters', () => {
  it('validates constant-time comparison for equal and unequal strings', () => {
    assert.equal(constantTimeEqual('secret-key-123', 'secret-key-123'), true);
    assert.equal(constantTimeEqual('secret-key-123', 'secret-key-124'), false);
    assert.equal(constantTimeEqual('short', 'much-longer-secret'), false);
  });

  it('restricts CORS origins strictly to tupynambalucas.dev domains', () => {
    const env: NotificationsEnv = {};
    assert.equal(isAllowedOrigin('https://tupynambalucas.dev', env), true);
    assert.equal(isAllowedOrigin('https://identity-portal.tupynambalucas.dev', env), true);
    assert.equal(isAllowedOrigin('http://tupynambalucas.dev', env), false);
    assert.equal(isAllowedOrigin('https://evil-tupynambalucas.dev', env), false);
    assert.equal(isAllowedOrigin(null, env), false);
  });

  it('dispatches email through Cloudflare EMAIL send_email binding', async () => {
    const captured: EmailMessageBuilder[] = [];
    const env: NotificationsEnv = { EMAIL: createMockEmailBinding(captured) };

    const result = await sendViaCloudflareEmail(env, {
      from: { email: CORPORATE_EMAILS.outbound.noReply, name: 'tupynambalucas.dev' },
      to: CORPORATE_EMAILS.inbound.contact,
      replyTo: 'visitor@example.com',
      subject: 'Hello',
      text: 'Plain text message',
      html: '<p>Plain text message</p>',
    });

    assert.equal(result.delivered, true);
    assert.equal(result.messageId, 'msg-cf-001');
    assert.equal(captured.length, 1);
    assert.equal(captured[0].to, CORPORATE_EMAILS.inbound.contact);
  });

  it('retries Discord webhook on HTTP 429 using Retry-After backoff', async () => {
    let calls = 0;
    const sleeps: number[] = [];
    const env: NotificationsEnv = {
      DISCORD_WEBHOOK_IDENTITY: 'https://discord.com/api/webhooks/123/abc',
    };

    const result = await sendDiscordWebhook(
      env,
      'identity',
      { embeds: [{ title: 'Rate limit test', description: 'Retry me' }] },
      {
        sleep: (ms) => {
          sleeps.push(ms);
          return Promise.resolve();
        },
        fetcher: () => {
          calls += 1;
          if (calls === 1) {
            return Promise.resolve(
              new Response(JSON.stringify({ retry_after: 0.2 }), {
                status: 429,
                headers: { 'Content-Type': 'application/json' },
              }),
            );
          }
          return Promise.resolve(new Response(null, { status: 204 }));
        },
      },
    );

    assert.equal(result.delivered, true);
    assert.equal(calls, 2);
    assert.deepEqual(sleeps, [200]);
  });
});

describe('communications-notifications: HTTP routes & zero-leakage app-change flow', () => {
  it('returns binding readiness on GET /api/health', async () => {
    const res = await handleRequest(new Request('https://notify.tupynambalucas.dev/api/health'), {
      NOTIFICATIONS_API_KEY: 'test-key',
    });
    assert.equal(res.status, 200);
    const body = await res.json<{ status: string; bindings: { apiKey: boolean } }>();
    assert.equal(body.status, 'ok');
    assert.equal(body.bindings.apiKey, true);
  });

  it('verifies Turnstile and dispatches contact form to Cloudflare Email + Discord', async () => {
    const capturedEmails: EmailMessageBuilder[] = [];
    const discordBodies: string[] = [];

    const env: NotificationsEnv = {
      EMAIL: createMockEmailBinding(capturedEmails),
      TURNSTILE_SECRET_KEY: 'turnstile-secret',
      DISCORD_WEBHOOK_CONTACT: 'https://discord.com/api/webhooks/contact/token',
    };

    const fetcher: typeof fetch = (input, init) => {
      const url = requestInputToUrl(input);
      if (url.includes('turnstile/v0/siteverify')) {
        return Promise.resolve(Response.json({ success: true }));
      }
      if (url.includes('discord.com/api/webhooks/contact')) {
        discordBodies.push(typeof init?.body === 'string' ? init.body : '');
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    };

    const req = new Request('https://notify.tupynambalucas.dev/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://tupynambalucas.dev',
      },
      body: JSON.stringify({
        name: 'Alice Engineer',
        email: 'alice@example.com',
        subject: 'Architecture Inquiry',
        message: 'We would like to discuss an enterprise platform engagement.',
        turnstileToken: 'valid-token-123',
      }),
    });

    const res = await handleRequest(req, env, { fetcher });
    assert.equal(res.status, 202);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://tupynambalucas.dev');
    assert.equal(capturedEmails.length, 1);
    assert.equal(capturedEmails[0].to, CORPORATE_EMAILS.inbound.contact);
    assert.equal(discordBodies.length, 1);
  });

  it('rejects /api/notify when Bearer token is missing or invalid', async () => {
    const env: NotificationsEnv = { NOTIFICATIONS_API_KEY: 'super-secret-token' };

    const unauthRes = await handleRequest(
      new Request('https://notify.tupynambalucas.dev/api/notify', {
        method: 'POST',
        body: '{}',
      }),
      env,
    );
    assert.equal(unauthRes.status, 401);

    const wrongRes = await handleRequest(
      new Request('https://notify.tupynambalucas.dev/api/notify', {
        method: 'POST',
        headers: { Authorization: 'Bearer wrong-token' },
        body: '{}',
      }),
      env,
    );
    assert.equal(wrongRes.status, 403);
  });

  it('dispatches zero-leakage app drift pointer alert to #identity-alerts and alerts@', async () => {
    const capturedEmails: EmailMessageBuilder[] = [];
    const discordBodies: string[] = [];

    const env: NotificationsEnv = {
      EMAIL: createMockEmailBinding(capturedEmails),
      DISCORD_WEBHOOK_IDENTITY: 'https://discord.com/api/webhooks/identity/token',
    };

    const summary = await executeAppDriftAlert(
      env,
      {
        provider: 'github',
        appSlug: 'org-guardian',
        appName: 'tupynambalucas-dev-org-guardian',
        driftCount: 3,
        severity: 'warning',
        trigger: 'scheduled-drift',
      },
      {
        fetcher: (_url, init) => {
          discordBodies.push(typeof init?.body === 'string' ? init.body : '');
          return Promise.resolve(new Response(null, { status: 204 }));
        },
      },
    );

    assert.equal(summary.ok, true);
    assert.equal(capturedEmails.length, 1);
    assert.equal(discordBodies.length, 1);
    assert.match(
      String(capturedEmails[0].text),
      /https:\/\/identity-portal\.tupynambalucas\.dev\/apps\/org-guardian\/drift/,
    );
    assert.match(
      discordBodies[0],
      /https:\/\/identity-portal\.tupynambalucas\.dev\/apps\/org-guardian\/drift/,
    );
  });

  it('dispatches POST /api/notify to prs channel and renders source HTML cleanly when sendEmail is true', async () => {
    const capturedEmails: EmailMessageBuilder[] = [];
    const discordUrls: string[] = [];

    const env: NotificationsEnv = {
      EMAIL: createMockEmailBinding(capturedEmails),
      NOTIFICATIONS_API_KEY: 'super-secret-token',
      DISCORD_WEBHOOK_PRS: 'https://discord.com/api/webhooks/prs/token',
    };

    const req = new Request('https://notify.tupynambalucas.dev/api/notify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer super-secret-token',
      },
      body: JSON.stringify({
        channel: 'prs',
        severity: 'info',
        title: 'PR #70 opened on platform',
        summary: 'Add #pull-requests channel and fix HTML source rendering.',
        source: 'github-actions/platform',
        actionUrl: 'https://github.com/tupynambalucas-dev/platform/pull/70',
        sendEmail: true,
        sendDiscord: true,
      }),
    });

    const res = await handleRequest(req, env, {
      fetcher: (input) => {
        discordUrls.push(requestInputToUrl(input));
        return Promise.resolve(new Response(null, { status: 204 }));
      },
    });

    assert.equal(res.status, 202);
    assert.deepEqual(discordUrls, ['https://discord.com/api/webhooks/prs/token']);
    assert.equal(capturedEmails.length, 1);
    assert.match(
      String(capturedEmails[0].html),
      /<p><strong>Source:<\/strong> github-actions\/platform<\/p>/,
    );
  });

  it('dispatches releases and changelogs alerts to dedicated Discord webhooks and exposes health flags', async () => {
    const discordCalls: Array<{ url: string; body: string }> = [];
    const env: NotificationsEnv = {
      NOTIFICATIONS_API_KEY: 'super-secret-token',
      DISCORD_WEBHOOK_RELEASES: 'https://discord.com/api/webhooks/releases/token',
      DISCORD_WEBHOOK_CHANGELOGS: 'https://discord.com/api/webhooks/changelogs/token',
    };

    const healthRes = await handleRequest(
      new Request('https://notify.tupynambalucas.dev/api/health'),
      env,
    );
    const healthBody = await healthRes.json<{
      bindings: { discordReleases: boolean; discordChangelogs: boolean };
    }>();
    assert.equal(healthBody.bindings.discordReleases, true);
    assert.equal(healthBody.bindings.discordChangelogs, true);

    const fetcher: typeof fetch = (input, init) => {
      discordCalls.push({
        url: requestInputToUrl(input),
        body: typeof init?.body === 'string' ? init.body : '',
      });
      return Promise.resolve(new Response(null, { status: 204 }));
    };

    const relRes = await handleRequest(
      new Request('https://notify.tupynambalucas.dev/api/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer super-secret-token',
        },
        body: JSON.stringify({
          channel: 'releases',
          severity: 'success',
          title: 'Release v1.2.0 — tupynambalucas-dev/foundation',
          summary: 'Published new release via git-cliff.',
          source: 'git-cliff',
          details: { Repository: 'tupynambalucas-dev/foundation', Version: 'v1.2.0' },
          actionUrl: 'https://github.com/tupynambalucas-dev/foundation/releases/tag/v1.2.0',
          sendDiscord: true,
        }),
      }),
      env,
      { fetcher },
    );
    assert.equal(relRes.status, 202);

    const chgRes = await handleRequest(
      new Request('https://notify.tupynambalucas.dev/api/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer super-secret-token',
        },
        body: JSON.stringify({
          channel: 'changelogs',
          severity: 'info',
          title: 'Root CHANGELOG.md Updated — tupynambalucas-dev/agent-mesh',
          summary: 'Updated root CHANGELOG.md by release-please.',
          source: 'release-please',
          details: { Repository: 'tupynambalucas-dev/agent-mesh', Generator: 'release-please' },
          actionUrl: 'https://github.com/tupynambalucas-dev/agent-mesh/blob/main/CHANGELOG.md',
          sendDiscord: true,
        }),
      }),
      env,
      { fetcher },
    );
    assert.equal(chgRes.status, 202);
    assert.equal(discordCalls.length, 2);
    assert.equal(discordCalls[0].url, 'https://discord.com/api/webhooks/releases/token');
    assert.match(discordCalls[0].body, /Open GitHub Release/);
    assert.equal(discordCalls[1].url, 'https://discord.com/api/webhooks/changelogs/token');
    assert.match(discordCalls[1].body, /Open Root CHANGELOG\.md/);
  });
});
