# Cortex Memory Core (`@tupynambalucas-dev/cortex-memory-core`)

Shared TypeScript types, interfaces, Data Transfer Objects (DTOs), and Zod validation schemas for the Cortex Memory Subsystem (`platform/hub/cortex/memory/packages/core`).

---

## 1. Technology Stack

- **Language**: TypeScript
- **Validation**: Zod
- **Build Tool**: `tsc` (TypeScript Compiler)

---

## 2. Package Structure

- **[src/types/](./src/types/)**: Domain interfaces for memory entities, search results, chat sessions, and graph relations.
- **[src/schemas/](./src/schemas/)**: Zod validation schemas for API request payloads and entity structures.
- **[src/index.ts](./src/index.ts)**: Barrel export module exporting all types and schemas.

---

## 3. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/cortex-memory-core build
pnpm --filter @tupynambalucas-dev/cortex-memory-core clean
pnpm --filter @tupynambalucas-dev/cortex-memory-core typecheck
pnpm --filter @tupynambalucas-dev/cortex-memory-core lint
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Cortex Memory Subsystem](../../README.md): Parent subsystem documentation.
