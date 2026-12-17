<context-hierarchy>
  <parent src="../../../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in the Cortex Memory API service (platform/hub/cortex/memory/services/api). If you have not read "../../../../../AGENTS.md" and "../../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Cortex Memory API Agent Context Router (`platform/hub/cortex/memory/services/api`)

Layer-3 context router for the Cortex Memory backend API service managing semantic RAG vector storage and episodic memory queries.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./hub/cortex/memory/services/api" build
pnpm --filter "./hub/cortex/memory/services/api" typecheck
```

## Operational Guardrails

- Consume shared DTOs and Zod schemas strictly from `../../packages/core`; never import from `../web`.
- Resolve database and vector store credentials via Infisical or environment variables; never commit `.env` files.
- See [`README.md`](./README.md) for local startup and endpoint documentation.

## Required Skills

- `infisical-vault-operator`, `router-architect`, `readme-architect`.
