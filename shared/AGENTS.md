<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Shared Kernel Agent Context Router (`platform/shared`)

Layer-2 context router for `platform/shared`, hosting foundational cross-workspace configuration presets (`config/`), the runtime-agnostic Generic Kernel (`core/`), and shared Git lifecycle scripts (`git/`).

## Verification Commands (Commands-First)

```bash
pnpm shared:typecheck
pnpm shared:lint
pnpm --filter @tupynambalucas-dev/shared-core test
```

## Architectural Boundaries & Ubiquitous Language

- **`Config`**: Centralized pure-JSON project metadata, Prettier rules, and base TypeScript configuration (`@tupynambalucas-dev/shared-config`).
- **`Core`**: Published Language Generic Kernel (`@tupynambalucas-dev/shared-core`) providing Web Crypto HMAC-SHA256, Turnstile verification, secret redaction, Zero-Emoji sanitization, and strict Zod v4 envelopes.
- **`Hook`**: Cross-platform TypeScript Git lifecycle scripts (`@tupynambalucas-dev/shared-git`).
- **Unidirectional Dependency**: Packages under `shared/` MUST NEVER import from any sibling Bounded Context (`communications`, `corporate`, `hub`, `k8s`, `renderer`, `tools`).

## Bounded Context Navigation

| Layer | Structural Unit   | Context Router                           | Documentation                            | Responsibility                                                               |
| :---: | :---------------- | :--------------------------------------- | :--------------------------------------- | :--------------------------------------------------------------------------- |
| **2** | **Shared Root**   | [`AGENTS.md`](./AGENTS.md)               | [`README.md`](./README.md)               | Published Language and shared kernel governance.                             |
| **3** | **Shared Config** | [`config/AGENTS.md`](./config/AGENTS.md) | [`config/README.md`](./config/README.md) | Global Prettier, TypeScript base configs, and `project.config.json`.         |
| **3** | **Shared Core**   | [`core/AGENTS.md`](./core/AGENTS.md)     | [`core/README.md`](./core/README.md)     | Web Crypto, Turnstile, security sanitizers, and Zod v4 API/provider schemas. |
| **3** | **Shared Git**    | [`git/AGENTS.md`](./git/AGENTS.md)       | [`git/README.md`](./git/README.md)       | Cross-platform TypeScript Git lifecycle hook scripts.                        |

## Operational & Security Guardrails

- **Zero Domain Pollution**: Never move domain-specific entities from `communications/`, `corporate/`, or `hub/` into `shared/`.
- **Backward Compatibility**: `@tupynambalucas-dev/shared-core` and `@tupynambalucas-dev/shared-config` are published to GitHub Packages; follow SemVer for all export changes.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Workspace & Release**: `pnpm-workspace-architect`, `tsconfig-project-refs`, `release-please-operator`, `package-publish-operator`.
