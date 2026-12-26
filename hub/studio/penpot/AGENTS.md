<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Penpot Design Platform Agent Context Router (`platform/hub/studio/penpot`)

Layer-3 context router for the Penpot v2 multi-service container definitions (`frontend`, `backend`, `exporter`, `aide`, `valkey`) deployed in the `studio` Kubernetes namespace.

## Verification Commands (Commands-First)

```bash
pnpm infra:build
```

## Architectural Boundaries & Ubiquitous Language

- **Service Topology**: `penpot-frontend` (`:8080`, Nginx SPA), `penpot-backend` (`:6060`, Clojure/JVM), `penpot-exporter` (`:6061`, Node.js + Playwright), `penpot-aide` (`:4400-4403`, MCP assistant), and `valkey` (`:6379`, Alpine pub/sub cache).
- **Synchronized Release Tags**: Upstream Penpot version tags across `frontend`, `backend`, `exporter`, and `aide` Dockerfiles MUST stay locked to the exact same release version; floating `latest` tags are forbidden.
- **External Database**: Penpot MUST use Neon Serverless Postgres (`PENPOT_DATABASE_URI`); local Postgres containers are forbidden in cluster deployments.

## Navigation Table

| Layer | Structural Unit | Context Router                 | Documentation                  | Responsibility                                                   |
| :---: | :-------------- | :----------------------------- | :----------------------------- | :--------------------------------------------------------------- |
| **2** | **Studio Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Studio bounded context router.                            |
| **3** | **Penpot**      | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Multi-stage Dockerfiles for Penpot v2 services and Valkey cache. |

## Operational & Security Guardrails

- **Multi-Stage Targets**: Every Dockerfile MUST declare both `dev` (Skaffold) and `prod` targets; `valkey` MUST use `valkey/valkey:8.1-alpine`.
- **Internal Cache Isolation**: `valkey` MUST NOT be exposed via ingress; communicate exclusively over cluster DNS.
- **Routing & Flags**: Keep `PENPOT_FLAGS` including `enable-login-with-password` and `enable-prepl-server`, set exporter `PENPOT_PUBLIC_URI=http://frontend:8080`, and keep Traefik middleware `penpot-ws` attached for WebSockets.

## Required Skills

- **Secrets & Workspace**: `infisical-vault-operator`, `router-architect`, `readme-architect`.
