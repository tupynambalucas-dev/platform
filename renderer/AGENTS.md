<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Dynamic Asset Renderer Agent Context Router (`@tupynambalucas-dev/renderer`)

Layer-2 context router for `platform/renderer`, the dynamic SVG card generator and markdown document compilation engine for the `tupynambalucas.dev` ecosystem.

## Verification Commands (Commands-First)

```bash
pnpm renderer:typecheck
pnpm renderer:lint
pnpm renderer:generate
```

## Architectural Boundaries & Ubiquitous Language

- **`Pipeline`**: A registered module under `src/pipelines/` (`conduct/`, `license/`, `readme/`) executing a single document compilation workflow.
- **`Renderer`**: An engine in `src/renderers/` (e.g., `stats-card.ts`) compiling metadata and templates into SVG or Markdown output.
- **`Template`**: A `.template.*` source file containing interpolation placeholders filled via `src/utils/template-fill.ts`.
- **`Card`**: A generated SVG file representing a visual GitHub stats visualization, using design tokens from `@tupynambalucas-dev/studio-assets` and inlined base64 Nunito fonts for GitHub sandbox fidelity.
- **Zod Boundary Validation**: Environment config (`src/schemas/env.schema.ts`), GitHub GraphQL responses (`src/schemas/githubstats.schema.ts`), and pipeline targets (`src/schemas/pipeline.schema.ts`) MUST validate through Zod schemas.

## Bounded Context Navigation

| Layer | Structural Unit    | Context Router                 | Documentation                                        | Responsibility                                                  |
| :---: | :----------------- | :----------------------------- | :--------------------------------------------------- | :-------------------------------------------------------------- |
| **1** | **Platform Root**  | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md)                       | Parent monorepo orchestration and cross-context boundaries.     |
| **2** | **Renderer**       | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)                           | Dynamic SVG card generation and markdown compilation pipelines. |
| **-** | **Pipeline Guide** | -                              | [`references/pipeline.md`](./references/pipeline.md) | Reference guide for registering new rendering pipelines.        |

## Operational & Security Guardrails

- **Strict TypeScript**: Keep all pipelines, clients, and renderers strictly typed with zero implicit `any`.
- **Secret Hygiene**: Never commit `renderer/.env`; keep placeholders in `.env.example` and resolve GitHub API tokens via Infisical Cloud.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Docs & Workspace**: `readme-architect`, `developer-profile-architect`, `pnpm-workspace-architect`.
