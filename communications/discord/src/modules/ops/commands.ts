export interface SlashCommandDefinition {
  name: string;
  description: string;
  type: 1;
  dm_permission: false;
  options?: Array<{
    name: string;
    description: string;
    type: 3;
    required: boolean;
    choices?: Array<{ name: string; value: string }>;
  }>;
}

export const ORG_OPS_SLASH_COMMANDS: readonly SlashCommandDefinition[] = [
  {
    name: 'status',
    description: 'Inspect live health of tupynambalucas.dev Edge Workers and Discord runtime.',
    type: 1,
    dm_permission: false,
  },
  {
    name: 'drift',
    description:
      'Check zero-leakage drift status for all organization apps in the Identity Portal.',
    type: 1,
    dm_permission: false,
  },
  {
    name: 'pr',
    description:
      'Get direct PR queue and Guardian quality gate links for an organization repository.',
    type: 1,
    dm_permission: false,
    options: [
      {
        name: 'repo',
        description: 'Target tupynambalucas-dev repository',
        type: 3,
        required: true,
        choices: [
          { name: 'org', value: 'org' },
          { name: '.github', value: '.github' },
          { name: 'foundation', value: 'foundation' },
          { name: 'platform', value: 'platform' },
          { name: 'agent-mesh', value: 'agent-mesh' },
          { name: 'docs', value: 'docs' },
          { name: 'ecosystem', value: 'ecosystem' },
        ],
      },
    ],
  },
  {
    name: 'deploy',
    description: 'Display Edge Workers deployment endpoints and GitHub Actions workflow links.',
    type: 1,
    dm_permission: false,
  },
  {
    name: 'profile-quiz',
    description:
      'Take a quick 4-question interactive quiz to discover your ideal community profile roles.',
    type: 1,
    dm_permission: false,
  },
] as const;
