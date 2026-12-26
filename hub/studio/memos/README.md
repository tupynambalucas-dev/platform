# Memos Notes Platform (`platform/hub/studio/memos`)

Container build definition for the Memos self-hosted note-taking service running in the `studio` Kubernetes namespace of the `tupynambalucas.dev` platform.

---

## 1. Technology Stack

- **Base Image**: `neosmemo/memos:stable` (Alpine-based Go binary)
- **Database**: Neon Serverless Postgres (external, via `MEMOS_DRIVER=postgres` and `MEMOS_DSN`)
- **Port**: `5230`
- **Ingress Domain**: `memos-dev.tupynambalucas.dev`

---

## 2. Service Overview

| Service | Dockerfile                                                 | Port   |
| :------ | :--------------------------------------------------------- | :----- |
| `memos` | [`services/memos/Dockerfile`](./services/memos/Dockerfile) | `5230` |

---

## 3. Getting Started

Memos starts automatically with the Hub Kubernetes stack orchestrated by [`platform/k8s/`](../../../k8s/README.md):

```bash
# Deploy the full Kubernetes stack (including Studio services) via Skaffold
pnpm infra:dev

# Tear down local cluster deployments
pnpm infra:delete
```

Access the Memos UI at `http://localhost:5230` or `http://memos-dev.tupynambalucas.dev`.

---

## 4. Kubernetes Manifests

Deployment manifests, Kustomize overlays, and Skaffold artifact definitions for `studio-memos` are maintained in [`platform/k8s/`](../../../k8s/README.md) (`skaffold.hub.yaml`).

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Studio Workspace](../README.md): Parent Studio documentation.
