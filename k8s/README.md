# Tupynambalucas Kubernetes Orchestration (`@tupynambalucas-dev/k8s`)

Centralized Kubernetes orchestration, Kustomize overlays, vendored Helm charts, and GitOps deployment pipeline for the `tupynambalucas.dev` platform (`platform/k8s`).

---

## 1. Overview & Prerequisites

This workspace provides a Kubernetes-native workflow using **Skaffold**, **Kustomize**, and **Helm** for local hot-reloading across isolated `k3d` clusters and declarative ArgoCD delivery in cloud environments.

### Prerequisites

- **k3d** (Docker-based Kubernetes)
- **Skaffold** v4+
- **kubectl** and **Helm**

---

## 2. Architecture

The infrastructure is partitioned into two isolated bounded contexts deployed to independent clusters:

1. **Hub (`k3d-hub`)**: Internal team environment hosting observability (Grafana, Loki, Prometheus, Tempo, OpenTelemetry), Traefik, Cloudflared, AI Cortex (AgentGateway, MCP guardrails, Memory), and Studio (Penpot, Memos).
2. **Corporate (`k3d-corporate`)**: Public-facing products hosting the corporate API, web frontend, and knowledge base portal.

### Directory Layout

- `skaffold.yaml`, `skaffold.hub.yaml`, `skaffold.corporate.yaml`: Root and modular Skaffold orchestration profiles.
- `manifests/`: Environment-agnostic base manifests (`namespaces/`, `hub/`, `corporate/`).
- `charts/`: Vendored Helm charts (e.g., Traefik, AgentGateway).
- `overlays/`: Kustomize overlays for `dev/`, `staging/`, and `prod/`.
- `references/`: Authoritative GitOps (Helm/Kustomize) technical references.

---

## 3. Running the Infrastructure

```bash
# Deploy the full Hub and Corporate infrastructure via root pnpm script
pnpm infra:dev

# Validate and build container images
pnpm infra:build

# Tear down local cluster deployments
pnpm infra:delete
```

To start a single cluster stack directly from `platform/k8s`:

```bash
# Start only the internal Hub services
skaffold dev -f skaffold.hub.yaml

# Start only the Corporate products
skaffold dev -f skaffold.corporate.yaml
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router and Kustomize/GitOps guardrails.
- [Platform Root](../README.md): Parent monorepo documentation.
