import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { z } from 'zod';
import { verifyDiscordEd25519Signature } from './acl/discord/ed25519.js';
import {
  buildMemberAuditPayload,
  buildMemberWelcomePayload,
  diffMemberSnapshots,
} from './modules/community/messages.js';
import { ORG_OPS_SLASH_COMMANDS } from './modules/ops/commands.js';
import { ALLOWED_OPS_ROLE_IDS, authorizeOpsInteraction } from './modules/ops/rbac.js';
import { handleRequest } from './router.js';
import type { DiscordEnv, DiscordMemberSnapshot } from './types.js';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function generateEd25519Fixture(): Promise<{
  publicKeyHex: string;
  sign: (timestamp: string, body: string) => Promise<string>;
}> {
  const pair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  const rawPub = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  return {
    publicKeyHex: bytesToHex(rawPub),
    sign: async (timestamp: string, body: string) => {
      const sig = new Uint8Array(
        await crypto.subtle.sign(
          'Ed25519',
          pair.privateKey,
          new TextEncoder().encode(`${timestamp}${body}`),
        ),
      );
      return bytesToHex(sig);
    },
  };
}

describe('@tupynambalucas-dev/communications-discord', () => {
  it('verifies valid Ed25519 signatures and rejects tampered payloads', async () => {
    const fixture = await generateEd25519Fixture();
    const timestamp = '1797270000';
    const body = JSON.stringify({ id: '1', type: 1 });
    const sig = await fixture.sign(timestamp, body);

    assert.equal(
      await verifyDiscordEd25519Signature(body, sig, timestamp, fixture.publicKeyHex),
      true,
    );
    assert.equal(
      await verifyDiscordEd25519Signature(`${body} `, sig, timestamp, fixture.publicKeyHex),
      false,
    );
    assert.equal(
      await verifyDiscordEd25519Signature(body, 'deadbeef', timestamp, fixture.publicKeyHex),
      false,
    );
  });

  it('responds with PONG (type 1) to signed Discord PING interactions and 401 to unsigned requests', async () => {
    const fixture = await generateEd25519Fixture();
    const env: DiscordEnv = {
      DISCORD_GUILD_ID: '1577455306068197498',
      ORG_OPS_DISCORD_PUBLIC_KEY: fixture.publicKeyHex,
    };

    const unsignedRes = await handleRequest(
      new Request('https://discord.tupynambalucas.dev/api/interactions/org-ops', {
        method: 'POST',
        body: JSON.stringify({ id: '1', type: 1 }),
      }),
      env,
    );
    assert.equal(unsignedRes.status, 401);

    const timestamp = '1797270001';
    const body = JSON.stringify({ id: '2', type: 1 });
    const signature = await fixture.sign(timestamp, body);
    const pingRes = await handleRequest(
      new Request('https://discord.tupynambalucas.dev/api/interactions/org-ops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Signature-Ed25519': signature,
          'X-Signature-Timestamp': timestamp,
        },
        body,
      }),
      env,
    );
    assert.equal(pingRes.status, 200);
    assert.deepEqual(await pingRes.json(), { type: 1 });
  });

  it('enforces guild and internal role RBAC on org-ops Slash Commands', async () => {
    const env: DiscordEnv = { DISCORD_GUILD_ID: '1577455306068197498' };

    assert.equal(
      authorizeOpsInteraction(
        {
          id: '10',
          type: 2,
          guild_id: '999999999',
          member: { roles: [ALLOWED_OPS_ROLE_IDS[0]] },
        },
        env,
      ).allowed,
      false,
    );

    assert.equal(
      authorizeOpsInteraction(
        {
          id: '11',
          type: 2,
          guild_id: '1577455306068197498',
          member: { roles: ['1580981163709698138'] }, // Contractors
        },
        env,
      ).allowed,
      false,
    );

    assert.equal(
      authorizeOpsInteraction(
        {
          id: '12',
          type: 2,
          guild_id: '1577455306068197498',
          member: { roles: ['1580997812059906229'] }, // Core Maintainers
        },
        env,
      ).allowed,
      true,
    );
  });

  it('executes /status, /drift, /pr, and /deploy commands with live mock fetchers', async () => {
    const fixture = await generateEd25519Fixture();
    const env: DiscordEnv = {
      DISCORD_GUILD_ID: '1577455306068197498',
      ORG_OPS_DISCORD_PUBLIC_KEY: fixture.publicKeyHex,
      NOTIFICATIONS_URL: 'https://notify.tupynambalucas.dev',
      IDENTITY_PORTAL_URL: 'https://identity-portal.tupynambalucas.dev',
    };

    const fetcher = (async (input: RequestInfo | URL) => {
      const url =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.endsWith('/api/health')) {
        return Response.json({
          status: 'ok',
          bindings: { email: true, apiKey: true, discordPrs: true },
        });
      }
      if (url.endsWith('/api/apps/status')) {
        return Response.json({
          apps: [
            {
              slug: 'org-comms',
              name: 'tupynambalucas-org-comms',
              state: 'synced',
              provisioned: true,
              driftCount: 0,
            },
            {
              slug: 'org-ops',
              name: 'tupynambalucas-org-ops',
              state: 'drifted',
              provisioned: true,
              driftCount: 1,
            },
          ],
        });
      }
      return new Response('Not Found', { status: 404 });
    }) as typeof fetch;

    for (const cmd of ORG_OPS_SLASH_COMMANDS) {
      const body = JSON.stringify({
        id: `cmd-${cmd.name}`,
        type: 2,
        guild_id: '1577455306068197498',
        member: { roles: ['1580997812059906229'] },
        data: {
          name: cmd.name,
          ...(cmd.name === 'pr' ? { options: [{ name: 'repo', type: 3, value: 'platform' }] } : {}),
        },
      });
      const timestamp = '1797270002';
      const sig = await fixture.sign(timestamp, body);

      const res = await handleRequest(
        new Request('https://discord.tupynambalucas.dev/api/interactions/org-ops', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Signature-Ed25519': sig,
            'X-Signature-Timestamp': timestamp,
          },
          body,
        }),
        env,
        { fetcher },
      );

      assert.equal(res.status, 200);
      const json = z
        .object({
          type: z.number(),
          data: z.object({
            flags: z.number(),
            embeds: z.array(z.object({ title: z.string() })),
          }),
        })
        .parse(await res.json());
      assert.equal(json.type, 4);
      assert.equal(json.data.flags, 64);
      assert.ok((json.data.embeds[0]?.title.length ?? 0) > 0);
    }
  });

  it('diffs member snapshots accurately and builds welcome and audit embeds', () => {
    const prev: DiscordMemberSnapshot[] = [
      {
        userId: '1',
        username: 'alice',
        globalName: 'Alice',
        bot: false,
        joinedAt: '2026-12-01T00:00:00Z',
      },
      {
        userId: '2',
        username: 'bob',
        globalName: 'Bob',
        bot: false,
        joinedAt: '2026-12-02T00:00:00Z',
      },
      {
        userId: '99',
        username: 'bot-a',
        globalName: null,
        bot: true,
        joinedAt: '2026-12-01T00:00:00Z',
      },
    ];
    const curr: DiscordMemberSnapshot[] = [
      {
        userId: '1',
        username: 'alice',
        globalName: 'Alice',
        bot: false,
        joinedAt: '2026-12-01T00:00:00Z',
      },
      {
        userId: '3',
        username: 'carol',
        globalName: 'Carol Dev',
        bot: false,
        joinedAt: '2026-12-14T18:00:00Z',
      },
      {
        userId: '100',
        username: 'bot-b',
        globalName: null,
        bot: true,
        joinedAt: '2026-12-14T18:00:00Z',
      },
    ];

    const diff = diffMemberSnapshots(prev, curr);
    assert.deepEqual(
      diff.joined.map((m) => m.userId),
      ['3'],
    );
    assert.deepEqual(
      diff.departed.map((m) => m.userId),
      ['2'],
    );

    const welcome = buildMemberWelcomePayload(
      diff.joined[0],
      '1580973582752682045',
      '2026-12-14T18:00:00Z',
    );
    assert.ok(welcome.content?.includes('<@3>'));
    assert.ok(welcome.embeds?.[0]?.title?.includes('Carol Dev'));

    const leaveAudit = buildMemberAuditPayload('leave', diff.departed[0], '2026-12-14T18:00:00Z');
    assert.ok(leaveAudit.embeds?.[0]?.title?.includes('Bob'));
  });

  it('reports safe boolean bindings on GET /api/health', async () => {
    const res = await handleRequest(new Request('https://discord.tupynambalucas.dev/api/health'), {
      DISCORD_GUILD_ID: '1577455306068197498',
      ORG_OPS_DISCORD_PUBLIC_KEY: 'a'.repeat(64),
    });
    assert.equal(res.status, 200);
    const json = z
      .object({
        status: z.string(),
        service: z.string(),
        bindings: z.object({
          orgOpsPublicKey: z.boolean(),
          orgCommunityBotToken: z.boolean(),
        }),
      })
      .parse(await res.json());
    assert.equal(json.status, 'ok');
    assert.equal(json.service, 'tupynambalucas-communications-discord');
    assert.equal(json.bindings.orgOpsPublicKey, true);
    assert.equal(json.bindings.orgCommunityBotToken, false);
  });

  it('allows public @everyone users to complete the stateless /profile-quiz flow', async () => {
    const fixture = await generateEd25519Fixture();
    const env: DiscordEnv = {
      DISCORD_GUILD_ID: '1577455306068197498',
      ORG_OPS_DISCORD_PUBLIC_KEY: fixture.publicKeyHex,
    };

    const startBody = JSON.stringify({
      id: 'quiz-start',
      type: 2,
      guild_id: '1577455306068197498',
      member: { roles: [] },
      data: { name: 'profile-quiz' },
    });
    const ts = '1797270100';
    const startSig = await fixture.sign(ts, startBody);
    const startRes = await handleRequest(
      new Request('https://discord.tupynambalucas.dev/api/interactions/org-ops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Signature-Ed25519': startSig,
          'X-Signature-Timestamp': ts,
        },
        body: startBody,
      }),
      env,
    );
    assert.equal(startRes.status, 200);
    const startJson = z
      .object({ type: z.number(), data: z.object({ flags: z.number() }) })
      .parse(await startRes.json());
    assert.equal(startJson.type, 4);
    assert.equal(startJson.data.flags, 64);

    const finishBody = JSON.stringify({
      id: 'quiz-finish',
      type: 3,
      guild_id: '1577455306068197498',
      member: { roles: [] },
      data: { custom_id: 'pq:4:aadb', component_type: 2 },
    });
    const finishSig = await fixture.sign(ts, finishBody);
    const finishRes = await handleRequest(
      new Request('https://discord.tupynambalucas.dev/api/interactions/org-ops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Signature-Ed25519': finishSig,
          'X-Signature-Timestamp': ts,
        },
        body: finishBody,
      }),
      env,
    );
    assert.equal(finishRes.status, 200);
    const finishJson = z
      .object({
        type: z.number(),
        data: z.object({ embeds: z.array(z.object({ description: z.string() })) }),
      })
      .parse(await finishRes.json());
    assert.equal(finishJson.type, 7);
    assert.ok(finishJson.data.embeds[0]?.description.includes('UI/UX Designer'));
  });
});
