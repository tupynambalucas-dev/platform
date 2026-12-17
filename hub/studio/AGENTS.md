<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in the studio bounded context (platform/hub/studio). If you have not read "../../AGENTS.md" and "../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Studio Bounded Context Agent Context Router (`platform/hub/studio`)

Layer-2/3 domain router for visual brand identity, CSS design tokens, R2 CDN sync (`cdn.tupynambalucas.dev`), Zero Trust Studio Assets Manager (`studio.tupynambalucas.dev`), and self-hosted design tools (`penpot/`, `memos/`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-manager test
pnpm --filter @tupynambalucas-dev/studio-manager typecheck
pnpm --filter @tupynambalucas-dev/studio-bucket test
```

## Navigation Table

| Structural Unit                 | Context Router                             | Documentation                              | Responsibility                                                               |
| :------------------------------ | :----------------------------------------- | :----------------------------------------- | :--------------------------------------------------------------------------- |
| **Studio Assets (`assets/`)**   | [`assets/AGENTS.md`](./assets/AGENTS.md)   | [`assets/README.md`](./assets/README.md)   | Publishable `@tupynambalucas-dev/studio-assets` tokens, SVGs, and icons.     |
| **Studio Bucket (`bucket/`)**   | [`bucket/AGENTS.md`](./bucket/AGENTS.md)   | [`bucket/README.md`](./bucket/README.md)   | Content-addressed SHA-256 R2 sync CLI (`studio-sync` `push`/`pull`/`audit`). |
| **Studio Manager (`manager/`)** | [`manager/AGENTS.md`](./manager/AGENTS.md) | [`manager/README.md`](./manager/README.md) | Zero Trust Cloudflare Worker + React 19 UI (`studio.tupynambalucas.dev`).    |
| **Penpot (`penpot/`)**          | [`penpot/AGENTS.md`](./penpot/AGENTS.md)   | [`penpot/README.md`](./penpot/README.md)   | Self-hosted Penpot v2 container definitions.                                 |
| **Memos (`memos/`)**            | [`memos/AGENTS.md`](./memos/AGENTS.md)     | [`memos/README.md`](./memos/README.md)     | Self-hosted Memos container definition.                                      |

## Operational & Security Guardrails

- **Strict Dual-Bucket Isolation**: `tupynambalucas-studio-assets` serves public CDN assets on `https://cdn.tupynambalucas.dev`; `tupynambalucas-studio-creative` stores raw `.psd`/`.ai`/`.blend` files and MUST NEVER be bound to any public custom domain.
- **Zero Trust Access**: `studio.tupynambalucas.dev` is dual-protected by Cloudflare Access and server-side RS256 JWKS verification (`Cf-Access-Jwt-Assertion`).

## Required Skills

- `wrangler`, `workers-best-practices`, `cloudflare-one`, `readme-architect`.
