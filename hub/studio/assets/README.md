# Studio Design System & Assets (`@tupynambalucas-dev/studio-assets`)

Publishable brand identity package exporting CSS design system tokens, theme definitions, typography, brand marks, 3D assets, and React SVG icon components (`platform/hub/studio/assets`).

---

## 1. Package Contents

- **[src/tokens/](./src/tokens/)**: CSS variables, color scales, and Tailwind theme configuration.
- **[src/icons/](./src/icons/)**: React SVG icon library.
- **[src/brand/](./src/brand/)**: SVG logos and identity mark source files.
- **[src/fonts/](./src/fonts/)**: Brand typography font assets.
- **[src/images/](./src/images/)**: Web-ready raster imagery.
- **[src/three/](./src/three/)**: 3D scene assets.
- **[src/assets-manifest.json](./src/assets-manifest.json)**: Canonical asset inventory manifest used by `@tupynambalucas-dev/studio-bucket`.

---

## 2. Usage in Monorepo

Import styles and components directly in consuming applications:

```tsx
import { IconGithub } from '@tupynambalucas-dev/studio-assets/icons';
import '@tupynambalucas-dev/studio-assets/theme.css';
```

---

## 3. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/studio-assets typecheck
pnpm --filter @tupynambalucas-dev/studio-assets lint
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Studio Workspace](../README.md): Parent Studio documentation.
