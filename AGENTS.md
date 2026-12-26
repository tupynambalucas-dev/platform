# Platform Bounded-Context Monorepo Agent Context Router (`tupynambalucas-dev/platform`)

Layer-1 root context router for `tupynambalucas-dev/platform`, hosting edge communications (`communications/`), internal hub services (`hub/`), corporate web/API (`corporate/`), Kubernetes overlays (`k8s/`), dynamic asset renderer (`renderer/`), publishable shared packages (`shared/`), and operational tooling (`tools/`).

## Verification Commands (Commands-First)

```bash
pnpm build
pnpm typecheck
pnpm lint
pnpm format:check
```

## Architectural Boundaries & Ubiquitous Language

- **Bounded Context Isolation**: Each Layer-2 directory (`communications/`, `corporate/`, `hub/`, `k8s/`, `renderer/`, `shared/`, `tools/`) owns its domain logic, TypeScript project references, and build/lint pipelines without cross-domain coupling.
- **Published Language (`shared/`)**: `@tupynambalucas-dev/shared-core` and `@tupynambalucas-dev/shared-config` are published to GitHub Packages; keep exports strictly framework-agnostic and backward-compatible.
- **Dual Cluster Topology**: `k8s/skaffold.hub.yaml` targets `k3d-hub`; `k8s/skaffold.corporate.yaml` targets `k3d-corporate`; staging and production deploy declaratively via ArgoCD.

## Bounded Context Navigation

| Layer | Bounded Context                        | Context Router                                           | Documentation                                            | Responsibility                                                                     |
| :---: | :------------------------------------- | :------------------------------------------------------- | :------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| **1** | **Monorepo Root (`.`)**                | [`AGENTS.md`](./AGENTS.md)                               | [`README.md`](./README.md)                               | Workspace orchestration (`pnpm`, `turbo.json`, catalogs) and cross-domain routing. |
| **2** | **Communications (`communications/`)** | [`communications/AGENTS.md`](./communications/AGENTS.md) | [`communications/README.md`](./communications/README.md) | Edge Workers (`notifications`, `discord`, `meta`) and shared `core` contracts.     |
| **2** | **Internal Hub (`hub/`)**              | [`hub/AGENTS.md`](./hub/AGENTS.md)                       | [`hub/README.md`](./hub/README.md)                       | Internal team contexts (`cortex` AI/MCP/memory and `studio` assets/CDN/manager).   |
| **2** | **Corporate (`corporate/`)**           | [`corporate/AGENTS.md`](./corporate/AGENTS.md)           | [`corporate/README.md`](./corporate/README.md)           | Public-facing company website, REST API, and domain contracts.                     |
| **2** | **Kubernetes (`k8s/`)**                | [`k8s/AGENTS.md`](./k8s/AGENTS.md)                       | [`k8s/README.md`](./k8s/README.md)                       | Skaffold (`dev`) and ArgoCD GitOps overlays (`staging`, `prod`).                   |
| **2** | **Renderer (`renderer/`)**             | [`renderer/AGENTS.md`](./renderer/AGENTS.md)             | [`renderer/README.md`](./renderer/README.md)             | Dynamic SVG card and document compilation engine.                                  |
| **2** | **Shared Kernel (`shared/`)**          | [`shared/AGENTS.md`](./shared/AGENTS.md)                 | [`shared/README.md`](./shared/README.md)                 | Published Language (`@tupynambalucas-dev/shared-core`, `shared-config`, `git`).    |
| **2** | **Tools (`tools/`)**                   | [`tools/AGENTS.md`](./tools/AGENTS.md)                   | [`tools/README.md`](./tools/README.md)                   | GitHub CLI automation and provisioning utilities.                                  |

## Operational & Security Guardrails

- **Zero-Leak Secret Hygiene**: Resolve secrets via Infisical Cloud (`infisical run -- ...`) or Cloudflare Worker Secrets; never commit `.env*` or `.dev.vars`.
- **Workspace Catalog Discipline**: Pin shared dependency versions via pnpm catalogs in `pnpm-workspace.yaml` rather than duplicating semver ranges across packages.
- **3-Layer Ceiling**: Never create `AGENTS.md` or boilerplate `README.md` at Layer 4+ leaf directories.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Atelier**: `plan-architect`, `router-architect`.
- **Cloudflare & Secrets**: `wrangler`, `workers-best-practices`, `cloudflare-one`, `infisical-vault-operator`.
- **GitHub & Repo**: `readme-architect`, `readme-auditor`, `pnpm-workspace-architect`, `release-please-operator`.
