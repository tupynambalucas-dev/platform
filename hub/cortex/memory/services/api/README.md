# Cortex Memory Fastify API (`@tupynambalucas-dev/cortex-memory-api`)

Fastify 5 REST API backend service for semantic vector search, knowledge graph traversal, document ingestion, and episodic memory persistence (`platform/hub/cortex/memory/services/api`).

---

## 1. Technology Stack

- **Runtime**: Node.js 22, TypeScript
- **Framework**: Fastify 5
- **Database**: MongoDB 7.0 (Replica Set `rs0`), Mongoose ODM
- **Validation**: Zod via `@tupynambalucas-dev/cortex-memory-core`
- **Port**: `3006`

---

## 2. Service Architecture

```text
services/api/src/
├── config/             # Environment configuration (PORT, HOST, MONGODB_URI)
├── domains/
│   ├── chat/           # Episodic chat history and session persistence
│   ├── graph/          # Knowledge graph nodes and relations
│   ├── ingestion/      # Document parser and auto-sync engine
│   └── search/         # MongoDB $vectorSearch RAG pipeline
├── models/             # Mongoose schemas (Entity, ChatHistory, Relation)
├── plugins/            # Fastify plugins (API routing, Mongoose, Service Registry)
└── types/              # Fastify type augmentations
```

---

## 3. REST Endpoints

All endpoints are prefixed under `/api/memory`:

- `POST /api/memory/search`: Executes semantic vector search against indexed knowledge.
- `POST /api/memory/chat`: Stores episodic conversation turns and retrieves session history.
- `GET /api/memory/graph`: Returns graph nodes and relational links for visualization.
- `POST /api/memory/ingestion/sync`: Triggers manual synchronization of documentation files.

---

## 4. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/cortex-memory-api dev
pnpm --filter @tupynambalucas-dev/cortex-memory-api build
pnpm --filter @tupynambalucas-dev/cortex-memory-api start
pnpm --filter @tupynambalucas-dev/cortex-memory-api typecheck
pnpm --filter @tupynambalucas-dev/cortex-memory-api lint
```

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Cortex Memory Subsystem](../../README.md): Parent subsystem documentation.
