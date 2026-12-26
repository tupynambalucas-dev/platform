<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Communications Discord Agent Context Router (`@tupynambalucas-dev/communications-discord`)

Layer-3 context router for the Cloudflare Workers + SQLite Durable Object runtime (`tupynambalucas-communications-discord`, custom domain `discord.tupynambalucas.dev`) hosting the modular Tier 2 and Tier 3 Discord applications declared in `foundation/identity/apps/discord/`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-discord test
pnpm --filter @tupynambalucas-dev/communications-discord typecheck
pnpm --filter @tupynambalucas-dev/communications-discord lint
```

## Architectural Boundaries & Ubiquitous Language

- **Tier 3 (`tupynambalucas-org-ops`)**: Stateless Ed25519 HTTP Interactions at `POST /api/interactions/org-ops` serving RBAC-guarded internal Slash Commands (`/status`, `/drift`, `/pr`, `/deploy`, `/profile-quiz`).
- **Tier 2 (`tupynambalucas-org-community`)**: SQLite-backed Durable Object (`CommunityGatewayDO`) maintaining member lifecycle state (`GUILD_MEMBER_ADD` welcomes in `#member-arrivals` and `GUILD_MEMBER_REMOVE` audit logs in `#member-audit`) with 5-minute Cron snapshot reconciliation.
- **Notifications Isolation**: Unidirectional alerts and Cloudflare Email Service remain strictly inside `platform/communications/notifications/`.

## Navigation Table

| Layer | Structural Unit         | Context Router                 | Documentation                  | Responsibility                                             |
| :---: | :---------------------- | :----------------------------- | :----------------------------- | :--------------------------------------------------------- |
| **2** | **Communications Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent edge communications subsystem router.               |
| **3** | **Discord Runtime**     | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Ed25519 HTTP Interactions and `CommunityGatewayDO` Worker. |

## Operational & Security Guardrails

- **Control Plane Isolation**: NEVER inject Tier 1 `tupynambalucas-org-comms` (`DISCORD_BOT_TOKEN` with `ADMINISTRATOR`) into this Worker. Only Tier 2 (`ORG_COMMUNITY_DISCORD_BOT_TOKEN`) and Tier 3 (`ORG_OPS_DISCORD_PUBLIC_KEY` / `ORG_OPS_DISCORD_BOT_TOKEN`) credentials belong here.
- **Signature Verification**: Always validate `X-Signature-Ed25519` and `X-Signature-Timestamp` via Web Crypto API before handling interaction payloads.
- **Secret Hygiene**: Never commit `.dev.vars` or plaintext tokens; resolve runtime secrets from Infisical (`/communications/discord`).

## Required Skills

- **Discord & Cloudflare**: `discord-ops-operator`, `discord-community-operator`, `wrangler`, `workers-best-practices`, `durable-objects`.
