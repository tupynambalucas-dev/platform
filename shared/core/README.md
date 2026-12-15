# Platform Shared Core (`@tupynambalucas-dev/shared-core`)

Runtime-agnostic Generic Kernel providing Web Crypto HMAC-SHA256 verification, secret redaction, Zero-Emoji text sanitization, and strict Zod v4 health/error/provider envelopes across `platform/` Bounded Contexts.

---

## 1. Overview

`@tupynambalucas-dev/shared-core` implements the **Core First Design (`ssot`)** and **Concept Polysemy (`ddd-fsd`)** principles: it hosts exclusively domain-agnostic cross-cutting primitives that run identically on Cloudflare Workers (Web Crypto API) and Node.js 22+, leaving domain Ubiquitous Languages isolated inside each Bounded Context's own `core` package.

---

## 2. Subpath Exports

| Subpath                                     | Exports                                                                                                      | Purpose                                                                                  |
| :------------------------------------------ | :----------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `@tupynambalucas-dev/shared-core`           | Full barrel                                                                                                  | Convenience entrypoint                                                                   |
| `@tupynambalucas-dev/shared-core/crypto`    | `bytesToHex`, `timingSafeEqualHex`, `computeHmacSha256Hex`, `verifyHmacSha256`                               | Constant-time Web Crypto HMAC-SHA256 verification (Meta/GitHub webhooks)                 |
| `@tupynambalucas-dev/shared-core/turnstile` | `verifyTurnstileToken`, `TurnstileVerifyResponseSchema`                                                      | Runtime-agnostic Cloudflare Turnstile server-side `siteverify`                           |
| `@tupynambalucas-dev/shared-core/security`  | `redactSecrets`, `stripUnicodeEmojis`, `truncateSafe`                                                        | Zero-leak log redaction and Zero-Emoji output enforcement                                |
| `@tupynambalucas-dev/shared-core/schemas`   | `AppProviderSchema`, `CanonicalAppDriftPointerSchema`, `HealthCheckResponseSchema`, `ApiErrorResponseSchema` | Canonical multi-provider enum, zero-leakage drift pointer, and strict Edge API envelopes |

---

## 3. Commands

```bash
pnpm --filter @tupynambalucas-dev/shared-core build
pnpm --filter @tupynambalucas-dev/shared-core typecheck
pnpm --filter @tupynambalucas-dev/shared-core lint
pnpm --filter @tupynambalucas-dev/shared-core test
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context and guardrails.
- [CHANGELOG.md](./CHANGELOG.md): Modular package release history.
- [Shared Context](../README.md): Parent subsystem documentation.
