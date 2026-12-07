import {
  ALERT_SEVERITY_COLORS,
  CORPORATE_EMAILS,
  ContactFormSchema,
} from '@tupynambalucas-dev/communications-core';
import { sendViaCloudflareEmail } from '../channels/cloudflare-email.adapter.js';
import { sendDiscordWebhook } from '../channels/discord-webhook.adapter.js';
import { buildCorsHeaders, isAllowedOrigin, verifyTurnstileToken } from '../security/auth.js';
import type { ChannelDispatchResult, NotificationsEnv, RuntimeOptions } from '../types.js';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function withCors(response: Response, origin: string | null, env: NotificationsEnv): Response {
  const headers = new Headers(response.headers);
  const cors = buildCorsHeaders(origin, env);
  cors.forEach((val, key) => headers.set(key, val));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function handleContact(
  request: Request,
  env: NotificationsEnv,
  options: RuntimeOptions = {},
): Promise<Response> {
  const origin = request.headers.get('Origin');

  if (request.method === 'OPTIONS') {
    if (origin && !isAllowedOrigin(origin, env)) {
      return new Response(null, { status: 403 });
    }
    return new Response(null, { status: 204, headers: buildCorsHeaders(origin, env) });
  }

  if (request.method !== 'POST') {
    return withCors(Response.json({ error: 'Method not allowed.' }, { status: 405 }), origin, env);
  }

  if (origin && !isAllowedOrigin(origin, env)) {
    return Response.json({ error: 'Origin not allowed.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return withCors(Response.json({ error: 'Invalid JSON body.' }, { status: 400 }), origin, env);
  }

  // Support both canonical camelCase turnstileToken and standard cf-turnstile-response field
  const normalizedBody =
    body && typeof body === 'object' && !Array.isArray(body)
      ? {
          ...(body as Record<string, unknown>),
          turnstileToken:
            (body as Record<string, unknown>).turnstileToken ??
            (body as Record<string, unknown>)['cf-turnstile-response'],
        }
      : body;

  const parsed = ContactFormSchema.safeParse(normalizedBody);
  if (!parsed.success) {
    return withCors(
      Response.json(
        {
          error: 'Validation failed.',
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 },
      ),
      origin,
      env,
    );
  }

  const form = parsed.data;
  const remoteIp = request.headers.get('CF-Connecting-IP');
  const turnstile = await verifyTurnstileToken(form.turnstileToken, remoteIp, env, options);
  if (!turnstile.success) {
    return withCors(
      Response.json(
        { error: 'Turnstile verification failed.', errorCodes: turnstile.errorCodes },
        { status: 403 },
      ),
      origin,
      env,
    );
  }

  const recipient = env.ALERT_RECIPIENT_EMAIL?.trim() || CORPORATE_EMAILS.inbound.contact;
  const timestamp = new Date().toISOString();
  const safeName = escapeHtml(form.name);
  const safeEmail = escapeHtml(form.email);
  const safeSubject = escapeHtml(form.subject);
  const safeMessageHtml = escapeHtml(form.message).replaceAll('\n', '<br />');

  const emailSubject = `[Contact] ${form.subject}`;
  const emailText = [
    `New contact form submission on tupynambalucas.dev`,
    ``,
    `Name: ${form.name}`,
    `Email: ${form.email}`,
    `Subject: ${form.subject}`,
    ...(form.source ? [`Source: ${form.source}`] : []),
    `Timestamp: ${timestamp}`,
    ``,
    `Message:`,
    form.message,
  ].join('\n');

  const emailHtml = [
    `<h2>New Contact Submission - tupynambalucas.dev</h2>`,
    `<p><strong>Name:</strong> ${safeName}<br />`,
    `<strong>Email:</strong> ${safeEmail}<br />`,
    `<strong>Subject:</strong> ${safeSubject}`,
    ...(form.source ? [`<br /><strong>Source:</strong> ${escapeHtml(form.source)}`] : []),
    `</p>`,
    `<hr />`,
    `<p>${safeMessageHtml}</p>`,
    `<p><small>Submitted at ${timestamp}</small></p>`,
  ].join('\n');

  const settled = await Promise.allSettled([
    sendViaCloudflareEmail(env, {
      from: { email: CORPORATE_EMAILS.outbound.noReply, name: 'tupynambalucas.dev Contact' },
      to: recipient,
      replyTo: { email: form.email, name: form.name },
      subject: emailSubject,
      html: emailHtml,
      text: emailText,
    }),
    sendDiscordWebhook(
      env,
      'contact',
      {
        username: 'tupynambalucas.dev Contact',
        embeds: [
          {
            title: `[CONTACT] ${form.subject}`,
            description: form.message,
            color: ALERT_SEVERITY_COLORS.info,
            timestamp,
            fields: [
              { name: 'Sender', value: form.name, inline: true },
              { name: 'Reply-To', value: form.email, inline: true },
              ...(form.source ? [{ name: 'Source', value: form.source, inline: true }] : []),
            ],
            footer: { text: 'tupynambalucas-communications-notifications' },
          },
        ],
      },
      options,
    ),
  ]);

  const results: ChannelDispatchResult[] = settled.map((item, idx) => {
    if (item.status === 'fulfilled') {
      return item.value;
    }
    return {
      channel: idx === 0 ? 'cloudflare-email' : 'discord',
      delivered: false,
      error: item.reason instanceof Error ? item.reason.message : 'Unexpected dispatch error',
    };
  });

  const anyDelivered = results.some((r) => r.delivered);
  return withCors(
    Response.json({ ok: anyDelivered, results }, { status: anyDelivered ? 202 : 502 }),
    origin,
    env,
  );
}
