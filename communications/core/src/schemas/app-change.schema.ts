import { AppProviderSchema, type AppProvider } from '@tupynambalucas-dev/shared-core/schemas';
import { z } from 'zod';
import { IDENTITY_PORTAL_BASE_URL } from '../constants.js';
import { AlertSeveritySchema } from './alert.schema.js';

export { AppProviderSchema, type AppProvider };

export const AppChangeTriggerSchema = z.enum(['scheduled-drift', 'manifest-push', 'manual-audit']);
export type AppChangeTrigger = z.infer<typeof AppChangeTriggerSchema>;

/**
 * Zero-Leakage Pointer Alert Schema for GitHub Apps and Google Cloud OAuth Apps.
 * Strictly forbids transmitting raw diffs, permissions, scopes, or secret values.
 * Only pointer metadata and the Cloudflare Access-protected portal drift URL are allowed.
 */
export const AppDriftPointerAlertSchema = z
  .object({
    provider: AppProviderSchema,
    appSlug: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[a-z0-9][a-z0-9-]*$/, 'appSlug must be lowercase kebab-case'),
    appName: z.string().trim().min(1).max(120),
    driftCount: z.number().int().min(1).max(100),
    severity: AlertSeveritySchema.default('warning'),
    trigger: AppChangeTriggerSchema.default('scheduled-drift'),
    portalDriftUrl: z
      .url()
      .refine(
        (value) => value.startsWith(`${IDENTITY_PORTAL_BASE_URL}/apps/`),
        `portalDriftUrl must point to ${IDENTITY_PORTAL_BASE_URL}/apps/<slug>/drift`,
      )
      .optional(),
    checkedAt: z.string().datetime().optional(),
  })
  .strict();

export type AppDriftPointerAlertInput = z.infer<typeof AppDriftPointerAlertSchema>;

/**
 * Backward-compatible alias referenced in specification checklists.
 */
export const AppManualChangeAlertSchema = AppDriftPointerAlertSchema;
export type AppManualChangeAlertInput = AppDriftPointerAlertInput;

export function buildPortalDriftUrl(appSlug: string): string {
  return `${IDENTITY_PORTAL_BASE_URL}/apps/${encodeURIComponent(appSlug)}/drift`;
}
