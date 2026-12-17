<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the shared bounded context. If you have not read "../AGENTS.md" in this session, stop now and read it using your file-reading tools before proceeding.
  </system-instruction>
</context-hierarchy>

# Bounded Context: shared

This file defines the domain rules, architecture, and workspace navigation for the Shared bounded context in the tupynambalucas.dev monorepo. This bounded context holds cross-workspace utilities, configurations, and Git hooks.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./shared/*" build
pnpm --filter "./shared/*" typecheck
```

---

## 1. Bounded Context Navigation

- **[config/](./config/AGENTS.md)**: Global formatting, TypeScript configuration, and project constants.
- **[core/](./core/AGENTS.md)**: Generic Kernel (`@tupynambalucas-dev/shared-core`) providing Web Crypto HMAC-SHA256 verification, secret redaction, Zero-Emoji sanitization, and strict Zod v4 health/error/provider schemas.
- **[git/](./git/AGENTS.md)**: Git lifecycle hooks and commit scripts.

---

## 2. Ubiquitous Language

The following terms MUST be used in all code, variables, schemas, comments, and documentation within this bounded context. Using synonyms or informal alternatives is forbidden.

| Term   | Definition                   | Forbidden Synonyms |
| :----- | :--------------------------- | :----------------- |
| Config | Centralized project settings | setup, variables   |
| Hook   | Git lifecycle script         | trigger, event     |

---

## 3. Bounded Context Architecture

`mermaid
flowchart TD
    direction TD
    A["Shared Context"] --> B["config/"]
    A --> C["git/"]
    B -.-> D["Monorepo Workspaces"]
    C -.-> E["Version Control System"]
`

---

## 4. Context Isolation Guardrails

- MUST NOT import modules from any other bounded contexts.
- MUST provide fully agnostic and generic utilities that apply globally.
