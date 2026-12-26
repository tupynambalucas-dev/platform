<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# AI Cortex Agent Context Router

Layer-2 context router for `platform/hub/cortex`, consolidating Model Context Protocol (MCP) policy guardrails, developer inspection tooling, and the MongoDB Vector RAG memory subsystem.

## Verification Commands (Commands-First)

```bash
pnpm cortex:typecheck
pnpm cortex:lint
```

## Architectural Boundaries & Ubiquitous Language

- **`AgentGateway`**: Central Envoy-based MCP ingress proxy (port `8080`/`15000`, configured in `k8s/`) routing tool calls to downstream adapters.
- **`Guardrail`**: Standalone ExtMCP gRPC policy processor (`mcp/guardrails`, port `9001`) validating and mutating `tools/call` payloads.
- **`Memory`**: Self-hosted MongoDB 7.0 Replica Set (`rs0`) Vector RAG subsystem (`memory-api` port `3006`, `memory-web` port `9006`) storing episodic and semantic agent data.
- **Infrastructure Separation**: Kubernetes manifests, Kustomize overlays, and `k8s/.env` templates live in `../../k8s/`, not inside `hub/cortex/`.

## Bounded Context Navigation

| Layer | Structural Unit    | Context Router                           | Documentation                            | Responsibility                                                                      |
| :---: | :----------------- | :--------------------------------------- | :--------------------------------------- | :---------------------------------------------------------------------------------- |
| **2** | **Cortex Root**    | [`AGENTS.md`](./AGENTS.md)               | [`README.md`](./README.md)               | AI Cortex topology, port allocation, and ubiquitous language.                       |
| **3** | **MCP Data Plane** | [`mcp/AGENTS.md`](./mcp/AGENTS.md)       | [`mcp/README.md`](./mcp/README.md)       | ExtMCP gRPC guardrails (`@tupynambalucas-dev/cortex-mcp-guardrails`) and inspector. |
| **3** | **Vector Memory**  | [`memory/AGENTS.md`](./memory/AGENTS.md) | [`memory/README.md`](./memory/README.md) | MongoDB Vector RAG core contracts, Fastify API, and React dashboard.                |

## Operational & Security Guardrails

- **Inspector Isolation**: MCP Inspector (`http://localhost:6274`) is for local debugging only and MUST NEVER be exposed in production environments.
- **Secret Hygiene**: Centralize API keys (`FIRECRAWL_API_KEY`, `GITHUB_PERSONAL_ACCESS_TOKEN`, `CONTEXT7_API_KEY`) in Infisical Cloud or git-ignored `k8s/.env`.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Secrets & Workspace**: `infisical-vault-operator`, `pnpm-workspace-architect`, `tsconfig-project-refs`.
- **Docs**: `router-architect`, `readme-architect`.
