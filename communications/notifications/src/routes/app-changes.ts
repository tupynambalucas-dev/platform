import {
  ALERT_SEVERITY_COLORS,
  AppDriftPointerAlertSchema,
  CORPORATE_EMAILS,
  buildPortalDriftUrl,
  type AppDriftPointerAlertInput,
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

/**
 * Zero-Leakage App Drift Pointer Dispatcher.
 * Transmits ONLY pointer metadata (provider, appName, appSlug, driftCount, trigger, authenticated portal URL).
 * Never emits raw diffs, permissions, scopes, or internal credentials to Discord or email.
 */
export async function executeAppDriftAlert(
  env: NotificationsEnv,
  rawAlert: AppDriftPointerAlertInput,
  options: RuntimeOptions = {},
): Promise<DispatchSummary> {
  const parsed = AppDriftPointerAlertSchema.safeParse(rawAlert);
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
  const portalUrl = alert.portalDriftUrl ?? buildPortalDriftUrl(alert.appSlug);
  const checkedAt = alert.checkedAt ?? new Date().toISOString();
  const providerLabel =
    alert.provider === 'github'
      ? 'GitHub App'
      : alert.provider === 'gcloud'
        ? 'Google Cloud OAuth App'
        : 'Discord Bot Application';
  const plural = alert.driftCount === 1 ? 'divergence' : 'divergences';
  const title = `[DRIFT] ${alert.appName} - ${alert.driftCount} ${plural} detected`;
  const summaryLine = `${providerLabel} '${alert.appSlug}' requires manual reconciliation in the Identity Portal (protected by Cloudflare Access).`;

  const recipient = env.ALERT_RECIPIENT_EMAIL?.trim() || CORPORATE_EMAILS.inbound.contact;

  const emailText = [
    title,
    ``,
    summaryLine,
    ``,
    `Provider: ${providerLabel}`,
    `App Slug: ${alert.appSlug}`,
    `Divergent Fields: ${alert.driftCount}`,
    `Trigger: ${alert.trigger}`,
    `Checked At: ${checkedAt}`,
    ``,
    `Inspect full diff and apply remediation securely at:`,
    portalUrl,
  ].join('\n');

  const emailHtml = [
    `<h2>${escapeHtml(title)}</h2>`,
    `<p>${escapeHtml(summaryLine)}</p>`,
    `<ul>`,
    `<li><strong>Provider:</strong> ${escapeHtml(providerLabel)}</li>`,
    `<li><strong>App Slug:</strong> <code>${escapeHtml(alert.appSlug)}</code></li>`,
    `<li><strong>Divergent Fields:</strong> ${alert.driftCount}</li>`,
    `<li><strong>Trigger:</strong> ${escapeHtml(alert.trigger)}</li>`,
    `<li><strong>Checked At:</strong> ${escapeHtml(checkedAt)}</li>`,
    `</ul>`,
    `<p><a href="${escapeHtml(portalUrl)}">Open Identity Portal Drift Inspector (Cloudflare Access)</a></p>`,
  ].join('\n');

  const settled = await Promise.allSettled([
    sendDiscordWebhook(
      env,
      'identity',
      {
        username: 'tupynambalucas.dev Identity Alerts',
        embeds: [
          {
            title,
            description: summaryLine,
            url: portalUrl,
            color: ALERT_SEVERITY_COLORS[alert.severity],
            timestamp: checkedAt,
            fields: [
              { name: 'Provider', value: providerLabel, inline: true },
              { name: 'App Slug', value: alert.appSlug, inline: true },
              { name: 'Divergent Fields', value: String(alert.driftCount), inline: true },
              { name: 'Trigger', value: alert.trigger, inline: true },
              { name: 'Identity Portal (Zero-Leakage)', value: portalUrl, inline: false },
            ],
            footer: { text: 'Zero-Leakage Pointer | Full diff behind Cloudflare Access' },
          },
        ],
      },
      options,
    ),
    sendViaCloudflareEmail(env, {
      from: { email: CORPORATE_EMAILS.outbound.alerts, name: 'tupynambalucas.dev Identity Alerts' },
      to: recipient,
      subject: title,
      text: emailText,
      html: emailHtml,
    }),
  ]);

  const results: ChannelDispatchResult[] = settled.map((item, idx) => {
    if (item.status === 'fulfilled') {
      return item.value;
    }
    return {
      channel: idx === 0 ? 'discord' : 'cloudflare-email',
      delivered: false,
      error: item.reason instanceof Error ? item.reason.message : 'Unexpected dispatch error',
    };
  });

  return {
    ok: results.some((r) => r.delivered),
    results,
  };
}

export async function handleAppChanges(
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

  const parsed = AppDriftPointerAlertSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: 'Validation failed. Only zero-leakage drift pointer fields are permitted.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const summary = await executeAppDriftAlert(env, parsed.data, options);
  return Response.json(summary, { status: summary.ok ? 202 : 502 });
}
