<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Shared Config Agent Context Router (`@tupynambalucas-dev/shared-config`)

Layer-3 context router for `@tupynambalucas-dev/shared-config`, providing centralized project metadata (`project.config.json`), global Prettier rules (`prettierrc.json`, `.prettierignore`), and base TypeScript compilation presets (`tsconfig.base.json`).

## Verification Commands (Commands-First)

```bash
pnpm format:check
pnpm shared:lint
```

## Architectural Boundaries & Ubiquitous Language

- **Pure Declarative JSON**: Maintain configuration files (`project.config.json`, `prettierrc.json`, `tsconfig.base.json`) as pure static JSON with zero runtime logic.
- **Template Agnosticism**: Centralize brand names, domains, and repository identifiers here rather than scattering hardcoded values across downstream workspaces.

## Navigation Table

| Layer | Structural Unit   | Context Router                 | Documentation                  | Responsibility                                              |
| :---: | :---------------- | :----------------------------- | :----------------------------- | :---------------------------------------------------------- |
| **2** | **Shared Root**   | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Shared Kernel bounded context router.                |
| **3** | **Shared Config** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Prettier presets, base TSConfig, and project metadata SSOT. |

## Operational & Security Guardrails

- **Zero Workspace Dependencies**: Never introduce dependencies on other monorepo packages inside `shared/config`.
- **No Secrets**: Never store API keys, tokens, or private credentials in `project.config.json`.

## Required Skills

- **Workspace & TypeScript**: `tsconfig-project-refs`, `pnpm-workspace-architect`, `release-please-operator`.
