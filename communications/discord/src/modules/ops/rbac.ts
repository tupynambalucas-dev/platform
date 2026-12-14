import type { DiscordEnv, DiscordInteractionPayload } from '../../types.js';

const ADMINISTRATOR_BIT = 8n;

/**
 * Canonical internal engineering, operations, and leadership Discord Role IDs
 * on tupynambalucas.dev (excludes Contractors and @everyone).
 */
export const ALLOWED_OPS_ROLE_IDS: readonly string[] = [
  '1579559099358646352', // Owner
  '1580981180793364602', // Lead Architects
  '1580997812059906229', // Core Maintainers
  '1580981178549276913', // Security Managers
  '1580981174686322761', // Infra & DevOps
  '1580981171750436877', // Core Engineers
];

export interface OpsAuthorizationResult {
  allowed: boolean;
  reason?: string;
}

export function authorizeOpsInteraction(
  interaction: DiscordInteractionPayload,
  env: DiscordEnv,
): OpsAuthorizationResult {
  const expectedGuildId = env.DISCORD_GUILD_ID?.trim();
  if (expectedGuildId && interaction.guild_id !== expectedGuildId) {
    return {
      allowed: false,
      reason: 'Internal ops commands are restricted to the official tupynambalucas.dev server.',
    };
  }

  const member = interaction.member;
  if (!member) {
    return {
      allowed: false,
      reason: 'Direct message invocation is disabled for internal ops commands.',
    };
  }

  if (member.permissions) {
    try {
      if ((BigInt(member.permissions) & ADMINISTRATOR_BIT) === ADMINISTRATOR_BIT) {
        return { allowed: true };
      }
    } catch {
      // Ignore malformed permission bitfield and fall through to role check
    }
  }

  const callerRoles = new Set(member.roles ?? []);
  const hasAllowedRole = ALLOWED_OPS_ROLE_IDS.some((roleId) => callerRoles.has(roleId));
  if (!hasAllowedRole) {
    return {
      allowed: false,
      reason:
        'Access denied. This command requires an internal engineering, maintainer, security, or leadership role.',
    };
  }

  return { allowed: true };
}
