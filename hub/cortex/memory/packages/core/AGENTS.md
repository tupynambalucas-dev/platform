<context-hierarchy>
  <parent src="../../../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in the Cortex Memory Core package (platform/hub/cortex/memory/packages/core). If you have not read "../../../../../AGENTS.md" and "../../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Cortex Memory Core Agent Context Router (`platform/hub/cortex/memory/packages/core`)

Layer-3 context router for the Cortex Memory shared domain contracts and Zod schemas consumed by `../services/api` and `../services/web`.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./hub/cortex/memory/packages/core" build
pnpm --filter "./hub/cortex/memory/packages/core" typecheck
```

## Operational Guardrails

- Keep contracts runtime-agnostic (zero React/DOM or Fastify/database driver imports).
- Export all domain schemas and types from [`src/`](./src/) and document breaking changes in [`README.md`](./README.md).

## Required Skills

- `pnpm-workspace-architect`, `tsconfig-project-refs`, `router-architect`.
