import { z } from 'zod';
import { DISCORD_API_BASE } from '../src/acl/discord/rest-client.js';
import { ORG_OPS_SLASH_COMMANDS } from '../src/modules/ops/commands.js';

const RegisteredCommandListSchema = z.array(z.object({ id: z.string(), name: z.string() }));

async function main(): Promise<void> {
  const appId = process.env.ORG_OPS_DISCORD_APPLICATION_ID?.trim() ?? '1581000517096570933';
  const botToken = process.env.ORG_OPS_DISCORD_BOT_TOKEN?.trim();
  const guildId = process.env.DISCORD_GUILD_ID ? process.env.DISCORD_GUILD_ID.trim() : undefined;

  if (!botToken) {
    console.error('[register-commands] Missing ORG_OPS_DISCORD_BOT_TOKEN in environment.');
    process.exit(1);
  }

  const endpoint = guildId
    ? `${DISCORD_API_BASE}/applications/${encodeURIComponent(appId)}/guilds/${encodeURIComponent(guildId)}/commands`
    : `${DISCORD_API_BASE}/applications/${encodeURIComponent(appId)}/commands`;

  // Always register global commands (work across all installed guilds & available immediately on guild install)
  const globalEndpoint = `${DISCORD_API_BASE}/applications/${encodeURIComponent(appId)}/commands`;
  const headers = {
    Authorization: `Bot ${botToken}`,
    'Content-Type': 'application/json',
    'User-Agent': 'DiscordBot (https://discord.tupynambalucas.dev, 1.0)',
  };

  const globalRes = await fetch(globalEndpoint, {
    method: 'PUT',
    headers,
    body: JSON.stringify(ORG_OPS_SLASH_COMMANDS),
  });

  if (!globalRes.ok) {
    const errText = await globalRes.text();
    console.error(
      `[register-commands] Failed global command registration (HTTP ${globalRes.status}): ${errText}`,
    );
    process.exit(1);
  }

  const globalParsed = RegisteredCommandListSchema.parse(await globalRes.json());
  console.info(
    `[register-commands] Registered ${globalParsed.length} global commands for org-ops (${appId}): ${globalParsed.map((c) => `/${c.name}`).join(', ')}`,
  );

  if (guildId) {
    const guildRes = await fetch(endpoint, {
      method: 'PUT',
      headers,
      body: JSON.stringify(ORG_OPS_SLASH_COMMANDS),
    });
    if (guildRes.ok) {
      const guildParsed = RegisteredCommandListSchema.parse(await guildRes.json());
      console.info(
        `[register-commands] Registered ${guildParsed.length} instant guild commands in guild ${guildId}.`,
      );
    } else {
      console.info(
        `[register-commands] Guild ${guildId} instant registration skipped (HTTP ${guildRes.status} — install org-ops into guild first; global commands are already active).`,
      );
    }
  }
}

void main();
