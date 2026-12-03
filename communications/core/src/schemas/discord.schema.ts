import { z } from 'zod';
import { DISCORD_LIMITS } from '../constants.js';

export const DiscordEmbedFieldSchema = z.object({
  name: z.string().trim().min(1).max(DISCORD_LIMITS.maxFieldNameLength),
  value: z.string().trim().min(1).max(DISCORD_LIMITS.maxFieldValueLength),
  inline: z.boolean().optional(),
});

export type DiscordEmbedField = z.infer<typeof DiscordEmbedFieldSchema>;

export const DiscordEmbedSchema = z.object({
  title: z.string().trim().min(1).max(DISCORD_LIMITS.maxTitleLength).optional(),
  description: z.string().trim().min(1).max(DISCORD_LIMITS.maxDescriptionLength).optional(),
  url: z.url().optional(),
  color: z.number().int().min(0).max(0xffffff).optional(),
  timestamp: z.string().datetime().optional(),
  footer: z
    .object({
      text: z.string().trim().min(1).max(DISCORD_LIMITS.maxFooterTextLength),
    })
    .optional(),
  author: z
    .object({
      name: z.string().trim().min(1).max(DISCORD_LIMITS.maxAuthorNameLength),
      url: z.url().optional(),
    })
    .optional(),
  fields: z.array(DiscordEmbedFieldSchema).max(DISCORD_LIMITS.maxFieldsPerEmbed).optional(),
});

export type DiscordEmbed = z.infer<typeof DiscordEmbedSchema>;

export const DiscordAllowedMentionsSchema = z.object({
  parse: z.array(z.enum(['roles', 'users', 'everyone'])).default([]),
  roles: z.array(z.string()).optional(),
  users: z.array(z.string()).optional(),
});

export const DiscordNotificationSchema = z
  .object({
    username: z.string().trim().min(1).max(80).optional(),
    content: z.string().trim().min(1).max(DISCORD_LIMITS.maxContentLength).optional(),
    embeds: z.array(DiscordEmbedSchema).max(DISCORD_LIMITS.maxEmbedsPerMessage).optional(),
    allowed_mentions: DiscordAllowedMentionsSchema.optional(),
  })
  .refine(
    (data) =>
      (data.content !== undefined && data.content.length > 0) ||
      (data.embeds !== undefined && data.embeds.length > 0),
    {
      message: 'Discord webhook payload must include content or at least one embed',
    },
  );

export type DiscordNotificationPayload = z.infer<typeof DiscordNotificationSchema>;

export interface RawDiscordEmbedField {
  name?: string | null;
  value?: string | null;
  inline?: boolean;
}

export interface RawDiscordEmbed {
  title?: string | null;
  description?: string | null;
  url?: string;
  color?: number;
  timestamp?: string;
  footer?: { text?: string | null };
  author?: { name?: string | null; url?: string };
  fields?: RawDiscordEmbedField[];
}

export interface RawDiscordPayload {
  username?: string;
  content?: string | null;
  embeds?: RawDiscordEmbed[];
  allowed_mentions?: {
    parse: Array<'roles' | 'users' | 'everyone'>;
    roles?: string[];
    users?: string[];
  };
}

function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }
  if (maxLength <= 3) {
    return value.slice(0, maxLength);
  }
  return `${value.slice(0, maxLength - 3)}...`;
}

function normalizeNonEmpty(value: string | null | undefined, fallback: string): string {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Sanitizes a raw Discord embed to strictly obey Discord Webhook API invariants:
 * - No empty field.name or field.value (prevents HTTP 400 Invalid Form Body)
 * - Truncates title (256), description (4096), field.name (256), field.value (1024), footer (2048), author (256)
 * - Enforces total embed character budget <= 6000
 */
export function sanitizeDiscordEmbed(raw: RawDiscordEmbed): DiscordEmbed {
  let remainingBudget: number = DISCORD_LIMITS.maxTotalEmbedChars;

  const takeBudget = (text: string, fieldMax: number): string => {
    const capped = truncateText(text, Math.min(fieldMax, remainingBudget));
    remainingBudget = Math.max(0, remainingBudget - capped.length);
    return capped;
  };

  const result: DiscordEmbed = {};

  const title = raw.title?.trim() ?? '';
  if (title.length > 0 && remainingBudget > 0) {
    result.title = takeBudget(title, DISCORD_LIMITS.maxTitleLength);
  }

  const authorName = raw.author?.name?.trim() ?? '';
  if (authorName.length > 0 && remainingBudget > 0) {
    const authorUrl = raw.author?.url;
    result.author = {
      name: takeBudget(authorName, DISCORD_LIMITS.maxAuthorNameLength),
      ...(authorUrl !== undefined && authorUrl.length > 0 ? { url: authorUrl } : {}),
    };
  }

  const footerText = raw.footer?.text?.trim() ?? '';
  if (footerText.length > 0 && remainingBudget > 0) {
    result.footer = {
      text: takeBudget(footerText, DISCORD_LIMITS.maxFooterTextLength),
    };
  }

  const description = raw.description?.trim() ?? '';
  if (description.length > 0 && remainingBudget > 0) {
    result.description = takeBudget(description, DISCORD_LIMITS.maxDescriptionLength);
  }

  if (raw.fields && raw.fields.length > 0 && remainingBudget > 0) {
    const sanitizedFields: DiscordEmbedField[] = [];
    for (const rawField of raw.fields.slice(0, DISCORD_LIMITS.maxFieldsPerEmbed)) {
      if (remainingBudget < 2) {
        break;
      }
      const cleanName = normalizeNonEmpty(rawField.name, 'Field');
      const cleanValue = normalizeNonEmpty(rawField.value, '(none)');

      // Reserve at least 1 char for value
      const maxName = Math.min(DISCORD_LIMITS.maxFieldNameLength, remainingBudget - 1);
      const finalName = truncateText(cleanName, maxName);
      remainingBudget = Math.max(0, remainingBudget - finalName.length);

      if (remainingBudget < 1) {
        break;
      }

      const finalValue = takeBudget(cleanValue, DISCORD_LIMITS.maxFieldValueLength);
      sanitizedFields.push({
        name: finalName,
        value: finalValue,
        ...(rawField.inline !== undefined ? { inline: rawField.inline } : {}),
      });
    }
    if (sanitizedFields.length > 0) {
      result.fields = sanitizedFields;
    }
  }

  if (raw.url !== undefined && raw.url.length > 0) {
    result.url = raw.url;
  }
  if (raw.color !== undefined) {
    result.color = raw.color;
  }
  if (raw.timestamp !== undefined && raw.timestamp.length > 0) {
    result.timestamp = raw.timestamp;
  }

  return result;
}

/**
 * Sanitizes an entire Discord Webhook payload and enforces allowed_mentions: { parse: [] } by default.
 */
export function sanitizeDiscordPayload(raw: RawDiscordPayload): DiscordNotificationPayload {
  const trimmedContent = raw.content?.trim() ?? '';
  const content =
    trimmedContent.length > 0
      ? truncateText(trimmedContent, DISCORD_LIMITS.maxContentLength)
      : undefined;

  const embeds = raw.embeds
    ? raw.embeds
        .slice(0, DISCORD_LIMITS.maxEmbedsPerMessage)
        .map((embed) => sanitizeDiscordEmbed(embed))
        .filter(
          (embed) =>
            (embed.title !== undefined && embed.title.length > 0) ||
            (embed.description !== undefined && embed.description.length > 0) ||
            (embed.fields !== undefined && embed.fields.length > 0),
        )
    : undefined;

  const trimmedUsername = raw.username?.trim() ?? '';
  return {
    ...(trimmedUsername.length > 0 ? { username: truncateText(trimmedUsername, 80) } : {}),
    ...(content !== undefined ? { content } : {}),
    ...(embeds && embeds.length > 0 ? { embeds } : {}),
    allowed_mentions: raw.allowed_mentions ?? { parse: [] },
  };
}
