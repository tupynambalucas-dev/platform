# Corporate Instance API (`@tupynambalucas-dev/corporate-api`)

Core Fastify 5 REST API for the Tupynambalucas corporate platform, designed as an **Instance-based Application** supporting containerized single-instance mastery and future multi-tenant SaaS evolution.

---

## 1. Architectural Role

- **Isolation**: Each instance manages its own business logic, database connections, and community-specific workflows.
- **Portability**: Containerized and independently scalable per tenant.
- **Contract-Driven**: Strictly follows data contracts defined in `@tupynambalucas-dev/corporate-core`.

Detailed technical documentation is available in the [Knowledge Base](https://docs.tupynambalucas.dev):

- [Architecture Overview](https://docs.tupynambalucas.dev/docs/explanation/architecture-overview)
- [Style Guide](https://docs.tupynambalucas.dev/docs/reference/styleguide)

---

## 2. Project Structure

The source code follows a domain-driven layered model (`Controller -> Service -> Repository -> Model`):

```text
src/
├── config/           # Global configurations (Env, Queues, Fastify)
├── domains/          # Application Core (Domain Logic)
│   ├── auth/         # Authentication and Session Management
│   ├── cycle/        # Sharing Cycle Management
│   └── product/      # Product Catalog and Ingestion
├── models/           # Mongoose Schemas (Persistence)
├── plugins/          # Fastify Plugins (DB, Security, Registry)
├── scripts/          # Automation Scripts
├── types/            # TypeScript type definitions and interfaces
└── utils/            # Shared Backend Utilities
```

---

## 3. Environment Configuration

Configure variables in the `CORPORATE API` section of `k8s/.env` (template: `k8s/.env.example`) or inject via Infisical CLI:

```properties
# Server
SERVER_PORT=3000
SERVER_HOST=localhost
NODE_ENV=development

# MongoDB (replica set enabled, enforcing canonical 'hubdb' name)
MONGO_URI=mongodb://<YOUR_MONGO_USER>:<YOUR_MONGO_PASSWORD>@localhost:27017/hubdb?authSource=admin&replicaSet=rs0&directConnection=true

# Redis (BullMQ)
REDIS_HOST=localhost
REDIS_PORT=6379

# Auth & Session Secrets
JWT_SECRET=<YOUR_JWT_SECRET>
SESSION_SECRET=<YOUR_SESSION_SECRET>
USER_SESSION_KEY=EloInstance

# Admin Seed
ADMIN_USER_SEED=admin
ADMIN_EMAIL_SEED=<YOUR_ADMIN_EMAIL>
ADMIN_PASS_SEED=<YOUR_ADMIN_PASS>

# External Services
SENTRY_DSN=<YOUR_SENTRY_DSN>
TURNSTILE_SECRET_KEY=<YOUR_TURNSTILE_SECRET_KEY>
```

---

## 4. Operation Scripts

```bash
pnpm --filter @tupynambalucas-dev/corporate-api dev
pnpm --filter @tupynambalucas-dev/corporate-api build
pnpm --filter @tupynambalucas-dev/corporate-api start
pnpm --filter @tupynambalucas-dev/corporate-api typecheck
pnpm --filter @tupynambalucas-dev/corporate-api lint
```

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Corporate Subsystem](../../README.md): Parent bounded context documentation.
