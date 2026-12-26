<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Corporate Bounded Context Agent Context Router

Layer-2 context router for `platform/corporate`, managing public-facing company products, REST API (`corporate-api`), web client (`corporate-web`), and shared domain contracts (`corporate-core`).

## Verification Commands (Commands-First)

```bash
pnpm corporate:build
pnpm corporate:typecheck
pnpm corporate:lint
```

## Architectural Boundaries & Ubiquitous Language

- **Public-Facing Isolation**: Corporate services are strictly decoupled from internal `hub/` APIs and deploy to the isolated `k3d-corporate` cluster in local Kubernetes development (`k8s/skaffold.corporate.yaml`).
- **Contract-First SSOT**: All DTOs, Zod validation schemas, and shared domain constants originate in `@tupynambalucas-dev/corporate-core` before consumption by `corporate-api` or `corporate-web`.
- **Instance-Based Design**: Backend and frontend are structured for single-instance mastery with clean portability toward multi-tenant deployment.

## Bounded Context Navigation

| Layer | Structural Unit    | Context Router                                         | Documentation                                          | Responsibility                                           |
| :---: | :----------------- | :----------------------------------------------------- | :----------------------------------------------------- | :------------------------------------------------------- |
| **2** | **Corporate Root** | [`AGENTS.md`](./AGENTS.md)                             | [`README.md`](./README.md)                             | Public-facing corporate bounded context routing.         |
| **3** | **Corporate Core** | [`packages/core/AGENTS.md`](./packages/core/AGENTS.md) | [`packages/core/README.md`](./packages/core/README.md) | Zod schemas, constants, and shared TypeScript contracts. |
| **3** | **Corporate API**  | [`services/api/AGENTS.md`](./services/api/AGENTS.md)   | [`services/api/README.md`](./services/api/README.md)   | Fastify 5 REST API with Mongoose, BullMQ, and Turnstile. |
| **3** | **Corporate Web**  | [`services/web/AGENTS.md`](./services/web/AGENTS.md)   | [`services/web/README.md`](./services/web/README.md)   | React 19 + Vite SPA client with Zustand and CSS Modules. |

## Operational & Security Guardrails

- **Cross-Context Isolation**: Corporate services MUST NOT call internal Hub APIs directly without explicit gateway authentication and routing.
- **Turnstile & Auth**: Public authentication and contact endpoints enforce server-side Cloudflare Turnstile verification and constant-time credential checks.
- **Secret Hygiene**: Resolve secrets via Infisical Cloud or git-ignored local `.env` files cloned from `*.env.example`.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Web & Security**: `turnstile-spin`, `infisical-vault-operator`, `modern-web-guidance`.
- **Workspace & Docs**: `pnpm-workspace-architect`, `tsconfig-project-refs`, `readme-architect`.
