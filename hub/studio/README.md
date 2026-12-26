# Design Studio Workspace (`platform/hub/studio`)

The `hub/studio/` directory houses brand identity management, design system tokens, Cloudflare R2 asset synchronization pipelines, the Zero Trust Studio Assets Manager, and self-hosted collaborative design infrastructure for the `tupynambalucas.dev` monorepo.

---

## 1. Technology Stack

- **Design System & Tokens**: CSS variables, TypeScript token definitions, React SVG icons (`@tupynambalucas-dev/studio-assets`)
- **Asset Storage & Sync**: Cloudflare R2, `@tupynambalucas-dev/studio-bucket`, `@tupynambalucas-dev/studio-manager`
- **Collaborative Design Engine**: Penpot v2 (Frontend, Backend, Exporter, Valkey, Aide AI Assistant)
- **Collaborative Notes**: Memos
- **Orchestration**: Kubernetes, Kustomize, Skaffold ([`platform/k8s/`](../../k8s/README.md))

---

## 2. Directory Overview

| Unit                              | Workspace / Role                     | Agent Context                              | Responsibility                                                                                   |
| :-------------------------------- | :----------------------------------- | :----------------------------------------- | :----------------------------------------------------------------------------------------------- |
| [`assets/`](./assets/README.md)   | `@tupynambalucas-dev/studio-assets`  | [`assets/AGENTS.md`](./assets/AGENTS.md)   | Brand identity, CSS design tokens, React SVG icons, and asset manifest.                          |
| [`bucket/`](./bucket/README.md)   | `@tupynambalucas-dev/studio-bucket`  | [`bucket/AGENTS.md`](./bucket/AGENTS.md)   | Content-addressed Cloudflare R2 asset synchronization CLI (`studio-sync`).                       |
| [`manager/`](./manager/README.md) | `@tupynambalucas-dev/studio-manager` | [`manager/AGENTS.md`](./manager/AGENTS.md) | Zero Trust Cloudflare Worker + React 19 UI (`https://studio.tupynambalucas.dev`).                |
| [`penpot/`](./penpot/README.md)   | `platform/hub/studio/penpot`         | [`penpot/AGENTS.md`](./penpot/AGENTS.md)   | Container build definitions for Penpot v2 (`frontend`, `backend`, `exporter`, `aide`, `valkey`). |
| [`memos/`](./memos/README.md)     | `platform/hub/studio/memos`          | [`memos/AGENTS.md`](./memos/AGENTS.md)     | Container build definition for the Memos self-hosted note-taking service.                        |
| [`creative/`](./creative/)        | Private Creative Sources             | -                                          | Raw creative design files (`.psd`, `.ai`, `.blend`) synced to private R2 storage.                |

---

## 3. Service Infrastructure

Studio services (Penpot and Memos) run on Kubernetes via Skaffold as part of the unified Hub stack defined in [`platform/k8s/`](../../k8s/README.md):

```bash
# Deploy the full stack including Studio services via Skaffold
pnpm infra:dev

# Tear down all local cluster resources
pnpm infra:delete
```

---

## 4. Key Scripts

| Command                 | Description                                                        |
| :---------------------- | :----------------------------------------------------------------- |
| `pnpm infra:dev`        | Deploys the full stack including Studio services via Skaffold.     |
| `pnpm infra:delete`     | Tears down all cluster resources including Studio deployments.     |
| `pnpm studio:bucket`    | Runs the Cloudflare R2 asset synchronization CLI.                  |
| `pnpm studio:typecheck` | Validates TypeScript compilation across studio packages.           |
| `pnpm studio:lint`      | Validates code standards and linting rules across studio packages. |

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Layer-2 AI agent context router for Studio.
- [Hub Workspace](../README.md): Parent internal Hub documentation.
