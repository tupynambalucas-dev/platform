# Tupynambalucas Corporate Products (`platform/corporate`)

The Corporate workspace contains the public-facing applications, REST API, and shared domain contracts for the `tupynambalucas.dev` ecosystem.

---

## 1. Architecture

This context is organized into three isolated Layer-3 packages:

| Package                                       | Workspace Name                       | Agent Context                                          | Responsibility                                                                |
| :-------------------------------------------- | :----------------------------------- | :----------------------------------------------------- | :---------------------------------------------------------------------------- |
| [`packages/core/`](./packages/core/README.md) | `@tupynambalucas-dev/corporate-core` | [`packages/core/AGENTS.md`](./packages/core/AGENTS.md) | Single Source of Truth (SSOT) Zod validation schemas, locales, and constants. |
| [`services/api/`](./services/api/README.md)   | `@tupynambalucas-dev/corporate-api`  | [`services/api/AGENTS.md`](./services/api/AGENTS.md)   | High-performance Fastify 5 backend REST API with MongoDB and Redis.           |
| [`services/web/`](./services/web/README.md)   | `@tupynambalucas-dev/corporate-web`  | [`services/web/AGENTS.md`](./services/web/AGENTS.md)   | Main public website and user interfaces built with React 19 and Vite.         |

These applications are isolated from internal team tools (which reside in the `hub/` workspace) to ensure security and independent scaling.

---

## 2. Development

The Corporate services can run locally with hot-reload via pnpm or be orchestrated via Skaffold on a dedicated local cluster (`k3d-corporate`).

```bash
# Run Corporate API (port 3000) and Web (port 5173) locally
pnpm corporate:dev

# Build, typecheck, and lint all corporate packages
pnpm corporate:build
pnpm corporate:typecheck
pnpm corporate:lint

# Or deploy to local k3d-corporate cluster via Skaffold
cd ../k8s
skaffold dev -f skaffold.corporate.yaml
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for the Corporate domain.
- [Platform Root](../README.md): Parent monorepo documentation.
