<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Cortex Memory Agent Context Router (`platform/hub/cortex/memory`)

Layer-3 context router for the self-hosted MongoDB Vector RAG memory subsystem providing episodic chat history, documentation knowledge RAG, and relational associative memory planes for AI agents.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./hub/cortex/memory/**" build
pnpm --filter "./hub/cortex/memory/**" typecheck
pnpm --filter "./hub/cortex/memory/**" lint
```

## Architectural Boundaries & Ubiquitous Language

- **DDD & SSOT**: Backend logic is partitioned into `chat`, `graph`, `ingestion`, and `search` domains; all Zod schemas and DTOs originate exclusively in `@tupynambalucas-dev/cortex-memory-core` (`.schema.ts` files, derived via `.pick()`/`.omit()`).
- **MongoDB Replica Set (`rs0`)**: MongoDB MUST run as a single-node Replica Set (`rs0`) via idempotent `init-replica.js` to support transactions and `$vectorSearch` indexes (created via init script, never in API code).
- **Vector Search & Docs Sync**: `$vectorSearch` pipelines MUST set `numCandidates >= 10 * limit`. Startup auto-sync hashes `/app/docs` files before re-embedding and intentionally embeds raw `.mdx` templates to remain brand-agnostic.
- **FSD Web Layering**: Frontend imports follow strict unidirectional layering (`features` -> `domains` -> `components`); use TanStack Query for server state and Zustand only for local UI state.

## Bounded Context Navigation

| Layer | Structural Unit | Context Router                                         | Documentation                                                | Responsibility                                                             |
| :---: | :-------------- | :----------------------------------------------------- | :----------------------------------------------------------- | :------------------------------------------------------------------------- |
| **2** | **Cortex Root** | [`../AGENTS.md`](../AGENTS.md)                         | [`../README.md`](../README.md)                               | Parent AI Cortex bounded context router.                                   |
| **3** | **Memory Core** | [`packages/core/AGENTS.md`](./packages/core/AGENTS.md) | [`packages/core/README.md`](./packages/core/README.md)       | Shared Zod schemas and DTOs (`@tupynambalucas-dev/cortex-memory-core`).    |
| **3** | **Memory API**  | [`services/api/AGENTS.md`](./services/api/AGENTS.md)   | [`services/api/README.md`](./services/api/README.md)         | Fastify 5 RAG API (`@tupynambalucas-dev/cortex-memory-api`, port `3006`).  |
| **3** | **Memory Web**  | [`services/web/AGENTS.md`](./services/web/AGENTS.md)   | [`services/web/README.md`](./services/web/README.md)         | React 19 dashboard (`@tupynambalucas-dev/cortex-memory-web`, port `9006`). |
| **-** | **MongoDB**     | -                                                      | [`services/mongodb/README.md`](./services/mongodb/README.md) | MongoDB 7.0 Replica Set (`rs0`) container and vector index init.           |

## Operational & Security Guardrails

- **Core Isolation**: `packages/core/` MUST NEVER import from `services/api/` or `services/web/`.
- **Docker Bundling**: `.dockerignore` for `memory-api` MUST NOT exclude markdown content directories bundled into `/app/docs`; only transient build artifacts (`node_modules/`, `.docusaurus/`, `build/`) are excluded.
- **Secret Hygiene**: Resolve `MONGODB_URI` and embedding provider credentials via Infisical Cloud or git-ignored `k8s/.env`.

## Required Skills

- **Workspace & Secrets**: `pnpm-workspace-architect`, `tsconfig-project-refs`, `infisical-vault-operator`.
