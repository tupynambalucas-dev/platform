<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Corporate API Agent Context Router (`@tupynambalucas-dev/corporate-api`)

Layer-3 context router for the Fastify 5 REST API powering corporate and community-instance operations with Mongoose, Redis/BullMQ, and Cloudflare Turnstile.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/corporate-api build
pnpm --filter @tupynambalucas-dev/corporate-api typecheck
pnpm --filter @tupynambalucas-dev/corporate-api lint
```

## Architectural Boundaries & Ubiquitous Language

- **Strict Layered Flow**: Every endpoint workflow MUST follow `Controller (Validation/Routing) -> Service (Business Logic) -> Repository (Persistence) -> Model (Mongoose)`.
- **Dependency Injection**: Repositories abstract database access and MUST receive the Mongoose `Model<T>` via constructor injection; avoid business logic inside Mongoose models.
- **Zod Type Provider**: Controllers validate routes and payloads using Zod schemas from `@tupynambalucas-dev/corporate-core` via `fastify-type-provider-zod`.
- **Canonical DB & Idempotent Seeding**: `src/plugins/mongoosePlugin.ts` overrides the connection URI path to `/hubdb`; `src/plugins/seedPlugin.ts` MUST remain idempotent using `$setOnInsert`.

## Navigation Table

| Layer | Structural Unit    | Context Router                       | Documentation                        | Responsibility                                                   |
| :---: | :----------------- | :----------------------------------- | :----------------------------------- | :--------------------------------------------------------------- |
| **2** | **Corporate Root** | [`../../AGENTS.md`](../../AGENTS.md) | [`../../README.md`](../../README.md) | Parent Corporate bounded context router.                         |
| **3** | **Corporate API**  | [`AGENTS.md`](./AGENTS.md)           | [`README.md`](./README.md)           | Fastify 5 domains (`auth`, `product`, `cycle`), plugins, models. |

## Operational & Security Guardrails

- **Turnstile Verification**: Authenticated routes (e.g., `/api/auth/login`) MUST perform server-side verification against Cloudflare's `siteverify` endpoint.
- **Anti-Enumeration**: Never leak user existence. Return a generic `INVALID_CREDENTIALS` error code for both username and password failures, using constant-time password comparisons.
- **Secret Hygiene**: Never commit `.env` files; resolve credentials via Infisical Cloud or local `k8s/.env` cloned from `k8s/.env.example`.

## Required Skills

- **Security & Secrets**: `turnstile-spin`, `infisical-vault-operator`, `env-template-architect`.
- **Workspace**: `pnpm-workspace-architect`, `tsconfig-project-refs`.
