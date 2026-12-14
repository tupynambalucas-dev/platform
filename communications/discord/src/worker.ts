// eslint-disable-next-line import-x/no-unresolved
import { WorkerEntrypoint } from 'cloudflare:workers';
import { CommunityGatewayDO } from './modules/community/gateway-do.js';
import { handleRequest } from './router.js';
import type { DiscordEnv } from './types.js';

export { CommunityGatewayDO };

/**
 * Sovereign Edge Discord Runtime WorkerEntrypoint.
 * Hosts Tier 3 (tupynambalucas-org-ops) Ed25519 HTTP Interactions and
 * Tier 2 (tupynambalucas-org-community) SQLite Durable Object member lifecycle reconciliation.
 */
export default class DiscordPlatformWorker extends WorkerEntrypoint<DiscordEnv> {
  async fetch(request: Request): Promise<Response> {
    return handleRequest(request, this.env);
  }

  async scheduled(_controller: ScheduledController): Promise<void> {
    const guildId = this.env.DISCORD_GUILD_ID?.trim();
    if (!guildId || !this.env.COMMUNITY_GATEWAY) {
      return;
    }
    const stub = this.env.COMMUNITY_GATEWAY.getByName(guildId);
    await stub.syncMembers();
  }
}
