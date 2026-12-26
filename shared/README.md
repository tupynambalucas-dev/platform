# Shared Context (`platform/shared`)

Foundational utilities, configuration presets, and Git lifecycle scripts shared across all workspaces within the `tupynambalucas.dev` platform monorepo.

---

## 1. Workspaces

| Package                         | Workspace Name                      | Agent Context                            | Responsibility                                                                                              |
| :------------------------------ | :---------------------------------- | :--------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| [`config/`](./config/README.md) | `@tupynambalucas-dev/shared-config` | [`config/AGENTS.md`](./config/AGENTS.md) | Centralized project metadata (`project.config.json`), Prettier definitions, and base TypeScript configs.    |
| [`core/`](./core/README.md)     | `@tupynambalucas-dev/shared-core`   | [`core/AGENTS.md`](./core/AGENTS.md)     | Domain-agnostic Generic Kernel for Web Crypto HMAC, Turnstile, secret redaction, and strict Zod v4 schemas. |
| [`git/`](./git/README.md)       | `@tupynambalucas-dev/shared-git`    | [`git/AGENTS.md`](./git/AGENTS.md)       | Cross-platform TypeScript Git lifecycle hooks and commit validation scripts.                                |

---

## 2. Usage & Dependency Direction

Packages in this context are strictly foundational and do not depend on any other bounded context in the monorepo, preserving a unidirectional dependency graph.

```bash
pnpm shared:typecheck
pnpm shared:lint
pnpm --filter @tupynambalucas-dev/shared-core test
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for the Shared Kernel.
- [Platform Root](../README.md): Parent monorepo documentation.
