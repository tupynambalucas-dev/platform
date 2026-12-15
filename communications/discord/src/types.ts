export interface DiscordMemberSnapshot {
  userId: string;
  username: string;
  globalName: string | null;
  bot: boolean;
  joinedAt: string | null;
}

export interface CommunityGatewaySyncSummary {
  ok: boolean;
  status: 'synced' | 'seeded' | 'not-installed' | 'unconfigured' | 'error';
  memberCount: number;
  joinedCount: number;
  departedCount: number;
  checkedAt: string;
  detail?: string;
}

export interface CommunityGatewayStatus {
  seeded: boolean;
  memberCount: number;
  lastSyncAt: string | null;
  lastSyncStatus: string | null;
}

export interface CommunityGatewayStub {
  syncMembers(): Promise<CommunityGatewaySyncSummary>;
  getStatus(): Promise<CommunityGatewayStatus>;
}

export interface CommunityGatewayNamespace {
  getByName(name: string): CommunityGatewayStub;
}

export interface DiscordEnv {
  DISCORD_GUILD_ID?: string;
  ORG_OPS_APPLICATION_ID?: string;
  ORG_COMMUNITY_APPLICATION_ID?: string;
  MEMBER_ARRIVALS_CHANNEL_ID?: string;
  MEMBER_AUDIT_CHANNEL_ID?: string;
  RULES_CHANNEL_ID?: string;
  IDENTITY_PORTAL_URL?: string;
  NOTIFICATIONS_URL?: string;
  ORG_OPS_DISCORD_PUBLIC_KEY?: string;
  ORG_OPS_DISCORD_BOT_TOKEN?: string;
  ORG_COMMUNITY_DISCORD_BOT_TOKEN?: string;
  DISCORD_ADMIN_API_KEY?: string;
  COMMUNITY_GATEWAY?: CommunityGatewayNamespace;
}

export interface DiscordRuntimeOptions {
  fetcher?: typeof fetch;
  now?: () => Date;
}

export interface DiscordInteractionOption {
  name: string;
  type: number;
  value?: string | number | boolean;
}

export interface DiscordInteractionMember {
  roles?: string[];
  permissions?: string;
  user?: {
    id: string;
    username: string;
    global_name?: string | null;
  };
}

export interface DiscordInteractionPayload {
  id: string;
  type: number;
  guild_id?: string;
  channel_id?: string;
  member?: DiscordInteractionMember;
  user?: {
    id: string;
    username: string;
    global_name?: string | null;
  };
  data?: {
    id?: string;
    name?: string;
    custom_id?: string;
    component_type?: number;
    values?: string[];
    options?: DiscordInteractionOption[];
  };
}
