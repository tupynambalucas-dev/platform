# Edge Communications Subsystem (`platform/communications`)

Layer-2 subsystem for `tupynambalucas.dev` organizing independent Layer-3 edge communication Bounded Contexts on Cloudflare Workers.

---

## 1. Packages

| Package                                       | Workspace Name                                     | Agent Context                                          | Responsibility                                                                                                                                                                                                                                                                                                                                                              |
| :-------------------------------------------- | :------------------------------------------------- | :----------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`core/`](./core/README.md)                   | `@tupynambalucas-dev/communications-core`          | [`core/AGENTS.md`](./core/AGENTS.md)                   | Pure TypeScript Shared Kernel with ISP subpath exports (`./mailing`, `./notifications`, `./discord`, `./meta`): Zod v4 contracts, `CORPORATE_EMAILS`, Discord sanitizers/profile roles, and Meta Graph API v21+ error/limit constants.                                                                                                                                      |
| [`notifications/`](./notifications/README.md) | `@tupynambalucas-dev/communications-notifications` | [`notifications/AGENTS.md`](./notifications/AGENTS.md) | Stateless Cloudflare Worker (`tupynambalucas-communications-notifications`) delivering contact form submissions, PR/CI alerts, and zero-leakage app drift pointers via Cloudflare Email Service (`send_email` binding) and scoped Discord Webhooks (`#contact-inbox`, `#identity-alerts`, `#pull-requests`, `#security-gates`, `#deployments`, `#releases`, `#changelogs`). |
| [`discord/`](./discord/README.md)             | `@tupynambalucas-dev/communications-discord`       | [`discord/AGENTS.md`](./discord/AGENTS.md)             | Dedicated Discord Platform Worker (`tupynambalucas-communications-discord`) for multi-bot HTTP Interactions (Ed25519), `/status`/`/drift`/`/pr`/`/deploy`/`/profile-quiz`, and `CommunityGatewayDO` member lifecycle reconciliation.                                                                                                                                        |
| [`meta/`](./meta/README.md)                   | `@tupynambalucas-dev/communications-meta`          | [`meta/AGENTS.md`](./meta/AGENTS.md)                   | Unified Meta Graph API v21+ Worker (`tupynambalucas-communications-meta`) with internal vertical slices for signed webhooks (`X-Hub-Signature-256`), Instagram editorial publishing, and WhatsApp HSM outbound campaigns (1:1 chat stays in `ecosystem/commercial/omnichannel` as Tenant Zero).                                                                             |

---

## 2. Corporate Email Topology (`tupynambalucas.dev`)

- **Inbound (Cloudflare Email Routing)**: `contact@tupynambalucas.dev` (primary, with legacy alias `contato@tupynambalucas.dev`), `privacy@tupynambalucas.dev`, `legal@tupynambalucas.dev` (alias `terms@tupynambalucas.dev`), `security@tupynambalucas.dev`, and `support@tupynambalucas.dev`.
- **Outbound (Cloudflare Email Sending `send_email`)**: `no-reply@tupynambalucas.dev` (contact form and system notices) and `alerts@tupynambalucas.dev` (app drift pointers, security gates, and CI alerts).

---

## 3. Development Commands

```bash
# Build all communications packages
pnpm communications:build

# Typecheck all communications packages
pnpm communications:typecheck

# Lint all communications packages
pnpm communications:lint

# Run communications unit test suites
pnpm communications:test
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for edge communications.
- [Platform Root](../README.md): Parent monorepo documentation.
