# Model Context Protocol (MCP) Ecosystem (`platform/hub/cortex/mcp`)

The `hub/cortex/mcp/` directory houses the Model Context Protocol (MCP) data plane subsystem for the `tupynambalucas.dev` AI Cortex architecture, consolidating runtime gRPC policy guardrails and local developer inspection tooling.

---

## 1. Technology Stack

- **Protocol**: Model Context Protocol (MCP) over Streamable HTTP and SSE transports
- **Guardrails**: Node.js 22, gRPC (`@grpc/grpc-js`, `@grpc/proto-loader`), Protocol Buffers (`@tupynambalucas-dev/cortex-mcp-guardrails`)
- **Inspector**: `@modelcontextprotocol/inspector`

---

## 2. Subsystem Structure

| Component                               | Package / Tool                              | Responsibility                                                                                   |
| :-------------------------------------- | :------------------------------------------ | :----------------------------------------------------------------------------------------------- |
| [`guardrails/`](./guardrails/README.md) | `@tupynambalucas-dev/cortex-mcp-guardrails` | Standalone gRPC ExtMCP policy processor for AgentGateway payload validation and URL translation. |
| [`inspector/`](./inspector/README.md)   | `@modelcontextprotocol/inspector`           | Containerized web UI (`http://localhost:6274`) for inspecting and testing MCP tool servers.      |

---

## 3. Operational Workflow

1. **Policy Enforcement**: Tool invocations entering via `agentgateway` pass through the ExtMCP guardrail server ([`guardrails/README.md`](./guardrails/README.md)) before reaching downstream MCP adapters.
2. **Transparent Host Networking**: Guardrails recursively translate `localhost` arguments to `host.docker.internal` so containerized MCP tools reach host services seamlessly.
3. **Kubernetes Orchestration**: Container builds, `agentgateway` routing, and namespace manifests are managed under [`platform/k8s/`](../../../k8s/README.md).

---

## 4. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails build
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails dev
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails typecheck
pnpm --filter @tupynambalucas-dev/cortex-mcp-guardrails lint
```

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Cortex Workspace](../README.md): Parent AI Cortex documentation.
