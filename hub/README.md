# Tupynambalucas Internal Hub (`platform/hub`)

The Hub workspace encapsulates internal operations, AI services, and collaborative tooling for the `tupynambalucas.dev` team. It is strictly separated from public-facing products (`corporate/`) to ensure security and operational isolation.

---

## 1. Architecture

The Hub is partitioned into two primary subsystems (with cluster-level ingress, observability, and developer utilities configured under `platform/k8s/`):

| Subsystem                       | Scope                          | Agent Context                            | Responsibility                                                                        |
| :------------------------------ | :----------------------------- | :--------------------------------------- | :------------------------------------------------------------------------------------ |
| [`cortex/`](./cortex/README.md) | `@tupynambalucas-dev/cortex-*` | [`cortex/AGENTS.md`](./cortex/AGENTS.md) | AI Agent routing (AgentGateway), MCP policy guardrails, inspector, and Vector Memory. |
| [`studio/`](./studio/README.md) | `@tupynambalucas-dev/studio-*` | [`studio/AGENTS.md`](./studio/AGENTS.md) | Brand design tokens, R2 asset bucket CLI, Studio Manager Worker, Penpot, and Memos.   |

---

## 2. Development

Hub services are validated via workspace scripts and deployed to the dedicated local `k3d-hub` cluster via Skaffold:

```bash
# Typecheck and lint all Hub workspaces
pnpm hub:typecheck
pnpm hub:lint

# Deploy the Hub stack to local k3d-hub via Skaffold
cd ../k8s
skaffold dev -f skaffold.hub.yaml
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for the Hub workspace.
- [Platform Root](../README.md): Parent monorepo documentation.
