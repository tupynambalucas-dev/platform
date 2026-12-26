<context-hierarchy>
  <parent src="../../../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Cortex Memory API Agent Context Router (`@tupynambalucas-dev/cortex-memory-api`)

Layer-3 context router for the Fastify 5 backend API service managing semantic RAG vector storage (`$vectorSearch`), knowledge graph traversal, document auto-sync, and episodic memory queries.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/cortex-memory-api build
pnpm --filter @tupynambalucas-dev/cortex-memory-api typecheck
pnpm --filter @tupynambalucas-dev/cortex-memory-api lint
```

## Architectural Boundaries & Ubiquitous Language

- **Repository Pattern**: Inject Mongoose models into repository constructors; isolate persistence inside `src/domains/{chat,graph,ingestion,search}/`.
- **Vector Search Quality**: `$vectorSearch` aggregation pipelines MUST set `numCandidates >= 10 * limit`.
- **Idempotent Auto-Sync**: Startup documentation sync computes content hashes over `/app/docs` before re-embedding unchanged files.

## Navigation Table

| Layer | Structural Unit      | Context Router                       | Documentation                        | Responsibility                                         |
| :---: | :------------------- | :----------------------------------- | :----------------------------------- | :----------------------------------------------------- |
| **3** | **Memory Subsystem** | [`../../AGENTS.md`](../../AGENTS.md) | [`../../README.md`](../../README.md) | Parent Cortex Memory subsystem router.                 |
| **3** | **Memory API**       | [`AGENTS.md`](./AGENTS.md)           | [`README.md`](./README.md)           | Fastify 5 RAG vector search, graph, and ingestion API. |

## Operational & Security Guardrails

- **Contract Isolation**: Consume shared DTOs and Zod schemas strictly from `@tupynambalucas-dev/cortex-memory-core`; never import from `../web`.
- **Secret Hygiene**: Resolve `MONGODB_URI` and embedding keys via Infisical Cloud or git-ignored environment files; never commit `.env`.

## Required Skills

- **Secrets & Workspace**: `infisical-vault-operator`, `pnpm-workspace-architect`, `router-architect`.
