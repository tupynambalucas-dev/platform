<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Cortex MCP Data Plane Agent Context Router (`platform/hub/cortex/mcp`)

Layer-3 context router for the Model Context Protocol (MCP) data plane subsystem, containing the ExtMCP gRPC policy guardrails server (`@tupynambalucas-dev/cortex-mcp-guardrails`) and containerized developer inspector.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails build
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails typecheck
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails lint
```

## Architectural Boundaries & Ubiquitous Language

- **ExtMCP Guardrails (`guardrails/`)**: Standalone gRPC policy processor implementing `tools/call` payload mutation and `tools/list` passthrough for `agentgateway`.
- **Transparent Network Proxy**: Recursively traverses JSON objects, arrays, and strings in `tools/call` arguments to rewrite `localhost` references to `host.docker.internal` for container-to-host networking.
- **MCP Inspector (`inspector/`)**: Containerized debugging UI at `http://localhost:6274` for testing tool schemas and live requests locally.
- **Docs Ingestion Flow**: `mcp-memory` `ingest_document` triggers `POST /api/memory/ingest/docs` on `memory-api`, re-scanning `/app/docs` and re-embedding changed files.

## Navigation Table

| Layer | Structural Unit    | Context Router                 | Documentation                                    | Responsibility                                                                         |
| :---: | :----------------- | :----------------------------- | :----------------------------------------------- | :------------------------------------------------------------------------------------- |
| **2** | **Cortex Root**    | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md)                   | Parent AI Cortex bounded context router.                                               |
| **3** | **MCP Data Plane** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)                       | ExtMCP guardrails and inspector coordination.                                          |
| **-** | **Guardrails**     | -                              | [`guardrails/README.md`](./guardrails/README.md) | Standalone gRPC ExtMCP policy processor (`@tupynambalucas-dev/cortex-mcp-guardrails`). |
| **-** | **Inspector**      | -                              | [`inspector/README.md`](./inspector/README.md)   | Local MCP Inspector container configuration (`localhost:6274`).                        |

## Operational & Security Guardrails

- **Fail-Open Availability Contract**: All ExtMCP gRPC handler functions MUST catch parsing exceptions and return `{ pass: {} }` to prevent gateway outage.
- **Inspector Production Ban**: Never expose `inspector/` outside local development environments.
- **Credential Separation**: Configure MCP adapter tokens via Infisical Cloud or `k8s/.env`; never hardcode credentials in config or proto files.

## Required Skills

- **Secrets & Workspace**: `infisical-vault-operator`, `pnpm-workspace-architect`, `tsconfig-project-refs`.
