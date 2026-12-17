<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the cortex bounded context. If you have not read "../AGENTS.md" in this session, stop now and read it using your file-reading tools before proceeding.
  </system-instruction>
</context-hierarchy>

# Bounded Context: cortex

This document defines the domain rules, architecture, and workspace navigation for the AI Cortex bounded context in the tupynambalucas.dev monorepo.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./hub/cortex/**" typecheck
```

---

## 1. Bounded Context Navigation

- **`gateway/`**: AgentGateway ingress proxy, routing, CORS policies, and administrative telemetry.
- **`infrastructure/`**: Kubernetes manifests, Kustomize overlays, Docker Compose profiles, and environment variables.
- **[mcp/](./mcp/AGENTS.md)**: Model Context Protocol (MCP) data plane, ExtMCP gRPC guardrails, inspector, and service adapters.
- **[memory/](./memory/AGENTS.md)**: Self-hosted MongoDB Vector RAG memory subsystem, Fastify API, and React Web dashboard.

---

## 1.5. Ubiquitous Language

| Term           | Definition                                                                      | Forbidden Synonyms |
| :------------- | :------------------------------------------------------------------------------ | :----------------- |
| `AgentGateway` | The central MCP ingress proxy routing tool calls to downstream adapters         | API gateway, proxy |
| `MCP Tool`     | A registered function exposed by a downstream MCP service adapter               | endpoint, function |
| `Guardrail`    | The ExtMCP gRPC policy processor validating and mutating tool call payloads     | middleware, filter |
| `Memory`       | The MongoDB Vector RAG subsystem storing episodic and semantic agent data       | database, storage  |
| `Persona`      | A static system prompt configuration defining an agent's behavior and expertise | role, profile      |

---

## 2. Bounded Context Architecture

AI Cortex consolidates ingress routing, runtime policy guardrails, Model Context Protocol (MCP) tool adapters, and persistent vector memory into a unified topology deployed on Kubernetes via Skaffold and Kustomize.

```mermaid
flowchart TD
  subgraph Ingress ["Ingress Layer"]
    Traefik["Traefik Ingress Controller"]
    AgentGW["AgentGateway (Port 8080 / 15000)"]
    Traefik --> AgentGW
  end

  subgraph Policy ["Policy & Guardrails Layer"]
    ExtMCP["ExtMCP Guardrails gRPC (Port 9001)"]
    AgentGW <-->|tools/call & tools/list| ExtMCP
  end

  subgraph MCPDataPlane ["MCP Data Plane"]
    MCPMem["mcp-memory (Port 8080)"]
    MCPGH["mcp-github (Port 8080)"]
    MCPFC["mcp-firecrawl (Port 8080)"]
    MCPGraf["mcp-grafana (Port 8080)"]
    MCPPw["mcp-playwright (Port 8080)"]
    MCPC7["context7 (Cloud SaaS)"]
    MCPInsp["mcp-inspector (Port 6274)"]

    AgentGW --> MCPMem
    AgentGW --> MCPGH
    AgentGW --> MCPFC
    AgentGW --> MCPGraf
    AgentGW --> MCPPw
    AgentGW --> MCPC7
    MCPInsp --> AgentGW
  end

  subgraph MemorySubsystem ["Memory Subsystem"]
    MemAPI["memory-api Fastify (Port 3006)"]
    MemWeb["memory-web React (Port 9006)"]
    MongoDB["mongodb-db ReplicaSet rs0 (Port 27017)"]

    MCPMem --> MemAPI
    MemWeb --> MemAPI
    MemAPI --> MongoDB
  end
```

### Port Allocation & Service Mapping

| Service Name     | Internal Port | Host / Forwarded Port | Transport Protocol |
| :--------------- | :------------ | :-------------------- | :----------------- |
| `agentgateway`   | 443 / 15000   | 8080 / 15000          | Streamable HTTP    |
| `mcp-guardrails` | 9001          | 9001                  | gRPC (ExtMCP)      |
| `memory-api`     | 3006          | 3006                  | HTTP / REST        |
| `memory-web`     | 9006          | 9006                  | HTTP (Vite/Nginx)  |

See [`README.md`](./README.md) for extended architecture details and runbooks.
