# Corporate Core Contract Library (`@tupynambalucas-dev/corporate-core`)

This package plays the fundamental role of **Single Source of Truth (SSOT)** for the corporate and community-based instances of the Tupynambalucas architecture. It centralizes data contracts, validation logic, locales, and shared constants used by `@tupynambalucas-dev/corporate-api` and `@tupynambalucas-dev/corporate-web`.

---

## 1. Architectural Role

The shared library ensures architectural consistency across corporate instance services:

- **Unified Validation**: Provides Zod schemas specifically for `@tupynambalucas-dev/corporate-api` and `@tupynambalucas-dev/corporate-web`.
- **Type Safety**: Inferred TypeScript types (`z.infer<>`) prevent model drift between the backend API and the management/shop web client.
- **Logical Separation**: Keeps domain contracts decoupled from server, database, or browser runtimes.

---

## 2. Directory Layout

- **[src/schemas/](./src/schemas/)**: Central Zod schema definitions for request validation and type safety (`auth`, `cycle`, `product`, `user`).
- **[src/locales/](./src/locales/)**: Shared localization strings (`pt-br.ts`).
- **[src/constants.ts](./src/constants.ts)**: Shared configurations and fixed domain values.
- **[src/index.ts](./src/index.ts)**: Main entrypoint exporting public schemas, inferred types, locales, and constants.

---

## 3. Core Responsibilities

1. **Validation Schemas (Zod)**: Definitions for `User`, `Product`, `Cycle`, and `Auth` entities ensuring unified validation for API payloads and frontend forms.
2. **TypeScript Typing**: Static types inferred from Zod schemas (`z.infer<>`) preventing drift between API and Web.
3. **Global Constants**: Shared configurations and fixed values (e.g., Cycle status codes).

Detailed technical documentation is available in the [Knowledge Base](https://docs.tupynambalucas.dev):

- [Architecture Overview](https://docs.tupynambalucas.dev/docs/explanation/architecture-overview)
- [Style Guide](https://docs.tupynambalucas.dev/docs/reference/styleguide)

---

## 4. Development Flow & Commands

To update data contracts, edit schemas in `src/schemas/`, compile to propagate types, and resolve any downstream TypeScript drift:

```bash
pnpm --filter @tupynambalucas-dev/corporate-core build
pnpm --filter @tupynambalucas-dev/corporate-core dev
pnpm --filter @tupynambalucas-dev/corporate-core typecheck
pnpm --filter @tupynambalucas-dev/corporate-core lint
pnpm --filter @tupynambalucas-dev/corporate-core clean
```

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Corporate Subsystem](../../README.md): Parent bounded context documentation.
