# Communications Discord Runtime (`@tupynambalucas-dev/communications-discord`)

Cloudflare Workers Edge runtime (`tupynambalucas-communications-discord`, custom domain `https://discord.tupynambalucas.dev`) operating the modular Tier 2 and Tier 3 Discord applications for `tupynambalucas.dev`.

---

## 1. Architecture

- **`src/acl/discord/`**: Anti-Corruption Layer for native Web Crypto API Ed25519 signature verification (`X-Signature-Ed25519` + `X-Signature-Timestamp`) and Discord REST API v10 with HTTP 429 rate-limit handling.
- **`src/modules/ops/`**: Tier 3 (`tupynambalucas-org-ops`) stateless HTTP Interactions handler (`POST /api/interactions/org-ops`) with internal guild + role RBAC guardrails serving `/status`, `/drift`, `/pr`, and `/deploy`.
- **`src/modules/community/`**: Tier 2 (`tupynambalucas-org-community`) SQLite-backed Durable Object (`CommunityGatewayDO`) coordinating member join welcomes in `#member-arrivals` and departure audit logs in `#member-audit`, backed by 5-minute Cron snapshot reconciliation so zero events are missed across hibernation cycles.

---

## 2. Endpoints

| Method | Path                        | Authentication                                  | Purpose                                                            |
| :----- | :-------------------------- | :---------------------------------------------- | :----------------------------------------------------------------- |
| `GET`  | `/api/health`               | Public (safe booleans only)                     | Runtime health, bot binding flags, and Durable Object sync status. |
| `POST` | `/api/interactions/org-ops` | Discord Ed25519 Signature                       | Serverless Discord HTTP Interactions (`PING` + Slash Commands).    |
| `POST` | `/api/admin/sync-members`   | `Authorization: Bearer <DISCORD_ADMIN_API_KEY>` | Triggers on-demand Tier 2 member snapshot reconciliation.          |

---

## 3. Scripts

```bash
pnpm --filter @tupynambalucas-dev/communications-discord typecheck
pnpm --filter @tupynambalucas-dev/communications-discord lint
pnpm --filter @tupynambalucas-dev/communications-discord test
pnpm --filter @tupynambalucas-dev/communications-discord register-commands
pnpm --filter @tupynambalucas-dev/communications-discord deploy
```

---

## 4. Required Worker Secrets (Infisical `/communications/discord`)

- `ORG_OPS_DISCORD_PUBLIC_KEY`
- `ORG_OPS_DISCORD_BOT_TOKEN`
- `ORG_COMMUNITY_DISCORD_BOT_TOKEN`
- `DISCORD_ADMIN_API_KEY`

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Communications Subsystem](../README.md): Parent subsystem documentation.
