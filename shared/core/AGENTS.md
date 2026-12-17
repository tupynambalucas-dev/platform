<context-hierarchy>
  <parent src="../AGENTS.md" type="subsystem-context" />
  <system-instruction>
    AGENT: You are operating inside @tupynambalucas-dev/shared-core (Layer-3 Generic Kernel). Keep this package strictly domain-agnostic, zero-I/O, and compatible with both Cloudflare Workers (Web Crypto API) and Node 22.
  </system-instruction>
</context-hierarchy>

# Generic Kernel (`@tupynambalucas-dev/shared-core`)

Runtime-agnostic foundational primitives shared across `platform/` Bounded Contexts (`crypto`, `security`, and standard API/provider Zod v4 schemas).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/shared-core build
pnpm --filter @tupynambalucas-dev/shared-core test
```

## 1. Commands

```bash
pnpm --filter @tupynambalucas-dev/shared-core build
pnpm --filter @tupynambalucas-dev/shared-core typecheck
pnpm --filter @tupynambalucas-dev/shared-core lint
pnpm --filter @tupynambalucas-dev/shared-core test
```

## 2. Subpath Exports (ISP)

- `@tupynambalucas-dev/shared-core` (barrel)
- `@tupynambalucas-dev/shared-core/crypto`: `bytesToHex`, `timingSafeEqualHex`, `computeHmacSha256Hex`, `verifyHmacSha256` (Web Crypto API)
- `@tupynambalucas-dev/shared-core/turnstile`: `verifyTurnstileToken`, `TurnstileVerifyResponseSchema` (Web Standard `fetch`)
- `@tupynambalucas-dev/shared-core/security`: `redactSecrets`, `stripUnicodeEmojis`, `truncateSafe`
- `@tupynambalucas-dev/shared-core/schemas`: `AppProviderSchema` (`github | gcloud | discord | meta`), `CanonicalAppDriftPointerSchema`, `HealthCheckResponseSchema`, `ApiErrorResponseSchema`

## 3. Non-Inferable Guardrails

- **Zero Domain Models (DDD Concept Polysemy)**: Never move domain-specific schemas from `communications/core`, `corporate/packages/core`, or `hub/cortex/memory/packages/core` into `shared/core`.
- **Zero Node-Only Runtime Imports**: Do not import `node:crypto`, `node:fs`, `process.env`, or vendor SDKs in `src/` (except `*.test.ts`). All runtime code must run natively on Cloudflare Workers V8 isolates and Node 22+.
- **Unidirectional Dependency**: Never import from any sibling Bounded Context (`communications`, `corporate`, `hub`, `renderer`, `tools`).

## 4. Navigation

- [README.md](./README.md): Usage examples and package overview.
- [Parent Shared Context](../AGENTS.md): Subsystem rules and navigation.
