<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in @tupynambalucas-dev/studio-assets (platform/hub/studio/assets). If you have not read "../../../AGENTS.md" and "../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Studio Assets Package Agent Context Router (`@tupynambalucas-dev/studio-assets`)

Layer-3 context router for `@tupynambalucas-dev/studio-assets`, the publishable brand assets, CSS design tokens (`tokens.css`, `theme.css`), and React SVG icons package distributed via GitHub Packages and mirrored to `tupynambalucas-studio-assets` R2 CDN.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-assets typecheck
pnpm --filter @tupynambalucas-dev/studio-assets lint
```

## Navigation & Exports

| Structural Unit   | Path                             | Responsibility                                                                  |
| :---------------- | :------------------------------- | :------------------------------------------------------------------------------ |
| **Package Docs**  | [`README.md`](./README.md)       | Token taxonomy, logo variants, and GitHub Packages consumption.                 |
| **Manifest**      | [`package.json`](./package.json) | Public subpath exports (`./tokens.css`, `./theme.css`, `./logos/*`, `./icons`). |
| **Source Assets** | [`src/`](./src/)                 | Brand SVGs, CSS variables, fonts, and manifest declarations.                    |

## Operational Guardrails

- Keep `publishConfig.registry` pointed to `https://npm.pkg.github.com` and maintain backward-compatible subpath exports for `docs` and `corporate` consumers.
- Never place raw creative source files (`.psd`, `.ai`, `.blend`) here; keep them in `../creative/` synced to private `tupynambalucas-studio-creative`.

## Required Skills

- `readme-architect`, `pnpm-workspace-architect`, `release-please-operator`.
