# Shared Git Utilities (`@tupynambalucas-dev/shared-git`)

Standardized Git lifecycle scripts and cross-platform TypeScript commit validation helpers for the `tupynambalucas.dev` platform repository (`platform/shared/git`).

---

## 1. Directory Layout

- **[scripts/](./scripts/)**: Cross-platform TypeScript scripts executed by repository root Git hooks (`.husky/`).

---

## 2. Features

- **Cross-Platform TypeScript Tooling**: Hook scripts are authored in TypeScript and executed via Node/`tsx` for identical behavior across Windows, macOS, and Linux.
- **Zero Heavy Dependencies**: Keeps commit-time validation fast without bloating developer Git workflows.

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Shared Context](../README.md): Parent subsystem documentation.
