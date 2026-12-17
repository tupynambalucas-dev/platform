<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the renderer bounded context. If you have not read "../AGENTS.md" in this session, stop now and read it using your file-reading tools before proceeding.
  </system-instruction>
</context-hierarchy>

# Bounded Context: renderer

This workspace (`@/renderer`) manages the generic dynamic asset generator and

## Verification Commands (Commands-First)

```bash
pnpm --filter "./renderer" typecheck
pnpm --filter "./renderer" build
```

document compilation engine, responsible for generating custom visual SVG cards and compiling
markdown templates into production-grade documents across the monorepo.

---

## Ubiquitous Language

| Term       | Definition                                                             | Forbidden Synonyms   |
| :--------- | :--------------------------------------------------------------------- | :------------------- |
| `Pipeline` | A registered module executing a single document compilation workflow   | task, job, process   |
| `Renderer` | An engine compiling metadata and templates into SVG or Markdown output | generator, compiler  |
| `Template` | A `.template.*` source file containing interpolation placeholders      | source, layout       |
| `Card`     | A generated SVG file representing a visual GitHub stats visualization  | image, badge, widget |

---

## Local Architecture

- **[src/clients/](./src/clients/)**: API client integrations (e.g.,
  [github.ts](./src/clients/github.ts)) to query the GitHub GraphQL API.
- **[src/config/](./src/config/)**: Environment variable configurations and target constants
  loaded in [env.config.ts](./src/config/env.config.ts).
- **[src/pipelines/](./src/pipelines/)**: Pipeline modules executing single-responsibility asset
  compilation processes. Discovered and loaded dynamically at runtime.
- **[src/renderers/](./src/renderers/)**: Engines compiling metadata into layout templates.
  - [stats-card.ts](./src/renderers/stats-card.ts): Renders user profile metrics into SVG stats
    cards.
- **[src/schemas/](./src/schemas/)**: Zod validation schemas enforcing configuration and API
  payload shape.
  - [env.schema.ts](./src/schemas/env.schema.ts): Environment variable validation schema.
  - [githubstats.schema.ts](./src/schemas/githubstats.schema.ts): Consolidated GitHub stats,
    repository, and language validation schema.
  - [pipeline.schema.ts](./src/schemas/pipeline.schema.ts): Pipeline execution targets and Zod
    validation schemas.
- **`src/pipelines/profile/`**: Domain templates (e.g., `profile.template.md`).
  _Note: SVG stats card templates are loaded from `@repo/studio/assets` under `studio/design/assets/github/cards/`._
- **[src/utils/](./src/utils/)**: Common helpers for compilation and formatting.
  - [glob.ts](./src/utils/glob.ts): Simple glob matcher helper for filtering items.
  - [template-fill.ts](./src/utils/template-fill.ts):
    Custom string interpolation parser for injecting stats into templates.
- **[src/index.ts](./src/index.ts)**: Central coordination entrypoint coordinating data fetching,
  rendering, and pipeline writes.

---

## Active Pipelines

- **`profile.pipeline.ts`**:
  Compiles the root-level developer profile [README.md](../README.md) using the statistics cards
  generated from the GitHub API.

---

## Local Previews Output Layout

When executing `pnpm generate` locally, the compiler creates a unified sandbox for previewing both
themes with absolute fidelity:

- **`generated/cards/`**: Unified directory containing the shared theme-agnostic
  `github-header.svg`, as well as physical `-light.svg` and `-dark.svg` copies of all theme-dependent
  generated cards (including statistics overview and languages).
- **`generated/docs/`**: Subdivided theme directories to view compiled markdown files:
  - **`generated/docs/light/`**: Light-themed `.md` documents, referencing light-themed
    cards and the shared header from `../../cards/`.
  - **`generated/docs/dark/`**: Dark-themed `.md` documents, referencing dark-themed
    cards and the shared header from `../../cards/`.

---

## Code Patterns

- **Registering a New Pipeline**: [references/pipeline.md](./references/pipeline.md)

---

## Workspace Guardrails

1. **TypeScript Implementation**: The rendering and pipeline compilation engine MUST be implemented

See [`README.md`](./README.md) for extended architecture details and runbooks.
