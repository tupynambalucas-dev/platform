import { z } from 'zod';

export const META_GRAPH_API_VERSION = 'v21.0' as const;
export const META_GRAPH_BASE_URL = `https://graph.facebook.com/${META_GRAPH_API_VERSION}` as const;

export const WHATSAPP_LIMITS = {
  MAX_TEMPLATE_NAME_LENGTH: 512,
  MAX_BODY_PARAMETERS: 20,
  E164_REGEX: /^\d{8,15}$/,
} as const;

export const INSTAGRAM_LIMITS = {
  MAX_CAPTION_LENGTH: 2200,
  MAX_CAROUSEL_ITEMS: 10,
  MIN_CAROUSEL_ITEMS: 2,
} as const;

/**
 * Meta Graph API error taxonomy aligned with ecosystem/commercial/omnichannel-core.
 * Rate-limit codes trigger retry/backoff; permanent policy codes halt dispatch immediately.
 */
export const META_ERROR_CODES = {
  WA_RATE_LIMIT_THROUGHPUT: 130429,
  WA_RATE_LIMIT_PAIR: 131056,
  WA_UNDELIVERABLE: 131026,
  WA_RE_ENGAGEMENT_WINDOW_CLOSED: 131047,
  IG_POLICY_WINDOW_CODE: 10,
  IG_POLICY_WINDOW_SUBCODE: 2534022,
} as const;

export const MetaWebhookVerifyQuerySchema = z
  .object({
    'hub.mode': z.literal('subscribe'),
    'hub.verify_token': z.string().min(1),
    'hub.challenge': z.string().min(1),
  })
  .strict();

export type MetaWebhookVerifyQuery = z.infer<typeof MetaWebhookVerifyQuerySchema>;

export const MetaWebhookObjectSchema = z.enum(['whatsapp_business_account', 'instagram']);
export type MetaWebhookObject = z.infer<typeof MetaWebhookObjectSchema>;

export const MetaWebhookEnvelopeSchema = z.object({
  object: MetaWebhookObjectSchema,
  entry: z.array(
    z.object({
      id: z.string().min(1),
      time: z.number().optional(),
      changes: z.array(z.record(z.string(), z.unknown())).optional(),
      messaging: z.array(z.record(z.string(), z.unknown())).optional(),
    }),
  ),
});

export type MetaWebhookEnvelope = z.infer<typeof MetaWebhookEnvelopeSchema>;

export const WhatsAppTemplateDispatchSchema = z
  .object({
    to: z.string().regex(WHATSAPP_LIMITS.E164_REGEX, 'Recipient must be digits-only E.164'),
    templateName: z.string().trim().min(1).max(WHATSAPP_LIMITS.MAX_TEMPLATE_NAME_LENGTH),
    languageCode: z.string().trim().min(2).max(12).default('pt_BR'),
    bodyParameters: z
      .array(z.string().min(1).max(1024))
      .max(WHATSAPP_LIMITS.MAX_BODY_PARAMETERS)
      .default([]),
    dryRun: z.boolean().default(false),
  })
  .strict();

export type WhatsAppTemplateDispatchInput = z.infer<typeof WhatsAppTemplateDispatchSchema>;

export const InstagramMediaTypeSchema = z.enum(['IMAGE', 'REELS', 'CAROUSEL']);
export type InstagramMediaType = z.infer<typeof InstagramMediaTypeSchema>;

export const InstagramEditorialPostSchema = z
  .object({
    mediaType: InstagramMediaTypeSchema.default('IMAGE'),
    imageUrl: z.url().optional(),
    videoUrl: z.url().optional(),
    childrenUrls: z
      .array(z.url())
      .min(INSTAGRAM_LIMITS.MIN_CAROUSEL_ITEMS)
      .max(INSTAGRAM_LIMITS.MAX_CAROUSEL_ITEMS)
      .optional(),
    caption: z.string().trim().max(INSTAGRAM_LIMITS.MAX_CAPTION_LENGTH),
    dryRun: z.boolean().default(false),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.mediaType === 'IMAGE' && (data.imageUrl === undefined || data.imageUrl.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['imageUrl'],
        message: 'imageUrl is required for IMAGE posts',
      });
    }
    if (data.mediaType === 'REELS' && (data.videoUrl === undefined || data.videoUrl.length === 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['videoUrl'],
        message: 'videoUrl is required for REELS posts',
      });
    }
    if (data.mediaType === 'CAROUSEL' && (!data.childrenUrls || data.childrenUrls.length < 2)) {
      ctx.addIssue({
        code: 'custom',
        path: ['childrenUrls'],
        message: 'childrenUrls (2-10 URLs) is required for CAROUSEL posts',
      });
    }
  });

export type InstagramEditorialPostInput = z.infer<typeof InstagramEditorialPostSchema>;
