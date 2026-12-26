# Cortex Memory Subsystem (`platform/hub/cortex/memory`)

The `hub/cortex/memory/` workspace provides the persistent memory architecture for AI agents in the `tupynambalucas.dev` monorepo, consolidating vector RAG retrieval, episodic chat persistence, associative knowledge graph modeling, and developer visualization.

---

## 1. Technology Stack

- **Database**: MongoDB 7.0 (Replica Set `rs0`), Mongoose ODM, MongoDB `$vectorSearch`
- **Backend API**: Node.js 22, Fastify 5, TypeScript, Zod
- **Frontend Dashboard**: React 19, Vite, Tailwind CSS v4, Zustand, `react-force-graph-2d`
- **Core Library**: TypeScript, Zod

---

## 2. Subsystem Architecture

| Component                                           | Package / Service                        | Agent Context                                          | Responsibility                                                                   |
| :-------------------------------------------------- | :--------------------------------------- | :----------------------------------------------------- | :------------------------------------------------------------------------------- |
| [`packages/core/`](./packages/core/README.md)       | `@tupynambalucas-dev/cortex-memory-core` | [`packages/core/AGENTS.md`](./packages/core/AGENTS.md) | Single Source of Truth for TypeScript interfaces and Zod validation schemas.     |
| [`services/api/`](./services/api/README.md)         | `@tupynambalucas-dev/cortex-memory-api`  | [`services/api/AGENTS.md`](./services/api/AGENTS.md)   | Fastify REST API exposing vector search, graph queries, chat sessions, and sync. |
| [`services/mongodb/`](./services/mongodb/README.md) | MongoDB 7.0 (`rs0`)                      | -                                                      | MongoDB 7.0 container packaging and automated replica set/vector index init.     |
| [`services/web/`](./services/web/README.md)         | `@tupynambalucas-dev/cortex-memory-web`  | [`services/web/AGENTS.md`](./services/web/AGENTS.md)   | Feature-Sliced Design web dashboard for graph inspection and search testing.     |

---

## 3. Getting Started

Start the memory subsystem as part of the unified Kubernetes infrastructure stack or validate packages directly:

```bash
# Deploy via Skaffold (Kubernetes development mode)
pnpm infra:dev

# Typecheck and lint all Cortex workspaces
pnpm cortex:typecheck
pnpm cortex:lint
```

- **Memory API**: `http://localhost:3006`
- **Memory Web Dashboard**: `http://localhost:9006`
- **MongoDB Port**: `localhost:27018`

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Subsystem AI agent context router.
- [Cortex Workspace](../README.md): Parent AI Cortex documentation.
