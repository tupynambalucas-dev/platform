<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Platform Shared Core Agent Context Router (`@tupynambalucas-dev/shared-core`)

Layer-3 context router for the runtime-agnostic Generic Kernel providing Web Crypto HMAC-SHA256 verification, Cloudflare Turnstile siteverify, secret redaction, Zero-Emoji sanitization, and strict Zod v4 health/error/provider schemas.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/shared-core build
pnpm --filter @tupynambalucas-dev/shared-core typecheck
pnpm --filter @tupynambalucas-dev/shared-core lint
pnpm --filter @tupynambalucas-dev/shared-core test
```

## Architectural Boundaries & Ubiquitous Language

- **ISP Subpath Exports**: Expose clean subpath boundaries: barrel (`@tupynambalucas-dev/shared-core`), `./crypto` (Web Crypto HMAC-SHA256 & constant-time hex compare), `./turnstile` (Web Standard `fetch` siteverify), `./security` (`redactSecrets`, `stripUnicodeEmojis`, `truncateSafe`), and `./schemas` (`AppProviderSchema`, `CanonicalAppDriftPointerSchema`, `HealthCheckResponseSchema`, `ApiErrorResponseSchema`).
- **DDD Concept Polysemy**: Never move domain-specific schemas from `communications/core`, `corporate/packages/core`, or `hub/cortex/memory/packages/core` into `shared/core`.

## Navigation Table

| Layer | Structural Unit | Context Router                 | Documentation                  | Responsibility                                                 |
| :---: | :-------------- | :----------------------------- | :----------------------------- | :------------------------------------------------------------- |
| **2** | **Shared Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Shared Kernel bounded context router.                   |
| **3** | **Shared Core** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Runtime-agnostic crypto, security, Turnstile, and Zod schemas. |

## Operational & Security Guardrails

- **Zero Node-Only Runtime Imports**: Never import `node:crypto`, `node:fs`, `process.env`, or vendor SDKs in `src/` (except `*.test.ts`). All runtime code MUST execute natively on Cloudflare Workers V8 isolates and Node 22+.
- **Unidirectional Dependency**: Never import from any sibling Bounded Context (`communications`, `corporate`, `hub`, `renderer`, `tools`).

## Required Skills

- **Workspace & Release**: `pnpm-workspace-architect`, `tsconfig-project-refs`, `release-please-operator`.
