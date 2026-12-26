# Dynamic Asset Renderer (`@tupynambalucas-dev/renderer`)

Generic dynamic asset generator and document compilation engine responsible for generating custom visual SVG cards and compiling markdown templates across the `tupynambalucas.dev` ecosystem (`platform/renderer`).

---

## 1. Directory Layout

- **[src/clients/](./src/clients/)**: API client integrations (e.g., [`github.ts`](./src/clients/github.ts)) for retrieving user stats and repository metrics via GitHub's GraphQL API.
- **[src/config/](./src/config/)**: Environment variable configurations and target constants loaded in [`env.config.ts`](./src/config/env.config.ts).
- **[src/pipelines/](./src/pipelines/)**: Single-responsibility compilation pipelines (`conduct/`, `license/`, `readme/`) discovered and executed at runtime.
- **[src/renderers/](./src/renderers/)**: Engines compiling metadata into layout templates, including [`stats-card.ts`](./src/renderers/stats-card.ts).
- **[src/schemas/](./src/schemas/)**: Zod validation schemas enforcing configuration and API payload shape ([`env.schema.ts`](./src/schemas/env.schema.ts), [`githubstats.schema.ts`](./src/schemas/githubstats.schema.ts), [`pipeline.schema.ts`](./src/schemas/pipeline.schema.ts)).
- **[src/utils/](./src/utils/)**: Shared compilation helpers ([`glob.ts`](./src/utils/glob.ts), [`template-fill.ts`](./src/utils/template-fill.ts)).
- **[src/index.ts](./src/index.ts)**: Central coordination entrypoint orchestrating data fetching, rendering, and pipeline writes.
- **[references/pipeline.md](./references/pipeline.md)**: Reference guide for registering new pipelines.

---

## 2. Technical Features

1. **Extensible Pipeline Architecture**: Independent pipelines under `src/pipelines/` define template sources and output targets, allowing concurrent compilation of developer profiles, conduct/license docs, and README templates.
2. **Sandbox-Proof Vector Branding**: Base64-encodes the variable **Nunito** font file as an inlined `@font-face` inside SVG templates to preserve typography fidelity under GitHub's strict image sandbox.
3. **Native Design System Binding**: Resolves colors and typography tokens directly from `@tupynambalucas-dev/studio-assets`.

---

## 3. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/renderer clean
pnpm --filter @tupynambalucas-dev/renderer generate
pnpm --filter @tupynambalucas-dev/renderer typecheck
pnpm --filter @tupynambalucas-dev/renderer lint
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for the Renderer.
- [Platform Root](../README.md): Parent monorepo documentation.
