import {
  sanitizeDiscordPayload,
  type RawDiscordPayload,
} from '@tupynambalucas-dev/communications-core';
import type { DiscordMemberSnapshot, DiscordRuntimeOptions } from '../../types.js';

export const DISCORD_API_BASE = 'https://discord.com/api/v10';
const DISCORD_USER_AGENT = 'DiscordBot (https://discord.tupynambalucas.dev, 1.0)';

interface RawDiscordGuildMember {
  user?: {
    id: string;
    username: string;
    global_name?: string | null;
    bot?: boolean;
  };
  joined_at?: string | null;
}

export interface DiscordRestResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

async function discordRestFetch<T>(
  path: string,
  botToken: string,
  init: RequestInit = {},
  options: DiscordRuntimeOptions = {},
): Promise<DiscordRestResult<T>> {
  const fetcher = options.fetcher ?? fetch;
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bot ${botToken}`);
  headers.set('User-Agent', DISCORD_USER_AGENT);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const res = await fetcher(`${DISCORD_API_BASE}${path}`, {
      ...init,
      headers,
    });

    if (res.status === 204) {
      return { ok: true, status: 204 };
    }

    const text = await res.text();
    let parsed: unknown = undefined;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!res.ok) {
      const msg =
        typeof parsed === 'object' && parsed !== null && 'message' in parsed
          ? String(parsed.message)
          : `Discord API HTTP ${res.status}`;
      return { ok: false, status: res.status, error: msg };
    }

    return { ok: true, status: res.status, data: parsed as T };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : 'Unexpected Discord REST network failure.',
    };
  }
}

export async function listGuildMembers(
  guildId: string,
  botToken: string,
  options: DiscordRuntimeOptions = {},
): Promise<DiscordRestResult<DiscordMemberSnapshot[]>> {
  const res = await discordRestFetch<RawDiscordGuildMember[]>(
    `/guilds/${encodeURIComponent(guildId)}/members?limit=1000`,
    botToken,
    { method: 'GET' },
    options,
  );
  if (!res.ok || !Array.isArray(res.data)) {
    return { ok: false, status: res.status, error: res.error };
  }

  const members: DiscordMemberSnapshot[] = [];
  for (const item of res.data) {
    if (!item.user?.id) continue;
    members.push({
      userId: item.user.id,
      username: item.user.username,
      globalName: item.user.global_name ?? null,
      bot: Boolean(item.user.bot),
      joinedAt: item.joined_at ?? null,
    });
  }

  return { ok: true, status: res.status, data: members };
}

export async function sendChannelMessage(
  channelId: string,
  botToken: string,
  payload: RawDiscordPayload,
  options: DiscordRuntimeOptions = {},
): Promise<DiscordRestResult<{ id: string }>> {
  const sanitized = sanitizeDiscordPayload(payload);
  return discordRestFetch<{ id: string }>(
    `/channels/${encodeURIComponent(channelId)}/messages`,
    botToken,
    {
      method: 'POST',
      body: JSON.stringify({
        content: sanitized.content,
        embeds: sanitized.embeds,
      }),
    },
    options,
  );
}
