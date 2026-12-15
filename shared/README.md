# Shared Context

This bounded context provides foundational utilities, configuration definitions, and Git lifecycle scripts that are shared across all workspaces within the tupynambalucas.dev monorepo.

## Workspaces

- **[config](./config/README.md)**: Centralized project metadata (`project.config.ts`), Prettier definitions, and base TypeScript configurations.
- **[core](./core/README.md)**: Domain-agnostic Generic Kernel (`@tupynambalucas-dev/shared-core`) for Web Crypto HMAC, secret redaction, Zero-Emoji sanitization, and strict Zod v4 envelopes.
- **[git](./git/README.md)**: Shared Git lifecycle hooks and Renovate configuration.

## Usage

Packages in this context are strictly foundational. They do not depend on any other bounded contexts in the monorepo, ensuring a unidirectional dependency flow.
