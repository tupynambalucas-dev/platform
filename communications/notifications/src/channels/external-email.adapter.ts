import {
  TransactionalEmailSchema,
  type EmailAddress,
  type TransactionalEmailInput,
} from '@tupynambalucas-dev/communications-core';
import type { ChannelDispatchResult, NotificationsEnv, RuntimeOptions } from '../types.js';

const RESEND_API_URL = 'https://api.resend.com/emails';

function formatEmailAddress(addr: EmailAddress): string {
  if (typeof addr === 'string') {
    return addr;
  }
  return `${addr.name} <${addr.email}>`;
}

/**
 * Optional external email adapter (Resend Free tier, 3,000/month without watermark)
 * for arbitrary third-party recipients not verified in Cloudflare Email Routing.
 */
export async function sendViaExternalEmail(
  env: NotificationsEnv,
  input: TransactionalEmailInput,
  options: RuntimeOptions = {},
): Promise<ChannelDispatchResult> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      channel: 'external-email',
      delivered: false,
      skipped: true,
      error: 'Optional RESEND_API_KEY is not configured.',
    };
  }

  const parsed = TransactionalEmailSchema.safeParse(input);
  if (!parsed.success) {
    return {
      channel: 'external-email',
      delivered: false,
      error: parsed.error.issues.map((issue) => issue.message).join('; '),
    };
  }

  const email = parsed.data;
  const fetcher = options.fetcher ?? fetch;

  try {
    const response = await fetcher(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: formatEmailAddress(email.from),
        to: Array.isArray(email.to) ? email.to : [email.to],
        ...(email.replyTo ? { reply_to: formatEmailAddress(email.replyTo) } : {}),
        subject: email.subject,
        ...(email.html ? { html: email.html } : {}),
        ...(email.text ? { text: email.text } : {}),
        ...(email.headers ? { headers: email.headers } : {}),
      }),
    });

    if (!response.ok) {
      return {
        channel: 'external-email',
        delivered: false,
        statusCode: response.status,
        error: `External email provider returned HTTP ${response.status}`,
      };
    }

    const body = (await response.json().catch(() => ({}))) as { id?: string };
    return {
      channel: 'external-email',
      delivered: true,
      statusCode: response.status,
      messageId: body.id,
    };
  } catch (err) {
    return {
      channel: 'external-email',
      delivered: false,
      error: err instanceof Error ? err.message : 'External email network error',
    };
  }
}
