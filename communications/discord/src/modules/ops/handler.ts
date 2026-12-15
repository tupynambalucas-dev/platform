import { ALERT_SEVERITY_COLORS } from '@tupynambalucas-dev/communications-core';
import { z } from 'zod';
import { verifyDiscordEd25519Signature } from '../../acl/discord/ed25519.js';
import type { DiscordEnv, DiscordInteractionPayload, DiscordRuntimeOptions } from '../../types.js';
import { handleProfileQuizCommand, handleProfileQuizComponent } from '../community/profile-quiz.js';
import { authorizeOpsInteraction } from './rbac.js';

const INTERACTION_TYPE_PING = 1;
const INTERACTION_TYPE_APPLICATION_COMMAND = 2;
const INTERACTION_TYPE_MESSAGE_COMPONENT = 3;

const RESPONSE_TYPE_PONG = 1;
const RESPONSE_TYPE_CHANNEL_MESSAGE = 4;
const EPHEMERAL_FLAG = 64;

const NotificationsHealthSchema = z.object({
  status: z.string().optional(),
  service: z.string().optional(),
  bindings: z.record(z.string(), z.boolean()).optional(),
});

const PortalAppStatusItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  state: z.string(),
  provisioned: z.boolean(),
  driftCount: z.number(),
});

const PortalStatusSchema = z.object({
  apps: z.array(PortalAppStatusItemSchema).optional(),
});

function ephemeralEmbedResponse(
  title: string,
  description: string,
  color: number,
  fields: Array<{ name: string; value: string; inline?: boolean }> = [],
): Response {
  return Response.json({
    type: RESPONSE_TYPE_CHANNEL_MESSAGE,
    data: {
      flags: EPHEMERAL_FLAG,
      embeds: [
        {
          title,
          description,
          color,
          fields,
          footer: { text: 'tupynambalucas-org-ops | Serverless Edge Interactions' },
          timestamp: new Date().toISOString(),
        },
      ],
    },
  });
}

async function handleStatusCommand(
  env: DiscordEnv,
  options: DiscordRuntimeOptions,
): Promise<Response> {
  const fetcher = options.fetcher ?? fetch;
  const notificationsUrl = (env.NOTIFICATIONS_URL || 'https://notify.tupynambalucas.dev').replace(
    /\/+$/,
    '',
  );
  const portalUrl = (
    env.IDENTITY_PORTAL_URL || 'https://identity-portal.tupynambalucas.dev'
  ).replace(/\/+$/, '');

  const [notifyResult, portalResult] = await Promise.allSettled([
    fetcher(`${notificationsUrl}/api/health`).then(async (r) => {
      if (!r.ok) return null;
      const parsed = NotificationsHealthSchema.safeParse(await r.json());
      return parsed.success ? parsed.data : null;
    }),
    fetcher(`${portalUrl}/api/apps/status`).then(async (r) => {
      if (!r.ok) return null;
      const parsed = PortalStatusSchema.safeParse(await r.json());
      return parsed.success ? parsed.data : null;
    }),
  ]);

  const notifyData = notifyResult.status === 'fulfilled' ? notifyResult.value : null;
  const portalData = portalResult.status === 'fulfilled' ? portalResult.value : null;

  const bindingValues = Object.values(notifyData?.bindings ?? {});
  const activeBindings = bindingValues.filter(Boolean).length;
  const notifyStatusText = notifyData
    ? `ONLINE (${activeBindings}/${bindingValues.length} bindings ready)`
    : 'UNREACHABLE';

  const apps = portalData?.apps ?? [];
  const provisionedCount = apps.filter((a) => a.provisioned).length;
  const driftedCount = apps.filter((a) => a.state === 'drifted').length;
  const portalStatusText = portalData
    ? `ONLINE (${provisionedCount}/${apps.length} apps provisioned, ${driftedCount} drifted)`
    : 'UNREACHABLE';

  const allHealthy = Boolean(notifyData && portalData);

  return ephemeralEmbedResponse(
    'Edge Platform Health Summary',
    'Live status snapshot across tupynambalucas.dev Cloudflare Workers.',
    allHealthy ? ALERT_SEVERITY_COLORS.success : ALERT_SEVERITY_COLORS.warning,
    [
      {
        name: 'Notifications Edge',
        value: `${notifyStatusText}\n${notificationsUrl}/api/health`,
        inline: false,
      },
      { name: 'Identity Portal', value: `${portalStatusText}\n${portalUrl}`, inline: false },
      {
        name: 'Discord Runtime',
        value: 'ONLINE (Ed25519 HTTP Interactions + Community Gateway DO)',
        inline: false,
      },
    ],
  );
}

async function handleDriftCommand(
  env: DiscordEnv,
  options: DiscordRuntimeOptions,
): Promise<Response> {
  const fetcher = options.fetcher ?? fetch;
  const portalUrl = (
    env.IDENTITY_PORTAL_URL || 'https://identity-portal.tupynambalucas.dev'
  ).replace(/\/+$/, '');

  try {
    const res = await fetcher(`${portalUrl}/api/apps/status`);
    if (!res.ok) {
      return ephemeralEmbedResponse(
        'Identity Drift Audit Unavailable',
        `Identity Portal returned HTTP ${res.status}. Inspect directly at ${portalUrl}.`,
        ALERT_SEVERITY_COLORS.warning,
      );
    }

    const parsed = PortalStatusSchema.safeParse(await res.json());
    const apps = parsed.success ? (parsed.data.apps ?? []) : [];
    const lines = apps.map((app) => {
      const statusLabel =
        app.state === 'synced'
          ? 'SYNCED'
          : app.state === 'drifted'
            ? `DRIFTED (${app.driftCount})`
            : 'UNPROVISIONED';
      return `- **${app.name}** (\`${app.slug}\`): ${statusLabel} — [Inspect](${portalUrl}/apps/${encodeURIComponent(app.slug)}/drift)`;
    });

    const hasDrift = apps.some((a) => a.state === 'drifted');
    return ephemeralEmbedResponse(
      'Zero-Leakage App Drift Overview',
      lines.length > 0 ? lines.join('\n') : 'No apps registered in Identity Portal.',
      hasDrift ? ALERT_SEVERITY_COLORS.warning : ALERT_SEVERITY_COLORS.success,
    );
  } catch {
    return ephemeralEmbedResponse(
      'Identity Drift Audit Error',
      `Failed to reach ${portalUrl}/api/apps/status.`,
      ALERT_SEVERITY_COLORS.critical,
    );
  }
}

function handlePrCommand(interaction: DiscordInteractionPayload): Response {
  const repoOption = interaction.data?.options?.find((o) => o.name === 'repo');
  const rawRepo = typeof repoOption?.value === 'string' ? repoOption.value.trim() : 'foundation';
  const safeRepo = /^[a-zA-Z0-9._-]+$/.test(rawRepo) ? rawRepo : 'foundation';
  const baseUrl = `https://github.com/tupynambalucas-dev/${encodeURIComponent(safeRepo)}`;

  return ephemeralEmbedResponse(
    `Pull Request Queue — tupynambalucas-dev/${safeRepo}`,
    `Automated 7-Gate Guardian evaluations stream directly into #pull-requests and #security-gates.`,
    ALERT_SEVERITY_COLORS.info,
    [
      { name: 'Open Pull Requests', value: `${baseUrl}/pulls`, inline: false },
      { name: 'GitHub Actions CI', value: `${baseUrl}/actions`, inline: false },
    ],
  );
}

function handleDeployCommand(env: DiscordEnv): Response {
  const portalUrl = env.IDENTITY_PORTAL_URL || 'https://identity-portal.tupynambalucas.dev';
  const notificationsUrl = env.NOTIFICATIONS_URL || 'https://notify.tupynambalucas.dev';

  return ephemeralEmbedResponse(
    'Production Edge Deployments',
    'Canonical Cloudflare Workers and CI/CD pipelines for tupynambalucas.dev.',
    ALERT_SEVERITY_COLORS.info,
    [
      {
        name: 'tupynambalucas-identity-portal',
        value: `[Portal](${portalUrl}) | [deploy-portal.yml](https://github.com/tupynambalucas-dev/foundation/actions/workflows/deploy-portal.yml)`,
        inline: false,
      },
      {
        name: 'tupynambalucas-communications-notifications',
        value: `[Health](${notificationsUrl}/api/health) | [deploy-notifications.yml](https://github.com/tupynambalucas-dev/platform/actions/workflows/deploy-notifications.yml)`,
        inline: false,
      },
      {
        name: 'tupynambalucas-communications-discord',
        value: `[Health](https://discord.tupynambalucas.dev/api/health) | [deploy-discord.yml](https://github.com/tupynambalucas-dev/platform/actions/workflows/deploy-discord.yml)`,
        inline: false,
      },
    ],
  );
}

export async function handleOrgOpsInteraction(
  request: Request,
  env: DiscordEnv,
  options: DiscordRuntimeOptions = {},
): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }

  const signature = request.headers.get('X-Signature-Ed25519');
  const timestamp = request.headers.get('X-Signature-Timestamp');
  const rawBody = await request.text();

  const valid = await verifyDiscordEd25519Signature(
    rawBody,
    signature,
    timestamp,
    env.ORG_OPS_DISCORD_PUBLIC_KEY,
  );
  if (!valid) {
    return new Response('Invalid request signature.', { status: 401 });
  }

  let interaction: DiscordInteractionPayload;
  try {
    interaction = JSON.parse(rawBody) as DiscordInteractionPayload;
  } catch {
    return Response.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (interaction.type === INTERACTION_TYPE_PING) {
    return Response.json({ type: RESPONSE_TYPE_PONG });
  }

  if (interaction.type === INTERACTION_TYPE_MESSAGE_COMPONENT) {
    const customId = interaction.data?.custom_id ?? '';
    if (customId.startsWith('pq:')) {
      return handleProfileQuizComponent(customId);
    }
    return Response.json({ error: 'Unknown component interaction.' }, { status: 400 });
  }

  if (interaction.type === INTERACTION_TYPE_APPLICATION_COMMAND) {
    const commandName = interaction.data?.name;
    if (commandName === 'profile-quiz') {
      return handleProfileQuizCommand();
    }

    const auth = authorizeOpsInteraction(interaction, env);
    if (!auth.allowed) {
      return ephemeralEmbedResponse(
        'Access Restricted',
        auth.reason ?? 'Unauthorized interaction.',
        ALERT_SEVERITY_COLORS.critical,
      );
    }

    switch (commandName) {
      case 'status':
        return handleStatusCommand(env, options);
      case 'drift':
        return handleDriftCommand(env, options);
      case 'pr':
        return handlePrCommand(interaction);
      case 'deploy':
        return handleDeployCommand(env);
      default:
        return ephemeralEmbedResponse(
          'Unknown Command',
          `Command \`/${String(commandName ?? '')}\` is not recognized by tupynambalucas-org-ops.`,
          ALERT_SEVERITY_COLORS.warning,
        );
    }
  }

  return Response.json({ error: 'Unsupported interaction type.' }, { status: 400 });
}
