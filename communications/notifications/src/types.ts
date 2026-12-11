import type { AlertChannel } from '@tupynambalucas-dev/communications-core';

export interface NotificationsEnv {
  EMAIL?: SendEmail;
  ALLOWED_ORIGINS?: string;
  ALERT_RECIPIENT_EMAIL?: string;
  NOTIFICATIONS_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  DISCORD_WEBHOOK_CONTACT?: string;
  DISCORD_WEBHOOK_IDENTITY?: string;
  DISCORD_WEBHOOK_PRS?: string;
  DISCORD_WEBHOOK_SECURITY?: string;
  DISCORD_WEBHOOK_DEPLOYS?: string;
  DISCORD_WEBHOOK_RELEASES?: string;
  DISCORD_WEBHOOK_CHANGELOGS?: string;
  RESEND_API_KEY?: string;
}

export interface ChannelDispatchResult {
  channel: 'cloudflare-email' | 'external-email' | 'discord';
  delivered: boolean;
  skipped?: boolean;
  messageId?: string;
  statusCode?: number;
  error?: string;
}

export interface DispatchSummary {
  ok: boolean;
  results: ChannelDispatchResult[];
}

export interface RuntimeOptions {
  fetcher?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
}

export type DiscordChannelKey = AlertChannel;
