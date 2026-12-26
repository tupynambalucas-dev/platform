<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Shared Git Agent Context Router (`@tupynambalucas-dev/shared-git`)

Layer-3 context router for `@tupynambalucas-dev/shared-git`, housing cross-platform TypeScript Git lifecycle hook scripts (`pre-commit`, `prepare-commit-msg`) executed via root repository hooks.

## Verification Commands (Commands-First)

```bash
pnpm format:check
pnpm shared:lint
```

## Architectural Boundaries & Ubiquitous Language

- **Cross-Platform TypeScript Hooks**: Author Git lifecycle scripts in TypeScript under `scripts/` (executed via Node/`tsx`) rather than OS-specific Bash scripts so Windows, macOS, and Linux behave identically.
- **Lightweight Execution**: Keep hook scripts fast and dependency-free to avoid slowing down local Git commits.

## Navigation Table

| Layer | Structural Unit | Context Router                 | Documentation                  | Responsibility                                        |
| :---: | :-------------- | :----------------------------- | :----------------------------- | :---------------------------------------------------- |
| **2** | **Shared Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Shared Kernel bounded context router.          |
| **3** | **Shared Git**  | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Cross-platform TypeScript Git lifecycle hook scripts. |

## Operational & Security Guardrails

- **Zero Secret Leakage**: Never log environment tokens or commit credentials from hook scripts.
- **No Sibling Imports**: Keep hook utilities self-contained without importing from domain workspaces.

## Required Skills

- **Git & Repo**: `github-flow-operator`, `secret-leak-scanner`.
