<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in @tupynambalucas-dev/studio-bucket (platform/hub/studio/bucket). If you have not read "../../../AGENTS.md" and "../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Studio Bucket Sync CLI Agent Context Router (`@tupynambalucas-dev/studio-bucket`)

Layer-3 context router for `@tupynambalucas-dev/studio-bucket`, the content-addressed SHA-256 synchronization engine (`studio-sync` `push`, `pull`, `audit`) bridging local `studio/assets` and `studio/creative` folders with Cloudflare R2 buckets (`tupynambalucas-studio-assets`, `tupynambalucas-studio-creative`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-bucket test
pnpm --filter @tupynambalucas-dev/studio-bucket typecheck
```

## Navigation & Entrypoints

| Structural Unit  | Path                       | Responsibility                                                                       |
| :--------------- | :------------------------- | :----------------------------------------------------------------------------------- |
| **Package Docs** | [`README.md`](./README.md) | CLI flags (`--dry-run`, `--bucket`), rename/duplicate detection, and R2 auth.        |
| **Sync Engine**  | [`src/`](./src/)           | SHA-256 diffing, rename detection, duplicate detection, and S3-compatible R2 client. |

## Operational & Security Guardrails

- Always verify `--dry-run` before running destructive sync operations against `tupynambalucas-studio-assets` or `tupynambalucas-studio-creative`.
- Resolve R2 credentials (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_ACCOUNT_ID`) via Infisical Cloud; never commit `.env` files.

## Required Skills

- `infisical-vault-operator`, `wrangler`, `readme-architect`.
