<context-hierarchy>
  <parent src="../../../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Cortex Memory Core Agent Context Router (`@tupynambalucas-dev/cortex-memory-core`)

Layer-3 context router for the Cortex Memory shared domain contracts and Zod schemas consumed by `@tupynambalucas-dev/cortex-memory-api` and `@tupynambalucas-dev/cortex-memory-web`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/cortex-memory-core build
pnpm --filter @tupynambalucas-dev/cortex-memory-core typecheck
pnpm --filter @tupynambalucas-dev/cortex-memory-core lint
```

## Architectural Boundaries & Ubiquitous Language

- **Runtime-Agnostic SSOT**: Zero React/DOM, Fastify, Mongoose, or `process.env` imports; export pure TypeScript types and Zod schemas from `src/`.
- **Schema Conventions**: Place validation schemas in `.schema.ts` files and derive request/response DTOs using `.pick()` or `.omit()` rather than duplicating fields.

## Navigation Table

| Layer | Structural Unit      | Context Router                       | Documentation                        | Responsibility                                        |
| :---: | :------------------- | :----------------------------------- | :----------------------------------- | :---------------------------------------------------- |
| **3** | **Memory Subsystem** | [`../../AGENTS.md`](../../AGENTS.md) | [`../../README.md`](../../README.md) | Parent Cortex Memory subsystem router.                |
| **3** | **Memory Core**      | [`AGENTS.md`](./AGENTS.md)           | [`README.md`](./README.md)           | Shared Zod schemas (`src/schemas/`) and domain types. |

## Operational & Security Guardrails

- **Unidirectional Dependency**: Never import from `../../services/api` or `../../services/web`.
- **Breaking Changes**: Document any schema or DTO contract change in [`README.md`](./README.md) and rebuild before updating downstream services.

## Required Skills

- **Workspace & TypeScript**: `pnpm-workspace-architect`, `tsconfig-project-refs`, `router-architect`.
