<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Communications Core Agent Context Router (`@tupynambalucas-dev/communications-core`)

Layer-3 context router for the pure TypeScript Shared Kernel (`zero I/O`, runtime-agnostic) providing Zod v4 Single Source of Truth (SSOT) schemas, corporate email constants, and deterministic Discord payload sanitizers for `tupynambalucas.dev`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-core build
pnpm --filter @tupynambalucas-dev/communications-core typecheck
pnpm --filter @tupynambalucas-dev/communications-core lint
```

## Architectural Boundaries & Ubiquitous Language

- **Zero I/O Invariant**: Never call `fetch`, read `process.env`, or import Node-only or Cloudflare-only runtime APIs.
- **Zod v4 SSOT**: All request payloads, email envelopes, platform alerts, and zero-leakage app drift pointers MUST be validated through schemas exported from `src/schemas/`.
- **ISP Subpath Exports**: Maintain clean subpath boundaries (`./mailing`, `./notifications`, `./discord`, `./meta`) so downstream Workers import only their required contracts.

## Navigation Table

| Layer | Structural Unit         | Context Router                 | Documentation                  | Responsibility                                                |
| :---: | :---------------------- | :----------------------------- | :----------------------------- | :------------------------------------------------------------ |
| **2** | **Communications Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent edge communications subsystem router and email matrix. |
| **3** | **Core Package**        | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Pure Zod v4 schemas, `CORPORATE_EMAILS`, and sanitizers.      |

## Operational & Security Guardrails

- **Zero-Leakage App Drift Schema**: `AppDriftPointerAlertSchema` MUST reject or omit raw diff values, permissions, scopes, or secret strings; only pointer metadata and an authenticated `https://identity-portal.tupynambalucas.dev/apps/<slug>/drift` URL are permitted.
- **Discord Payload Safety**: `sanitizeDiscordPayload()` MUST guarantee non-empty `field.name` and `field.value`, enforce Discord character ceilings (`256 / 1024 / 4096 / 6000`), and default `allowed_mentions` to `{ parse: [] }`.

## Required Skills

- **Communications & Repo**: `edge-notifications-operator`, `pnpm-workspace-architect`, `tsconfig-project-refs`.
