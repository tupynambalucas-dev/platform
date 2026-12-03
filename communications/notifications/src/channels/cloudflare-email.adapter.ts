import {
  TransactionalEmailSchema,
  type TransactionalEmailInput,
} from '@tupynambalucas-dev/communications-core';
import type { ChannelDispatchResult, NotificationsEnv } from '../types.js';

/**
 * Primary $0/month email adapter using the native Cloudflare Email Service send_email binding.
 * Sends to verified account destinations without external API keys.
 */
export async function sendViaCloudflareEmail(
  env: NotificationsEnv,
  input: TransactionalEmailInput,
): Promise<ChannelDispatchResult> {
  if (!env.EMAIL) {
    return {
      channel: 'cloudflare-email',
      delivered: false,
      skipped: true,
      error: 'Cloudflare EMAIL send_email binding is not configured.',
    };
  }

  const parsed = TransactionalEmailSchema.safeParse(input);
  if (!parsed.success) {
    return {
      channel: 'cloudflare-email',
      delivered: false,
      error: parsed.error.issues.map((issue) => issue.message).join('; '),
    };
  }

  const email = parsed.data;
  try {
    const result = await env.EMAIL.send({
      from: email.from,
      to: email.to,
      ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      subject: email.subject,
      ...(email.html ? { html: email.html } : {}),
      ...(email.text ? { text: email.text } : {}),
      ...(email.headers ? { headers: email.headers } : {}),
    });

    return {
      channel: 'cloudflare-email',
      delivered: true,
      messageId: result?.messageId,
    };
  } catch (err) {
    return {
      channel: 'cloudflare-email',
      delivered: false,
      error: err instanceof Error ? err.message : 'Unknown Cloudflare Email Service error',
    };
  }
}
