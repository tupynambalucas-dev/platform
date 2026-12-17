<context-hierarchy>
  <parent src="../AGENTS.md" type="subsystem-rules" />
  <system-instruction>
    AGENT: You are operating inside the communications/discord bounded context (Layer 3). Read ../AGENTS.md if you have not already done so in this session.
  </system-instruction>
</context-hierarchy>

# Package: @tupynambalucas-dev/communications-discord

Cloudflare Workers + SQLite Durable Object runtime (`tupynambalucas-communications-discord`, custom domain `discord.tupynambalucas.dev`) hosting the modular Discord applications declared in `foundation/identity/apps/discord/`:

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-discord test
pnpm --filter @tupynambalucas-dev/communications-discord typecheck
```

- **Tier 3 (`tupynambalucas-org-ops`)**: Stateless Ed25519 HTTP Interactions at `POST /api/interactions/org-ops` serving RBAC-guarded internal Slash Commands (`/status`, `/drift`, `/pr`, `/deploy`).
- **Tier 2 (`tupynambalucas-org-community`)**: SQLite-backed Durable Object (`CommunityGatewayDO`) maintaining member lifecycle state (`GUILD_MEMBER_ADD` welcomes in `#member-arrivals` and `GUILD_MEMBER_REMOVE` audit logs in `#member-audit`) with 5-minute Cron snapshot reconciliation.

## Boundaries

- **Control Plane Isolation**: NEVER inject Tier 1 `tupynambalucas-org-comms` (`DISCORD_BOT_TOKEN` with `ADMINISTRATOR`) into this Worker. Only Tier 2 (`ORG_COMMUNITY_DISCORD_BOT_TOKEN`) and Tier 3 (`ORG_OPS_DISCORD_PUBLIC_KEY` / `ORG_OPS_DISCORD_BOT_TOKEN`) credentials belong here.
- **Notifications Isolation**: Unidirectional alerts and Cloudflare Email Service remain strictly inside `platform/communications/notifications/`.
- **Zero-Emoji & Secret Hygiene**: Never emit Unicode emojis in code, logs, or docs; never commit `.dev.vars` or plaintext tokens.
