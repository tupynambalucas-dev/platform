// eslint-disable-next-line import-x/no-unresolved
import { DurableObject } from 'cloudflare:workers';
import { listGuildMembers, sendChannelMessage } from '../../acl/discord/rest-client.js';
import type {
  CommunityGatewayStatus,
  CommunityGatewaySyncSummary,
  DiscordEnv,
  DiscordMemberSnapshot,
} from '../../types.js';
import {
  buildMemberAuditPayload,
  buildMemberWelcomePayload,
  diffMemberSnapshots,
} from './messages.js';

/**
 * SQLite-backed Durable Object coordinating Tier 2 (tupynambalucas-org-community)
 * guild member lifecycle state, welcome cards (#member-arrivals), and audit logs (#member-audit).
 */
export class CommunityGatewayDO extends DurableObject<DiscordEnv> {
  constructor(ctx: DurableObjectState, env: DiscordEnv) {
    super(ctx, env);
    void ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS known_members (
          user_id TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          global_name TEXT,
          bot INTEGER NOT NULL DEFAULT 0,
          joined_at TEXT
        )
      `);
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS gateway_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `);
    });
  }

  private getMeta(key: string): string | null {
    const rows = this.ctx.storage.sql
      .exec('SELECT key, value FROM gateway_meta WHERE key = ?', key)
      .toArray();
    const val = rows[0]?.value;
    return typeof val === 'string' ? val : null;
  }

  private setMeta(key: string, value: string): void {
    this.ctx.storage.sql.exec(
      'INSERT INTO gateway_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      key,
      value,
    );
  }

  private loadKnownMembers(): DiscordMemberSnapshot[] {
    const rows = this.ctx.storage.sql
      .exec('SELECT user_id, username, global_name, bot, joined_at FROM known_members')
      .toArray();
    return rows.map((row) => ({
      userId: typeof row.user_id === 'string' ? row.user_id : '',
      username: typeof row.username === 'string' ? row.username : '',
      globalName: typeof row.global_name === 'string' ? row.global_name : null,
      bot: Number(row.bot ?? 0) === 1,
      joinedAt: typeof row.joined_at === 'string' ? row.joined_at : null,
    }));
  }

  private replaceKnownMembers(members: readonly DiscordMemberSnapshot[]): void {
    this.ctx.storage.sql.exec('DELETE FROM known_members');
    for (const member of members) {
      this.ctx.storage.sql.exec(
        'INSERT INTO known_members (user_id, username, global_name, bot, joined_at) VALUES (?, ?, ?, ?, ?)',
        member.userId,
        member.username,
        member.globalName,
        member.bot ? 1 : 0,
        member.joinedAt,
      );
    }
  }

  async getStatus(): Promise<CommunityGatewayStatus> {
    const seeded = this.getMeta('seeded') === 'true';
    const countRows = this.ctx.storage.sql
      .exec<{ total: number }>('SELECT COUNT(*) AS total FROM known_members')
      .toArray();
    return {
      seeded,
      memberCount: countRows[0]?.total ?? 0,
      lastSyncAt: this.getMeta('last_sync_at'),
      lastSyncStatus: this.getMeta('last_sync_status'),
    };
  }

  async syncMembers(): Promise<CommunityGatewaySyncSummary> {
    const checkedAt = new Date().toISOString();
    const guildId = this.env.DISCORD_GUILD_ID?.trim();
    const botToken = this.env.ORG_COMMUNITY_DISCORD_BOT_TOKEN?.trim();

    if (!guildId || !botToken) {
      this.setMeta('last_sync_at', checkedAt);
      this.setMeta('last_sync_status', 'unconfigured');
      return {
        ok: false,
        status: 'unconfigured',
        memberCount: 0,
        joinedCount: 0,
        departedCount: 0,
        checkedAt,
        detail: 'Missing DISCORD_GUILD_ID or ORG_COMMUNITY_DISCORD_BOT_TOKEN.',
      };
    }

    const res = await listGuildMembers(guildId, botToken);
    if (!res.ok || !res.data) {
      const status = res.status === 403 || res.status === 404 ? 'not-installed' : 'error';
      this.setMeta('last_sync_at', checkedAt);
      this.setMeta('last_sync_status', status);
      return {
        ok: false,
        status,
        memberCount: 0,
        joinedCount: 0,
        departedCount: 0,
        checkedAt,
        detail:
          status === 'not-installed'
            ? 'org-community bot is not yet installed in the guild or GUILD_MEMBERS intent is disabled.'
            : res.error,
      };
    }

    const currentMembers = res.data;
    const isSeeded = this.getMeta('seeded') === 'true';

    if (!isSeeded) {
      this.replaceKnownMembers(currentMembers);
      this.setMeta('seeded', 'true');
      this.setMeta('last_sync_at', checkedAt);
      this.setMeta('last_sync_status', 'seeded');
      return {
        ok: true,
        status: 'seeded',
        memberCount: currentMembers.length,
        joinedCount: 0,
        departedCount: 0,
        checkedAt,
      };
    }

    const previousMembers = this.loadKnownMembers();
    const { joined, departed } = diffMemberSnapshots(previousMembers, currentMembers);

    // Persist updated member roster before dispatching outbound notifications
    this.replaceKnownMembers(currentMembers);
    this.setMeta('last_sync_at', checkedAt);
    this.setMeta('last_sync_status', 'synced');

    const arrivalsChannelId = this.env.MEMBER_ARRIVALS_CHANNEL_ID?.trim();
    const auditChannelId = this.env.MEMBER_AUDIT_CHANNEL_ID?.trim();
    const rulesChannelId = this.env.RULES_CHANNEL_ID?.trim() || '1580973582752682045';

    for (const member of joined) {
      if (arrivalsChannelId) {
        await sendChannelMessage(
          arrivalsChannelId,
          botToken,
          buildMemberWelcomePayload(member, rulesChannelId, checkedAt),
        );
      }
      if (auditChannelId) {
        await sendChannelMessage(
          auditChannelId,
          botToken,
          buildMemberAuditPayload('join', member, checkedAt),
        );
      }
    }

    for (const member of departed) {
      if (auditChannelId) {
        await sendChannelMessage(
          auditChannelId,
          botToken,
          buildMemberAuditPayload('leave', member, checkedAt),
        );
      }
    }

    return {
      ok: true,
      status: 'synced',
      memberCount: currentMembers.length,
      joinedCount: joined.length,
      departedCount: departed.length,
      checkedAt,
    };
  }
}
