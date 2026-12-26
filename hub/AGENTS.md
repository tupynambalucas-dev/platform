<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Internal Hub Agent Context Router

Layer-2 context router for `platform/hub`, encapsulating internal team services, AI Cortex (`cortex/`), and collaborative Studio tools (`studio/`) deployed to the isolated `k3d-hub` cluster.

## Verification Commands (Commands-First)

```bash
pnpm hub:typecheck
pnpm hub:lint
```

## Architectural Boundaries & Ubiquitous Language

- **Internal Operations Isolation**: `hub/` strictly hosts internal engineering platforms, AI services, and creative tooling. Never place public-facing customer products here (those belong in `corporate/`).
- **Cluster Target**: All Hub workloads deploy via `k8s/skaffold.hub.yaml` into the dedicated `k3d-hub` Kubernetes cluster (and ArgoCD overlays for cloud environments).
- **Domain Partitioning**: `cortex/` owns AI agent routing, MCP guardrails, and vector memory; `studio/` owns brand design tokens, Cloudflare R2 asset tooling, Memos, and Penpot.

## Bounded Context Navigation

| Layer | Structural Unit | Context Router                           | Documentation                            | Responsibility                                                                |
| :---: | :-------------- | :--------------------------------------- | :--------------------------------------- | :---------------------------------------------------------------------------- |
| **2** | **Hub Root**    | [`AGENTS.md`](./AGENTS.md)               | [`README.md`](./README.md)               | Internal platform hub routing and `k3d-hub` boundary enforcement.             |
| **2** | **Cortex AI**   | [`cortex/AGENTS.md`](./cortex/AGENTS.md) | [`cortex/README.md`](./cortex/README.md) | AgentGateway MCP guardrails, inspector, and MongoDB Vector RAG memory.        |
| **2** | **Studio**      | [`studio/AGENTS.md`](./studio/AGENTS.md) | [`studio/README.md`](./studio/README.md) | Brand design tokens, R2 bucket CLI, Studio Manager Worker, Memos, and Penpot. |

## Operational & Security Guardrails

- **Private Access Only**: Internal Hub dashboards (Memory Web, MCP Inspector, Penpot, Memos) MUST stay behind Cloudflare Access / private ingress and never be exposed publicly without authentication.
- **Secret Hygiene**: Resolve all API keys, database URIs, and R2 tokens via Infisical Cloud or git-ignored `k8s/.env`; never commit plaintext secrets.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Platform & Cloud**: `cloudflare-one`, `infisical-vault-operator`, `wrangler`.
- **Workspace & Docs**: `pnpm-workspace-architect`, `router-architect`, `readme-architect`.
