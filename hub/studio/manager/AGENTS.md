<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in @tupynambalucas-dev/studio-manager (platform/hub/studio/manager). If you have not read "../../../AGENTS.md" and "../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Studio Assets Manager Agent Context Router (`@tupynambalucas-dev/studio-manager`)

Layer-3 context router for `@tupynambalucas-dev/studio-manager`, the Zero Trust Cloudflare Worker + React 19 + Tailwind v4 UI (`tupynambalucas-hub-studio-manager` -> `https://studio.tupynambalucas.dev`) managing dual R2 buckets (`STUDIO_ASSETS` and `STUDIO_CREATIVE`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-manager test
pnpm --filter @tupynambalucas-dev/studio-manager typecheck
pnpm --filter @tupynambalucas-dev/studio-manager build
```

## Navigation & Entrypoints

| Structural Unit   | Path                                 | Responsibility                                                                        |
| :---------------- | :----------------------------------- | :------------------------------------------------------------------------------------ |
| **Package Docs**  | [`README.md`](./README.md)           | Endpoints, Cloudflare Access setup, and deployment runbook.                           |
| **Worker Config** | [`wrangler.jsonc`](./wrangler.jsonc) | Dual R2 bindings (`STUDIO_ASSETS`, `STUDIO_CREATIVE`) and Static Assets (`web/dist`). |
| **Worker API**    | [`src/`](./src/)                     | RS256 JWKS Access JWT verifier, R2 upload/download/rename/delete, SHA-256 dedup.      |
| **React 19 UI**   | [`web/`](./web/)                     | Drag-and-drop asset manager built with Vite + Tailwind v4.                            |

## Operational & Security Guardrails

- NEVER disable `verifyCloudflareAccessJwt` in production or expose `tupynambalucas-studio-creative` on any public domain.
- Keep `CLOUDFLARE_STUDIO_MANAGER_API_TOKEN` scoped strictly to `tupynambalucas-hub-studio-manager` (`ci-platform-hub-studio-deploy`).

## Required Skills

- `wrangler`, `workers-best-practices`, `cloudflare-one`, `modern-web-guidance`.
