import { z } from 'zod';

export const AppProviderSchema = z.enum(['github', 'gcloud', 'discord', 'meta']);
export type AppProvider = z.infer<typeof AppProviderSchema>;

export const AppChangeTriggerSchema = z.enum(['scheduled-drift', 'manifest-push', 'manual-audit']);
export type AppChangeTrigger = z.infer<typeof AppChangeTriggerSchema>;

export const SharedAlertSeveritySchema = z.enum(['info', 'warning', 'critical', 'success']);
export type SharedAlertSeverity = z.infer<typeof SharedAlertSeveritySchema>;

/**
 * Canonical cross-repo Zero-Leakage App Drift Pointer Schema shared across
 * platform, foundation, and agent-mesh. Never carries raw diffs or secrets.
 */
export const CanonicalAppDriftPointerSchema = z
  .object({
    provider: AppProviderSchema,
    appSlug: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[a-z0-9][a-z0-9-]*$/, 'appSlug must be lowercase kebab-case'),
    appName: z.string().trim().min(1).max(120),
    driftCount: z.number().int().min(1).max(500),
    severity: SharedAlertSeveritySchema.default('warning'),
    trigger: AppChangeTriggerSchema.default('scheduled-drift'),
    portalDriftUrl: z.url().optional(),
    checkedAt: z.string().datetime().optional(),
    commitSha: z
      .string()
      .regex(/^[a-f0-9]{7,40}$/i)
      .optional(),
  })
  .strict();

export type CanonicalAppDriftPointer = z.infer<typeof CanonicalAppDriftPointerSchema>;

export const HealthCheckResponseSchema = z
  .object({
    status: z.enum(['ok', 'degraded']),
    service: z.string().min(1),
    timestamp: z.string().datetime(),
    bindings: z.record(z.string(), z.boolean()),
  })
  .strict();

export type HealthCheckResponse = z.infer<typeof HealthCheckResponseSchema>;

export const ApiErrorResponseSchema = z
  .object({
    error: z.string().min(1),
    code: z.string().min(1).optional(),
    details: z.unknown().optional(),
  })
  .strict();

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;
