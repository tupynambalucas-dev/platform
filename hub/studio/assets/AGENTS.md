<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Studio Assets Package Agent Context Router (`@tupynambalucas-dev/studio-assets`)

Layer-3 context router for `@tupynambalucas-dev/studio-assets`, the publishable brand assets, CSS design tokens (`tokens.css`, `theme.css`), and React SVG icons package distributed via GitHub Packages and mirrored to the `tupynambalucas-studio-assets` R2 CDN.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-assets typecheck
pnpm --filter @tupynambalucas-dev/studio-assets lint
```

## Architectural Boundaries & Ubiquitous Language

- **Published Package Contract**: Export public CSS tokens, themes, logos, and icons via `package.json` subpath exports (`./tokens.css`, `./theme.css`, `./logos/*`, `./icons`) with `publishConfig.registry` targeting `https://npm.pkg.github.com`.
- **Asset Inventory SSOT**: Maintain `src/assets-manifest.json` in sync with `src/{brand,fonts,icons,images,renderer,three,tokens}/` so `@tupynambalucas-dev/studio-bucket` syncs deterministically.

## Navigation Table

| Layer | Structural Unit   | Context Router                 | Documentation                  | Responsibility                                                      |
| :---: | :---------------- | :----------------------------- | :----------------------------- | :------------------------------------------------------------------ |
| **2** | **Studio Root**   | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Studio bounded context router.                               |
| **3** | **Studio Assets** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Token taxonomy, brand SVGs, icons, and GitHub Packages consumption. |

## Operational & Security Guardrails

- **Backward Compatibility**: Preserve existing subpath exports consumed by `docs` and `corporate` workspaces; follow SemVer for any breaking token rename.
- **No Raw Creative Sources**: Never place raw `.psd`, `.ai`, or `.blend` files here; keep them in `../creative/` synced to private `tupynambalucas-studio-creative`.

## Required Skills

- **Workspace & Release**: `readme-architect`, `pnpm-workspace-architect`, `release-please-operator`.
