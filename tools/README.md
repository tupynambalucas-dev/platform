# Monorepo Developer Tools Workspace (`platform/tools`)

Developer utilities, Git automation scripts, containerized GitHub CLI workspaces, and legacy workstation provisioning tooling for the `tupynambalucas.dev` platform.

---

## 1. Directory Structure & Workspaces

| Subspace                         | Package Name                            | Documentation                                      | Domain Purpose                                                                            |
| :------------------------------- | :-------------------------------------- | :------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| [`github/`](./github/)           | `@tupynambalucas-dev/tools-github`      | [`github/README.md`](./github/README.md)           | Git version control CLI containers and repo-wide automation scripts.                      |
| [`provisioner/`](./provisioner/) | `@tupynambalucas-dev/tools-provisioner` | [`provisioner/README.md`](./provisioner/README.md) | Legacy workstation bootstrapping and WSL2 setup CLI (superseded by `foundation` `gh-tl`). |

---

## 2. Global Orchestration Scripts

All operations run from the monorepo root using pnpm workspace scripts:

```bash
# Typecheck and lint tools workspaces
pnpm tools:typecheck
pnpm tools:lint

# Manage containerized GitHub CLI services
pnpm github:services:up
pnpm github:services:down
pnpm github:services:reset

# Launch legacy workstation provisioner CLI
pnpm provision
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for Developer Tools.
- [Platform Root](../README.md): Parent monorepo documentation.
