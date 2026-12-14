import {
  ALERT_SEVERITY_COLORS,
  type RawDiscordPayload,
} from '@tupynambalucas-dev/communications-core';
import type { DiscordMemberSnapshot } from '../../types.js';

export interface MemberDiffResult {
  joined: DiscordMemberSnapshot[];
  departed: DiscordMemberSnapshot[];
}

/**
 * Pure diff between previously known guild members and the current guild snapshot.
 * Excludes bot accounts from welcome/departure lifecycle notifications.
 */
export function diffMemberSnapshots(
  previous: readonly DiscordMemberSnapshot[],
  current: readonly DiscordMemberSnapshot[],
): MemberDiffResult {
  const prevHumans = new Map<string, DiscordMemberSnapshot>();
  for (const member of previous) {
    if (!member.bot) prevHumans.set(member.userId, member);
  }

  const currHumans = new Map<string, DiscordMemberSnapshot>();
  for (const member of current) {
    if (!member.bot) currHumans.set(member.userId, member);
  }

  const joined: DiscordMemberSnapshot[] = [];
  for (const [id, member] of currHumans) {
    if (!prevHumans.has(id)) {
      joined.push(member);
    }
  }

  const departed: DiscordMemberSnapshot[] = [];
  for (const [id, member] of prevHumans) {
    if (!currHumans.has(id)) {
      departed.push(member);
    }
  }

  return { joined, departed };
}

export function buildMemberWelcomePayload(
  member: DiscordMemberSnapshot,
  rulesChannelId: string,
  timestampIso: string,
): RawDiscordPayload {
  const displayName = member.globalName || member.username;
  return {
    content: `Welcome to **tupynambalucas.dev**, <@${member.userId}>.`,
    embeds: [
      {
        title: `New Member Arrived — ${displayName}`,
        description: [
          `Glad to have you in the official **tupynambalucas.dev** engineering and community server.`,
          '',
          `- Review the server Code of Conduct in <#${rulesChannelId}>`,
          `- Explore documentation at [docs.tupynambalucas.dev](https://docs.tupynambalucas.dev)`,
          `- Follow open-source work at [github.com/tupynambalucas-dev](https://github.com/tupynambalucas-dev)`,
        ].join('\n'),
        color: ALERT_SEVERITY_COLORS.success,
        fields: [
          { name: 'Member', value: `${displayName} (@${member.username})`, inline: true },
          { name: 'User ID', value: member.userId, inline: true },
        ],
        footer: { text: 'tupynambalucas-org-community | Member Lifecycle' },
        timestamp: timestampIso,
      },
    ],
  };
}

export function buildMemberAuditPayload(
  eventType: 'join' | 'leave',
  member: DiscordMemberSnapshot,
  timestampIso: string,
): RawDiscordPayload {
  const displayName = member.globalName || member.username;
  const isJoin = eventType === 'join';

  return {
    embeds: [
      {
        title: isJoin ? `Member Joined — ${displayName}` : `Member Departed — ${displayName}`,
        description: isJoin
          ? `<@${member.userId}> (\`${member.username}\`) joined **tupynambalucas.dev**.`
          : `**${displayName}** (\`${member.username}\`) left **tupynambalucas.dev**.`,
        color: isJoin ? ALERT_SEVERITY_COLORS.info : ALERT_SEVERITY_COLORS.warning,
        fields: [
          {
            name: 'Event',
            value: isJoin ? 'GUILD_MEMBER_ADD' : 'GUILD_MEMBER_REMOVE',
            inline: true,
          },
          { name: 'User ID', value: member.userId, inline: true },
          { name: 'Username', value: member.username, inline: true },
          ...(member.joinedAt ? [{ name: 'Joined At', value: member.joinedAt, inline: true }] : []),
        ],
        footer: { text: 'tupynambalucas-org-community | Private Member Audit' },
        timestamp: timestampIso,
      },
    ],
  };
}
