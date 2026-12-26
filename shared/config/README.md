# Shared Configuration (`@tupynambalucas-dev/shared-config`)

Single Source of Truth (SSOT) for `tupynambalucas.dev` project metadata, global Prettier formatting rules, and base TypeScript compilation configurations (`platform/shared/config`).

---

## 1. Features

- **Project Metadata**: Managed in `project.config.json`, defining brand names, domains, and repository locations.
- **Formatting**: Managed in `prettierrc.json` and [`.prettierignore`](./.prettierignore), consumed across the monorepo.
- **TypeScript**: Managed in `tsconfig.base.json` for shared compiler standards.

---

## 2. Project Configuration

`project.config.json` is consumed by UI workspaces, documentation tooling, and provisioning scripts:

```json
{
  "PROJECT_NAME": "...",
  "PROJECT_DOMAIN": "...",
  "GITHUB_ORG": "...",
  "GITHUB_REPO": "..."
}
```

---

## 3. Architectural Role

This package is strictly foundational and devoid of cross-workspace dependencies, keeping the monorepo clean and template-reusable without hardcoded brand identifiers scattered across services.

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Shared Context](../README.md): Parent subsystem documentation.
