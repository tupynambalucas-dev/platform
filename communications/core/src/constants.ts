export const CORPORATE_DOMAIN = 'tupynambalucas.dev' as const;

export const IDENTITY_PORTAL_BASE_URL = 'https://identity-portal.tupynambalucas.dev' as const;

export const CORPORATE_EMAILS = {
  inbound: {
    contact: `contact@${CORPORATE_DOMAIN}`,
    contactLegacyAlias: `contato@${CORPORATE_DOMAIN}`,
    privacy: `privacy@${CORPORATE_DOMAIN}`,
    legal: `legal@${CORPORATE_DOMAIN}`,
    termsAlias: `terms@${CORPORATE_DOMAIN}`,
    security: `security@${CORPORATE_DOMAIN}`,
    support: `support@${CORPORATE_DOMAIN}`,
  },
  outbound: {
    noReply: `no-reply@${CORPORATE_DOMAIN}`,
    alerts: `alerts@${CORPORATE_DOMAIN}`,
  },
} as const;

export const DISCORD_LIMITS = {
  maxTitleLength: 256,
  maxDescriptionLength: 4096,
  maxFieldNameLength: 256,
  maxFieldValueLength: 1024,
  maxFooterTextLength: 2048,
  maxAuthorNameLength: 256,
  maxFieldsPerEmbed: 25,
  maxEmbedsPerMessage: 10,
  maxTotalEmbedChars: 6000,
  maxContentLength: 2000,
} as const;

export const ALERT_SEVERITY_COLORS = {
  info: 0x3b82f6,
  warning: 0xf59e0b,
  critical: 0xef4444,
  success: 0x10b981,
} as const;
