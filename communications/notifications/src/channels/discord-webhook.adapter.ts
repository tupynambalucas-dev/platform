import {
  DiscordNotificationSchema,
  sanitizeDiscordPayload,
  type AlertChannel,
  type RawDiscordPayload,
} from '@tupynambalucas-dev/communications-core';
import type { ChannelDispatchResult, NotificationsEnv, RuntimeOptions } from '../types.js';

const MAX_RATE_LIMIT_RETRIES = 2;
const MAX_BACKOFF_MS = 5000;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function resolveDiscordWebhookUrl(
  env: NotificationsEnv,
  channel: AlertChannel,
): string | undefined {
  switch (channel) {
    case 'contact':
      return env.DISCORD_WEBHOOK_CONTACT?.trim() || undefined;
    case 'identity':
      return env.DISCORD_WEBHOOK_IDENTITY?.trim() || undefined;
    case 'prs':
      return env.DISCORD_WEBHOOK_PRS?.trim() || undefined;
    case 'security':
      return env.DISCORD_WEBHOOK_SECURITY?.trim() || undefined;
    case 'deploys':
      return env.DISCORD_WEBHOOK_DEPLOYS?.trim() || undefined;
    case 'releases':
      return env.DISCORD_WEBHOOK_RELEASES?.trim() || undefined;
    case 'changelogs':
      return env.DISCORD_WEBHOOK_CHANGELOGS?.trim() || undefined;
  }
}

interface DiscordRateLimitBody {
  retry_after?: number;
}

/**
 * Dispatches a sanitized, zero-emoji Discord Webhook message with:
 * - Strict field sanitization and 256/1024/4096/6000 character bounds
 * - allowed_mentions: { parse: [] } by default
 * - HTTP 429 retry_after backoff without ?wait=true
 */
export async function sendDiscordWebhook(
  env: NotificationsEnv,
  channel: AlertChannel,
  rawPayload: RawDiscordPayload,
  options: RuntimeOptions = {},
): Promise<ChannelDispatchResult> {
  const webhookUrl = resolveDiscordWebhookUrl(env, channel);
  if (!webhookUrl) {
    return {
      channel: 'discord',
      delivered: false,
      skipped: true,
      error: `Discord webhook for channel '${channel}' is not configured.`,
    };
  }

  const sanitized = sanitizeDiscordPayload(rawPayload);
  const parsed = DiscordNotificationSchema.safeParse(sanitized);
  if (!parsed.success) {
    return {
      channel: 'discord',
      delivered: false,
      error: parsed.error.issues.map((issue) => issue.message).join('; '),
    };
  }

  const fetcher = options.fetcher ?? fetch;
  const sleep = options.sleep ?? defaultSleep;
  const serialized = JSON.stringify(parsed.data);

  for (let attempt = 0; attempt <= MAX_RATE_LIMIT_RETRIES; attempt += 1) {
    try {
      const response = await fetcher(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
      });

      if (response.ok) {
        return {
          channel: 'discord',
          delivered: true,
          statusCode: response.status,
        };
      }

      if (response.status === 429 && attempt < MAX_RATE_LIMIT_RETRIES) {
        const retryHeader = response.headers.get('Retry-After');
        let retryMs = 1000;
        if (retryHeader && !Number.isNaN(Number(retryHeader))) {
          retryMs = Math.ceil(Number(retryHeader) * 1000);
        } else {
          const body = (await response.json().catch(() => ({}))) as DiscordRateLimitBody;
          if (typeof body.retry_after === 'number' && Number.isFinite(body.retry_after)) {
            retryMs = Math.ceil(body.retry_after * 1000);
          }
        }
        await sleep(Math.min(Math.max(retryMs, 50), MAX_BACKOFF_MS));
        continue;
      }

      return {
        channel: 'discord',
        delivered: false,
        statusCode: response.status,
        error: `Discord webhook returned HTTP ${response.status}`,
      };
    } catch (err) {
      return {
        channel: 'discord',
        delivered: false,
        error: err instanceof Error ? err.message : 'Discord webhook network error',
      };
    }
  }

  return {
    channel: 'discord',
    delivered: false,
    statusCode: 429,
    error: 'Discord webhook rate limit retries exhausted.',
  };
}
