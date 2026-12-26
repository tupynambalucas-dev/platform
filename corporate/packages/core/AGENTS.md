<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Corporate Core Agent Context Router (`@tupynambalucas-dev/corporate-core`)

Layer-3 context router for the Single Source of Truth (SSOT) contract library providing Zod validation schemas, constants, locales, and inferred TypeScript types shared by `corporate-api` and `corporate-web`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/corporate-core build
pnpm --filter @tupynambalucas-dev/corporate-core typecheck
pnpm --filter @tupynambalucas-dev/corporate-core lint
```

## Architectural Boundaries & Ubiquitous Language

- **Core-First Contract Flow**: Declare new Zod schemas, DTOs, and constants in this package before referencing them in `@tupynambalucas-dev/corporate-api` or `@tupynambalucas-dev/corporate-web`.
- **Schema Naming**: All Zod validation schemas MUST end with the suffix `Schema` (e.g., `UserDTOSchema`, `RegisterDTOSchema`), with static types derived via `z.infer<typeof ...>`.
- **Zero Runtime Dependencies**: Never import database drivers, Fastify, React, or `process.env` into this package; keep it lightweight and platform-agnostic.
- **Explicit Exports**: All exported functions and public APIs require explicit return types; downstream consumers MUST use `import type` for type-only imports.

## Navigation Table

| Layer | Structural Unit    | Context Router                       | Documentation                        | Responsibility                                               |
| :---: | :----------------- | :----------------------------------- | :----------------------------------- | :----------------------------------------------------------- |
| **2** | **Corporate Root** | [`../../AGENTS.md`](../../AGENTS.md) | [`../../README.md`](../../README.md) | Parent Corporate bounded context router.                     |
| **3** | **Corporate Core** | [`AGENTS.md`](./AGENTS.md)           | [`README.md`](./README.md)           | Zod schemas (`src/schemas/`), locales, and shared constants. |

## Operational & Security Guardrails

- **Validation Strictness**: Reject unknown or malformed fields at schema boundaries to prevent mass-assignment across API and Web consumers.
- **No Secrets**: Never embed environment values, credentials, or tenant-specific secrets in shared constants.

## Required Skills

- **Workspace & TypeScript**: `pnpm-workspace-architect`, `tsconfig-project-refs`.
