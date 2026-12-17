<context-hierarchy>
  <parent src="../AGENTS.md" type="subsystem-rules" />
  <system-instruction>
    AGENT: You are operating in the communications-core Shared Kernel (Layer 3). If you have not read "../AGENTS.md" in this session, stop now and read it using your file-reading tools before proceeding.
  </system-instruction>
</context-hierarchy>

# Package: `@tupynambalucas-dev/communications-core` (`tupynambalucas.dev`)

Pure TypeScript Shared Kernel (zero I/O, runtime-agnostic) providing Zod v4 Single Source of Truth (SSOT) schemas, corporate email constants, and deterministic Discord payload sanitizers for `tupynambalucas.dev`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-core build
pnpm --filter @tupynambalucas-dev/communications-core typecheck
```

## Invariants

- **Zero I/O**: This package MUST NEVER call `fetch`, read `process.env`, or import Node-only or Cloudflare-only runtime APIs.
- **Zod v4 SSOT**: All request payloads, email envelopes, platform alerts, and zero-leakage app drift pointers MUST be validated through schemas exported from `src/schemas/`.
- **Zero-Leakage App Drift Schema**: `AppDriftPointerAlertSchema` MUST reject or omit raw diff values, permissions, scopes, or secret strings; only pointer metadata and an authenticated `https://identity-portal.tupynambalucas.dev/apps/<slug>/drift` URL are permitted.
- **Discord Safety**: `sanitizeDiscordPayload()` MUST guarantee non-empty `field.name` and `field.value`, enforce Discord character ceilings (`256 / 1024 / 4096 / 6000`), and default `allowed_mentions` to `{ parse: [] }`.
