import { z } from 'zod';

export { DISCORD_LIMITS } from '../constants.js';
export * from '../schemas/discord.schema.js';

export const CommunityProfileRoleSlugSchema = z.enum([
  'fullstack',
  'backend',
  'frontend',
  'devops_cloud',
  'ai_agents',
  'design',
  'qa_security',
  'student',
  'oss',
]);

export type CommunityProfileRoleSlug = z.infer<typeof CommunityProfileRoleSlugSchema>;

export interface CommunityProfileRoleSpec {
  readonly slug: CommunityProfileRoleSlug;
  readonly name: string;
  readonly colorHex: string;
  readonly colorInt: number;
  readonly description: string;
  readonly emojiName: string;
}

/**
 * Canonical zero-privilege self-assignable Discord community profile roles.
 * All roles carry permissions: "0" and sit strictly below Contractors / org-community.
 */
export const COMMUNITY_PROFILE_ROLES: readonly CommunityProfileRoleSpec[] = [
  {
    slug: 'fullstack',
    name: 'Dev Fullstack',
    colorHex: '#3B82F6',
    colorInt: 0x3b82f6,
    description: 'End-to-end engineering across frontend, backend, and APIs',
    emojiName: '\u{1F4BB}',
  },
  {
    slug: 'backend',
    name: 'Dev Backend',
    colorHex: '#10B981',
    colorInt: 0x10b981,
    description: 'APIs, databases, distributed systems, and messaging',
    emojiName: '\u{2699}\u{FE0F}',
  },
  {
    slug: 'frontend',
    name: 'Dev Frontend',
    colorHex: '#06B6D4',
    colorInt: 0x06b6d4,
    description: 'React, TypeScript, modern CSS, accessibility, and web performance',
    emojiName: '\u{1F3A8}',
  },
  {
    slug: 'devops_cloud',
    name: 'DevOps & Cloud',
    colorHex: '#F59E0B',
    colorInt: 0xf59e0b,
    description: 'Cloudflare, Kubernetes, containers, CI/CD, and observability',
    emojiName: '\u{2601}\u{FE0F}',
  },
  {
    slug: 'ai_agents',
    name: 'AI & Agents',
    colorHex: '#8B5CF6',
    colorInt: 0x8b5cf6,
    description: 'LLMs, MCP servers, agent skills, RAG, and autonomous workflows',
    emojiName: '\u{1F916}',
  },
  {
    slug: 'design',
    name: 'UI/UX Designer',
    colorHex: '#EC4899',
    colorInt: 0xec4899,
    description: 'Design systems, Figma/Penpot, prototyping, and product UX',
    emojiName: '\u{2728}',
  },
  {
    slug: 'qa_security',
    name: 'QA & Security',
    colorHex: '#EF4444',
    colorInt: 0xef4444,
    description: 'Automated testing, AppSec, DevSecOps, and compliance',
    emojiName: '\u{1F6E1}\u{FE0F}',
  },
  {
    slug: 'student',
    name: 'Estudante / Aprendiz',
    colorHex: '#14B8A6',
    colorInt: 0x14b8a6,
    description: 'Learning software engineering, university, or career transition',
    emojiName: '\u{1F4DA}',
  },
  {
    slug: 'oss',
    name: 'Open Source Contributor',
    colorHex: '#6366F1',
    colorInt: 0x6366f1,
    description: 'Contributing issues, PRs, documentation, and community packages',
    emojiName: '\u{1F310}',
  },
] as const;
