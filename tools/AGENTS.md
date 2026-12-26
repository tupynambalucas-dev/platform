<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Developer Tools Agent Context Router (`platform/tools`)

Layer-2 context router for `platform/tools`, orchestrating containerized Git/GitHub CLI automation (`@tupynambalucas-dev/tools-github`) and legacy workstation provisioning utilities (`@tupynambalucas-dev/tools-provisioner`).

## Verification Commands (Commands-First)

```bash
pnpm tools:typecheck
pnpm tools:lint
pnpm --filter @tupynambalucas-dev/tools-provisioner test
```

## Architectural Boundaries & Ubiquitous Language

- **`Workspace`**: The bind-mounted `/workspace` volume inside GitHub CLI containers (`tools/github/`); all automation scripts MUST resolve relative paths from `/workspace`.
- **`Provisioner` (DEPRECATED)**: Legacy workstation bootstrapping CLI (`tools/provisioner/`) superseded by `tupynambalucas-dev/foundation` (`gh tl host prepare`, `gh tl distro install`, `gh tl onboard`).

## Bounded Context Navigation

| Layer | Structural Unit   | Context Router                 | Documentation                                      | Responsibility                                                                |
| :---: | :---------------- | :----------------------------- | :------------------------------------------------- | :---------------------------------------------------------------------------- |
| **1** | **Platform Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md)                     | Parent monorepo orchestration and cross-context boundaries.                   |
| **2** | **Tools Root**    | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)                         | Developer helper tools and GitHub CLI container orchestration.                |
| **-** | **GitHub Tools**  | -                              | [`github/README.md`](./github/README.md)           | Containerized Git/GitHub CLI workspaces (`@tupynambalucas-dev/tools-github`). |
| **-** | **Provisioner**   | -                              | [`provisioner/README.md`](./provisioner/README.md) | Legacy workstation bootstrapper (`@tupynambalucas-dev/tools-provisioner`).    |

## Operational & Security Guardrails

- **Credential Separation**: Never hardcode API keys or PATs; pass `GITHUB_TOKEN` exclusively via Infisical or Docker `--env-file` from git-ignored `.env.*` files.
- **Strict Shell Execution**: All shell scripts MUST open with `set -euo pipefail` to fail immediately on errors, undefined variables, or pipe failures.
- **WSL2 Documentation Parity**: Document any WSL2 configuration changes in `provisioner/README.md` before applying.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **GitHub & Secrets**: `github-flow-operator`, `infisical-vault-operator`, `env-template-architect`.
