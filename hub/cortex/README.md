# Unified AI Cortex Workspace (`platform/hub/cortex`)

The `hub/cortex/` workspace is the bounded context for the `tupynambalucas.dev` artificial intelligence architecture, consolidating Model Context Protocol (MCP) policy guardrails, developer inspection tooling, and persistent MongoDB Vector RAG memory.

---

## 1. Technology Stack

- **Ingress Gateway**: AgentGateway (Envoy-based AI Gateway) and Traefik Ingress Controller (configured in [`k8s/`](../../k8s/README.md))
- **Protocol & Policies**: Model Context Protocol (MCP), gRPC (ExtMCP), Protocol Buffers
- **Memory & Storage**: MongoDB 7.0 (Replica Set `rs0`), Mongoose ODM, MongoDB `$vectorSearch`
- **API Runtime**: Node.js 22, Fastify 5, Zod
- **Frontend Dashboard**: React 19, Vite, Tailwind CSS v4, Zustand, `react-force-graph-2d`
- **Orchestration**: Kubernetes, Kustomize, Skaffold

---

## 2. Bounded Context Architecture

Cortex organizes its application workspaces into two modular sub-domains while delegating cluster manifests and ingress routing to `platform/k8s/`:

| Sub-Domain                      | Agent Context                            | Responsibility                                                                                           |
| :------------------------------ | :--------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| [`mcp/`](./mcp/README.md)       | [`mcp/AGENTS.md`](./mcp/AGENTS.md)       | Standalone gRPC ExtMCP policy guardrails (`guardrails/`) and containerized MCP Inspector (`inspector/`). |
| [`memory/`](./memory/README.md) | [`memory/AGENTS.md`](./memory/AGENTS.md) | Self-hosted MongoDB Vector RAG memory subsystem, Fastify REST API, and React Web dashboard.              |

### Port Allocation & Service Mapping

| Service Name     | Internal Port | Host / Forwarded Port | Transport Protocol |
| :--------------- | :------------ | :-------------------- | :----------------- |
| `agentgateway`   | 443 / 15000   | 8080 / 15000          | Streamable HTTP    |
| `mcp-guardrails` | 9001          | 9001                  | gRPC (ExtMCP)      |
| `memory-api`     | 3006          | 3006                  | HTTP / REST        |
| `memory-web`     | 9006          | 9006                  | HTTP (Vite/Nginx)  |

---

## 3. Getting Started

Environment variables for Kubernetes deployments are centralized in [`k8s/.env.example`](../../k8s/.env.example) (cloned to git-ignored `k8s/.env` or injected via Infisical Cloud).

```bash
# Deploy the full stack including Cortex services via Skaffold
pnpm infra:dev

# Tear down all local cluster resources
pnpm infra:delete
```

---

## 4. Key Scripts

| Command                 | Description                                                     |
| :---------------------- | :-------------------------------------------------------------- |
| `pnpm infra:dev`        | Deploys the full stack including Cortex services via Skaffold.  |
| `pnpm infra:delete`     | Tears down all cluster resources including Cortex deployments.  |
| `pnpm cortex:typecheck` | Executes TypeScript type validation across all Cortex packages. |
| `pnpm cortex:lint`      | Runs ESLint validation across all Cortex workspaces.            |

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for AI Cortex.
- [Hub Workspace](../README.md): Parent internal Hub documentation.
