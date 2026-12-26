# Penpot Design Platform (`platform/hub/studio/penpot`)

Container build definitions for all Penpot v2 services running in the `studio` Kubernetes namespace of the `tupynambalucas.dev` platform.

---

## 1. Technology Stack

- **Frontend**: `penpotapp/frontend:2.17` (Nginx, serves the React SPA)
- **Backend**: `penpotapp/backend:2.17` (Clojure/JVM, REST API + WebSocket)
- **Exporter**: `penpotapp/exporter:2.17` (Node.js + Playwright, PDF/PNG rendering)
- **Aide (MCP)**: `penpotapp/mcp:2.17` (AI assistant and MCP server)
- **Cache**: `valkey/valkey:8.1-alpine` (Redis-compatible pub/sub)
- **Database**: Neon Serverless Postgres (external, via `PENPOT_DATABASE_URI`)
- **Ingress Domain**: `penpot-dev.tupynambalucas.dev`

---

## 2. Service Overview

| Service           | Dockerfile                                                       | Port        |
| :---------------- | :--------------------------------------------------------------- | :---------- |
| `penpot-frontend` | [`services/frontend/Dockerfile`](./services/frontend/Dockerfile) | `8080`      |
| `penpot-backend`  | [`services/backend/Dockerfile`](./services/backend/Dockerfile)   | `6060`      |
| `penpot-exporter` | [`services/exporter/Dockerfile`](./services/exporter/Dockerfile) | `6061`      |
| `penpot-aide`     | [`services/aide/Dockerfile`](./services/aide/Dockerfile)         | `4400-4403` |
| `valkey`          | [`services/valkey/Dockerfile`](./services/valkey/Dockerfile)     | `6379`      |

---

## 3. Getting Started

Penpot starts automatically with the Hub Kubernetes stack orchestrated by [`platform/k8s/`](../../../k8s/README.md):

```bash
# Deploy the full Kubernetes stack (including Studio services) via Skaffold
pnpm infra:dev

# Tear down local cluster deployments
pnpm infra:delete
```

Access the Penpot UI at `http://localhost:9005` or `http://penpot-dev.tupynambalucas.dev`.

---

## 4. Kubernetes Manifests

Deployment manifests, Kustomize overlays, and Skaffold artifact definitions for `studio-penpot` are maintained in [`platform/k8s/`](../../../k8s/README.md) (`skaffold.hub.yaml`).

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Studio Workspace](../README.md): Parent Studio documentation.
