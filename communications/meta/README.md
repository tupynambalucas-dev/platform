# Meta Edge Communications Runtime (`@tupynambalucas-dev/communications-meta`)

Cloudflare Edge Worker (`tupynambalucas-communications-meta`, custom domain `meta.tupynambalucas.dev`) unifying Meta Graph API v21+ outbound WhatsApp Business Cloud API HSM campaigns, Instagram Business editorial publishing, and `X-Hub-Signature-256` webhook verification for `tupynambalucas.dev`.

---

## 1. Overview

This Bounded Context mirrors the proven Meta Graph ACL patterns of `ecosystem/commercial/omnichannel` while strictly preserving the **Tenant Zero boundary**:

- **In Scope**: Outbound WhatsApp HSM template dispatch, Instagram Business editorial publishing (`IMAGE`, `REELS`, `CAROUSEL`), and signed Meta webhook verification/status intake.
- **Out of Scope**: 1:1 conversational support, FSM workflows, and DM inbox handling (owned exclusively by `ecosystem/commercial/omnichannel`).

---

## 2. Endpoints

| Method | Path                           | Auth                        | Purpose                                                                         |
| :----- | :----------------------------- | :-------------------------- | :------------------------------------------------------------------------------ |
| `GET`  | `/api/health`                  | Public                      | Binding readiness probe (`HealthCheckResponseSchema`)                           |
| `GET`  | `/api/webhooks/meta`           | `hub.verify_token`          | Meta webhook subscription handshake                                             |
| `POST` | `/api/webhooks/meta`           | `X-Hub-Signature-256`       | Signed webhook status intake (`whatsapp_business_account` / `instagram`)        |
| `POST` | `/api/whatsapp/templates/send` | `Bearer META_ADMIN_API_KEY` | Outbound WhatsApp HSM template dispatch (supports `dryRun: true`)               |
| `POST` | `/api/instagram/media/publish` | `Bearer META_ADMIN_API_KEY` | Instagram container creation and editorial publishing (supports `dryRun: true`) |

---

## 3. Commands

```bash
pnpm --filter @tupynambalucas-dev/communications-meta build
pnpm --filter @tupynambalucas-dev/communications-meta typecheck
pnpm --filter @tupynambalucas-dev/communications-meta lint
pnpm --filter @tupynambalucas-dev/communications-meta test
```

---

## 4. Secret Configuration

All runtime secrets are stored in Infisical (`Platform Infrastructure` `/communications/meta`) and synced as Cloudflare Worker Secrets. Copy [`.dev.vars.example`](./.dev.vars.example) to `.dev.vars` for local `wrangler dev` (never commit `.dev.vars`).

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context and guardrails.
- [CHANGELOG.md](./CHANGELOG.md): Modular package release history.
- [Communications Subsystem](../README.md): Parent subsystem documentation.
