<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Studio Bounded Context Agent Context Router (`platform/hub/studio`)

Layer-2 context router for visual brand identity, CSS design tokens, R2 CDN sync (`cdn.tupynambalucas.dev`), Zero Trust Studio Assets Manager (`studio.tupynambalucas.dev`), and self-hosted design tools (`penpot/`, `memos/`).

## Verification Commands (Commands-First)

```bash
pnpm studio:typecheck
pnpm studio:lint
pnpm --filter @tupynambalucas-dev/studio-manager test
pnpm --filter @tupynambalucas-dev/studio-bucket test
```

## Architectural Boundaries & Ubiquitous Language

- **Dual-Bucket Separation**: `tupynambalucas-studio-assets` serves public CDN assets on `https://cdn.tupynambalucas.dev`; `tupynambalucas-studio-creative` stores raw creative sources (`.psd`, `.ai`, `.blend`) from `creative/` with zero public access.
- **Asset Publishing vs. Sync**: `@tupynambalucas-dev/studio-assets` publishes CSS tokens and React icons to GitHub Packages; `@tupynambalucas-dev/studio-bucket` syncs binary assets to R2; `@tupynambalucas-dev/studio-manager` provides the Zero Trust edge management UI.
- **Containerized Tools**: `penpot/` and `memos/` hold multi-stage container definitions orchestrated in the `studio` Kubernetes namespace via `platform/k8s/`.

## Bounded Context Navigation

| Layer | Structural Unit                 | Context Router                             | Documentation                              | Responsibility                                                               |
| :---: | :------------------------------ | :----------------------------------------- | :----------------------------------------- | :--------------------------------------------------------------------------- |
| **2** | **Studio Root**                 | [`AGENTS.md`](./AGENTS.md)                 | [`README.md`](./README.md)                 | Brand identity, R2 bucket topology, and Studio service routing.              |
| **3** | **Studio Assets (`assets/`)**   | [`assets/AGENTS.md`](./assets/AGENTS.md)   | [`assets/README.md`](./assets/README.md)   | Publishable `@tupynambalucas-dev/studio-assets` tokens, SVGs, and icons.     |
| **3** | **Studio Bucket (`bucket/`)**   | [`bucket/AGENTS.md`](./bucket/AGENTS.md)   | [`bucket/README.md`](./bucket/README.md)   | Content-addressed SHA-256 R2 sync CLI (`studio-sync` `push`/`pull`/`audit`). |
| **3** | **Studio Manager (`manager/`)** | [`manager/AGENTS.md`](./manager/AGENTS.md) | [`manager/README.md`](./manager/README.md) | Zero Trust Cloudflare Worker + React 19 UI (`studio.tupynambalucas.dev`).    |
| **3** | **Penpot (`penpot/`)**          | [`penpot/AGENTS.md`](./penpot/AGENTS.md)   | [`penpot/README.md`](./penpot/README.md)   | Self-hosted Penpot v2 container definitions.                                 |
| **3** | **Memos (`memos/`)**            | [`memos/AGENTS.md`](./memos/AGENTS.md)     | [`memos/README.md`](./memos/README.md)     | Self-hosted Memos container definition.                                      |

## Operational & Security Guardrails

- **Strict Creative Privacy**: NEVER bind `tupynambalucas-studio-creative` to a public custom domain or commit raw creative secrets.
- **Zero Trust Access**: `studio.tupynambalucas.dev` MUST remain dual-protected by Cloudflare Access and server-side RS256 JWKS verification (`Cf-Access-Jwt-Assertion`).

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Cloudflare & Web**: `wrangler`, `workers-best-practices`, `cloudflare-one`, `modern-web-guidance`.
- **Workspace & Docs**: `pnpm-workspace-architect`, `readme-architect`, `release-please-operator`.
