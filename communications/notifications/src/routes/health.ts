import type { NotificationsEnv } from '../types.js';

export function handleHealth(env: NotificationsEnv): Response {
  return Response.json(
    {
      status: 'ok',
      service: 'tupynambalucas-communications-notifications',
      bindings: {
        email: Boolean(env.EMAIL),
        discordContact: Boolean(env.DISCORD_WEBHOOK_CONTACT),
        discordIdentity: Boolean(env.DISCORD_WEBHOOK_IDENTITY),
        discordPrs: Boolean(env.DISCORD_WEBHOOK_PRS),
        discordSecurity: Boolean(env.DISCORD_WEBHOOK_SECURITY),
        discordDeploys: Boolean(env.DISCORD_WEBHOOK_DEPLOYS),
        discordReleases: Boolean(env.DISCORD_WEBHOOK_RELEASES),
        discordChangelogs: Boolean(env.DISCORD_WEBHOOK_CHANGELOGS),
        turnstile: Boolean(env.TURNSTILE_SECRET_KEY),
        apiKey: Boolean(env.NOTIFICATIONS_API_KEY),
        externalEmail: Boolean(env.RESEND_API_KEY),
      },
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
