<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Studio Assets Manager Agent Context Router (`@tupynambalucas-dev/studio-manager`)

Layer-3 context router for `@tupynambalucas-dev/studio-manager`, the Zero Trust Cloudflare Worker + React 19 + Tailwind v4 UI (`tupynambalucas-hub-studio-manager` -> `https://studio.tupynambalucas.dev`) managing dual R2 buckets (`STUDIO_ASSETS` and `STUDIO_CREATIVE`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-manager test
pnpm --filter @tupynambalucas-dev/studio-manager typecheck
pnpm --filter @tupynambalucas-dev/studio-manager lint
pnpm --filter @tupynambalucas-dev/studio-manager build
```

## Architectural Boundaries & Ubiquitous Language

- **Dual R2 Bindings**: `wrangler.jsonc` binds `STUDIO_ASSETS` (public CDN) and `STUDIO_CREATIVE` (strictly private raw sources) alongside Static Assets (`web/dist`).
- **Worker API (`src/`)**: Handles RS256 JWKS Access JWT verification, R2 upload/download/rename/delete routes, and SHA-256 deduplication.
- **React 19 UI (`web/`)**: Vite + Tailwind v4 drag-and-drop asset management interface compiled into static assets served by the Worker.

## Navigation Table

| Layer | Structural Unit    | Context Router                 | Documentation                  | Responsibility                                                                       |
| :---: | :----------------- | :----------------------------- | :----------------------------- | :----------------------------------------------------------------------------------- |
| **2** | **Studio Root**    | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Studio bounded context router.                                                |
| **3** | **Studio Manager** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Zero Trust Worker API (`src/`), React 19 UI (`web/`), and `wrangler.jsonc` bindings. |

## Operational & Security Guardrails

- **Mandatory JWT Verification**: NEVER disable `verifyCloudflareAccessJwt` in production or expose `tupynambalucas-studio-creative` on any public domain.
- **Scoped Deploy Token**: Keep `CLOUDFLARE_STUDIO_MANAGER_API_TOKEN` scoped strictly to `tupynambalucas-hub-studio-manager` (`ci-platform-hub-studio-deploy`).

## Required Skills

- **Cloudflare & Web**: `wrangler`, `workers-best-practices`, `cloudflare-one`, `modern-web-guidance`.
