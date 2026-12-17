# Platform Bounded-Context Monorepo Agent Context Router (`tupynambalucas-dev/platform`)

Layer-1 root context router for `tupynambalucas-dev/platform`, hosting edge communications (`communications/`), internal hub services (`hub/`), corporate web/API (`corporate/`), Kubernetes overlays (`k8s/`), dynamic asset renderer (`renderer/`), publishable shared packages (`shared/`), and operational tooling (`tools/`).

## Verification Commands (Commands-First)

```bash
pnpm build
pnpm typecheck
pnpm test
pnpm lint
```

## Bounded Context Navigation (Layer 2)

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

## Architectural Guardrails

- **Published Language (`shared/`)**: `@tupynambalucas-dev/shared-core` and `@tupynambalucas-dev/shared-config` are published to GitHub Packages; keep exports strictly framework-agnostic and backward-compatible.
- **Zero-Leak Secret Hygiene**: Resolve secrets via Infisical Cloud (`infisical run -- ...`) or Cloudflare Worker Secrets; never commit `.env*` or `.dev.vars`.
- **Dual Cluster Isolation**: `k8s/skaffold.hub.yaml` targets `k3d-hub`; `k8s/skaffold.corporate.yaml` targets `k3d-corporate`; cloud environments deploy via ArgoCD.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `.agents/plans/{pending,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Atelier**: `plan-architect`, `router-architect`.
- **Cloudflare & Secrets**: `wrangler`, `workers-best-practices`, `cloudflare-one`, `infisical-vault-operator`.
- **GitHub & Repo**: `readme-architect`, `readme-auditor`, `pnpm-workspace-architect`, `release-please-operator`.
