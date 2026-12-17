<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the communications subsystem (Layer 2). If you have not read "../AGENTS.md" in this session, stop now and read it using your file-reading tools before proceeding.
  </system-instruction>
</context-hierarchy>

# Subsystem: communications (`tupynambalucas.dev`)

The `communications/` Layer-2 subsystem groups independent Layer-3 edge communication Bounded Contexts for `tupynambalucas.dev`, avoiding root monorepo sprawl while keeping every deployable Worker strictly decoupled.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./communications/*" test
pnpm --filter "./communications/*" typecheck
```

## Navigation

- [README.md](./README.md): Subsystem architecture, corporate email routing matrix, and channel boundaries.
- [core](./core/AGENTS.md): Shared Kernel (`@tupynambalucas-dev/communications-core`) containing pure Zod v4 schemas, `CORPORATE_EMAILS` constants, and Discord embed sanitizers (zero I/O).
- [notifications](./notifications/AGENTS.md): Stateless Cloudflare Worker (`@tupynambalucas-dev/communications-notifications` / `tupynambalucas-communications-notifications`) for Cloudflare Email Service (`send_email`) and channel-scoped Discord Webhooks (`#contact-inbox`, `#identity-alerts`, `#pull-requests`, `#security-gates`, `#deployments`, `#releases`, `#changelogs`).
- [discord](./discord/AGENTS.md): Cloudflare Worker + SQLite Durable Object (`@tupynambalucas-dev/communications-discord` / `tupynambalucas-communications-discord`) operating Tier 3 `org-ops` Ed25519 HTTP Interactions (`/status`, `/drift`, `/pr`, `/deploy`, `/profile-quiz`) and Tier 2 `org-community` member lifecycle reconciliation (`#member-arrivals` & `#member-audit`).
- [meta](./meta/AGENTS.md): Cloudflare Worker (`@tupynambalucas-dev/communications-meta` / `tupynambalucas-communications-meta`) unifying Meta Graph API v21+ outbound WhatsApp HSM templates, Instagram editorial publishing, and `X-Hub-Signature-256` webhooks.

## Architectural Boundaries

- **Platform-Aligned Bounded Contexts (4 Layer-3 Workspaces)**: `core/` (Shared Kernel with `./mailing`, `./notifications`, `./discord`, `./meta` subpath exports), `notifications/` (stateless Email + Incoming Webhooks Hub, zero `DISCORD_BOT_TOKEN`), `discord/` (`tupynambalucas-communications-discord` for multi-bot HTTP Interactions Ed25519, `/profile-quiz`, and community lifecycle), and `meta/` (`tupynambalucas-communications-meta` for Instagram editorial publishing and WhatsApp HSM outbound campaigns).
- **Zero God-Context Policy**: Each Layer-3 package under `communications/` owns its own `package.json`, TypeScript config, tests, and Cloudflare deployment lifecycle. Machine/bot identities remain declaratively governed in `foundation/identity/apps/{github,gcloud,discord,meta}/`.
- **Zero-Leakage App Drift Alerts**: Notifications triggered by `foundation/identity/portal` MUST ONLY transmit pointer metadata (app name, slug, drift count, severity, and authenticated portal URL `https://identity-portal.tupynambalucas.dev/apps/<slug>/drift`). Raw diffs, permissions, scopes, or internal credentials MUST NEVER be emitted to Discord or email.
- **Conversational Messaging Boundary**: Bidirectional WhatsApp and Instagram DM customer support runs as Tenant Zero inside `ecosystem/commercial/omnichannel`, which emits `HUMAN_HANDOFF` alerts into `communications/notifications` rather than duplicating chat state here.
- **Zero-Emoji & Secret Hygiene**: Never emit Unicode emojis in code, docs, or Discord embeds. All webhook URLs, API keys, and Turnstile secrets resolve exclusively via Cloudflare Worker Secrets and Infisical Cloud (`/communications/notifications`).
