<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Edge Communications Agent Context Router

Layer-2 context router for `platform/communications`, grouping independent Layer-3 edge communication Bounded Contexts on Cloudflare Workers (`core`, `notifications`, `discord`, `meta`).

## Verification Commands (Commands-First)

```bash
pnpm communications:build
pnpm communications:typecheck
pnpm communications:lint
pnpm communications:test
```

## Architectural Boundaries & Ubiquitous Language

- **Platform-Aligned Bounded Contexts**: `core/` (Shared Kernel with `./mailing`, `./notifications`, `./discord`, `./meta` subpath exports), `notifications/` (stateless Email + Incoming Webhooks Hub), `discord/` (multi-bot Ed25519 HTTP Interactions and `CommunityGatewayDO`), and `meta/` (Meta Graph API v21+ outbound WhatsApp HSM templates and Instagram publishing).
- **Zero God-Context Policy**: Each Layer-3 package owns its own `package.json`, TypeScript config, tests, and Cloudflare deployment lifecycle. Machine/bot identities remain declaratively governed in `foundation/identity/apps/{github,gcloud,discord,meta}/`.
- **Conversational Messaging Boundary**: Bidirectional WhatsApp and Instagram DM customer support runs as Tenant Zero inside `ecosystem/commercial/omnichannel`, which emits `HUMAN_HANDOFF` alerts into `communications/notifications` rather than duplicating chat state here.

## Bounded Context Navigation

| Layer | Structural Unit     | Context Router                                         | Documentation                                          | Responsibility                                                                 |
| :---: | :------------------ | :----------------------------------------------------- | :----------------------------------------------------- | :----------------------------------------------------------------------------- |
| **2** | **Communications**  | [`AGENTS.md`](./AGENTS.md)                             | [`README.md`](./README.md)                             | Edge communications subsystem routing and corporate email topology.            |
| **3** | **Core Kernel**     | [`core/AGENTS.md`](./core/AGENTS.md)                   | [`core/README.md`](./core/README.md)                   | Pure Zod v4 schemas, `CORPORATE_EMAILS`, and Discord embed sanitizers.         |
| **3** | **Notifications**   | [`notifications/AGENTS.md`](./notifications/AGENTS.md) | [`notifications/README.md`](./notifications/README.md) | Stateless Worker for Cloudflare Email Service and scoped Discord Webhooks.     |
| **3** | **Discord Runtime** | [`discord/AGENTS.md`](./discord/AGENTS.md)             | [`discord/README.md`](./discord/README.md)             | Tier 2/3 Discord Ed25519 HTTP Interactions and `CommunityGatewayDO` lifecycle. |
| **3** | **Meta Runtime**    | [`meta/AGENTS.md`](./meta/AGENTS.md)                   | [`meta/README.md`](./meta/README.md)                   | Meta Graph API v21+ WhatsApp HSM, Instagram publishing, and signed webhooks.   |

## Operational & Security Guardrails

- **Zero-Leakage App Drift Alerts**: Notifications triggered by `foundation/identity/portal` MUST ONLY transmit pointer metadata (app name, slug, drift count, severity, and authenticated portal URL `https://identity-portal.tupynambalucas.dev/apps/<slug>/drift`). Never emit raw diffs, permissions, scopes, or credentials.
- **Secret Hygiene**: Never inject Tier 1 `DISCORD_BOT_TOKEN` into edge Workers. All webhook URLs, API keys, and Turnstile secrets resolve exclusively via Cloudflare Worker Secrets and Infisical Cloud (`/communications/*`).

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Communications & Cloudflare**: `edge-notifications-operator`, `wrangler`, `workers-best-practices`, `durable-objects`.
- **Platform Integrations**: `discord-ops-operator`, `discord-community-operator`, `meta-app-architect`, `meta-instagram-operator`, `meta-whatsapp-operator`.
