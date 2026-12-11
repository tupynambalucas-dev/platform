import {
  ALERT_SEVERITY_COLORS,
  CORPORATE_EMAILS,
  PlatformAlertSchema,
  type PlatformAlertInput,
} from '@tupynambalucas-dev/communications-core';
import { sendViaCloudflareEmail } from '../channels/cloudflare-email.adapter.js';
import { sendDiscordWebhook } from '../channels/discord-webhook.adapter.js';
import { authenticateBearerRequest } from '../security/auth.js';
import type {
  ChannelDispatchResult,
  DispatchSummary,
  NotificationsEnv,
  RuntimeOptions,
} from '../types.js';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function executePlatformAlert(
  env: NotificationsEnv,
  rawAlert: PlatformAlertInput,
  options: RuntimeOptions = {},
): Promise<DispatchSummary> {
  const parsed = PlatformAlertSchema.safeParse(rawAlert);
  if (!parsed.success) {
    return {
      ok: false,
      results: [
        {
          channel: 'discord',
          delivered: false,
          error: parsed.error.issues.map((issue) => issue.message).join('; '),
        },
      ],
    };
  }

  const alert = parsed.data;
  const timestamp = new Date().toISOString();
  const tasks: Array<Promise<ChannelDispatchResult>> = [];

  if (alert.sendDiscord) {
    const detailFields = alert.details
      ? Object.entries(alert.details).map(([key, value]) => ({
          name: key,
          value,
          inline: true,
        }))
      : [];

    const isRelease = alert.channel === 'releases';
    const isChangelog = alert.channel === 'changelogs';
    const username = isRelease
      ? 'tupynambalucas.dev Releases'
      : isChangelog
        ? 'tupynambalucas.dev Changelogs'
        : 'tupynambalucas.dev Alerts';
    const embedTitle =
      isRelease || isChangelog ? alert.title : `[${alert.severity.toUpperCase()}] ${alert.title}`;
    const actionLabel = isRelease ? 'Release Link' : isChangelog ? 'Changelog Link' : 'Action URL';
    const actionValue = alert.actionUrl
      ? isRelease
        ? `[Open GitHub Release](${alert.actionUrl})`
        : isChangelog
          ? `[Open Root CHANGELOG.md](${alert.actionUrl})`
          : alert.actionUrl
      : undefined;

    tasks.push(
      sendDiscordWebhook(
        env,
        alert.channel,
        {
          username,
          embeds: [
            {
              title: embedTitle,
              description: alert.summary,
              url: alert.actionUrl,
              color: ALERT_SEVERITY_COLORS[alert.severity],
              timestamp,
              fields: [
                ...(alert.source ? [{ name: 'Source', value: alert.source, inline: true }] : []),
                ...detailFields,
                ...(actionValue ? [{ name: actionLabel, value: actionValue, inline: false }] : []),
              ],
              footer: { text: `tupynambalucas.dev | channel: ${alert.channel}` },
            },
          ],
        },
        options,
      ),
    );
  }

  if (alert.sendEmail) {
    const recipient =
      alert.emailTo || env.ALERT_RECIPIENT_EMAIL?.trim() || CORPORATE_EMAILS.inbound.contact;
    const detailLines = alert.details
      ? Object.entries(alert.details).map(([k, v]) => `${k}: ${v}`)
      : [];

    const text = [
      `[${alert.severity.toUpperCase()}] ${alert.title}`,
      ``,
      alert.summary,
      ...(alert.source ? [``, `Source: ${alert.source}`] : []),
      ...(detailLines.length > 0 ? [``, ...detailLines] : []),
      ...(alert.actionUrl ? [``, `Action URL: ${alert.actionUrl}`] : []),
      ``,
      `Timestamp: ${timestamp}`,
    ].join('\n');

    const html = [
      `<h2>[${escapeHtml(alert.severity.toUpperCase())}] ${escapeHtml(alert.title)}</h2>`,
      `<p>${escapeHtml(alert.summary).replaceAll('\n', '<br />')}</p>`,
      ...(alert.source ? [`<p><strong>Source:</strong> ${escapeHtml(alert.source)}</p>`] : []),
      ...(detailLines.length > 0
        ? [`<ul>${detailLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`]
        : []),
      ...(alert.actionUrl
        ? [`<p><a href="${escapeHtml(alert.actionUrl)}">Open Action Link</a></p>`]
        : []),
      `<p><small>Timestamp: ${timestamp}</small></p>`,
    ].join('\n');

    tasks.push(
      sendViaCloudflareEmail(env, {
        from: { email: CORPORATE_EMAILS.outbound.alerts, name: 'tupynambalucas.dev Alerts' },
        to: recipient,
        subject: `[${alert.severity.toUpperCase()}] ${alert.title}`,
        text,
        html,
      }),
    );
  }

  const results = await Promise.all(tasks);
  return {
    ok: results.some((r) => r.delivered),
    results,
  };
}

export async function handleDispatch(
  request: Request,
  env: NotificationsEnv,
  options: RuntimeOptions = {},
): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }

  const authError = authenticateBearerRequest(request, env);
  if (authError) {
    return authError;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = PlatformAlertSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: 'Validation failed.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const summary = await executePlatformAlert(env, parsed.data, options);
  return Response.json(summary, { status: summary.ok ? 202 : 502 });
}
