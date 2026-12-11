import { z } from 'zod';

export const AlertChannelSchema = z.enum([
  'contact',
  'identity',
  'prs',
  'security',
  'deploys',
  'releases',
  'changelogs',
]);
export type AlertChannel = z.infer<typeof AlertChannelSchema>;

export const AlertSeveritySchema = z.enum(['info', 'warning', 'critical', 'success']);
export type AlertSeverity = z.infer<typeof AlertSeveritySchema>;

export const PlatformAlertSchema = z.object({
  channel: AlertChannelSchema,
  severity: AlertSeveritySchema.default('info'),
  title: z.string().trim().min(1).max(200),
  summary: z.string().trim().min(1).max(2000),
  source: z.string().trim().min(1).max(120).optional(),
  details: z.record(z.string().min(1).max(100), z.string().max(1000)).optional(),
  actionUrl: z.url().optional(),
  sendEmail: z.boolean().default(false),
  sendDiscord: z.boolean().default(true),
  emailTo: z.string().trim().toLowerCase().pipe(z.email()).optional(),
});

export type PlatformAlertInput = z.infer<typeof PlatformAlertSchema>;
