<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Studio Bucket Sync CLI Agent Context Router (`@tupynambalucas-dev/studio-bucket`)

Layer-3 context router for `@tupynambalucas-dev/studio-bucket`, the content-addressed SHA-256 synchronization engine (`studio-sync` `push`, `pull`, `audit`) bridging local `studio/assets` and `studio/creative` folders with Cloudflare R2 buckets (`tupynambalucas-studio-assets`, `tupynambalucas-studio-creative`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/studio-bucket test
pnpm --filter @tupynambalucas-dev/studio-bucket typecheck
pnpm --filter @tupynambalucas-dev/studio-bucket lint
```

## Architectural Boundaries & Ubiquitous Language

- **Content-Addressed Diffing**: Compare local hashes and sizes against remote R2 object metadata to avoid redundant writes and stay within Cloudflare R2 free-tier limits.
- **Manifest-Driven Discovery**: Asset discovery targets paths declared in `../assets/src/assets-manifest.json` while isolating private creative sources to `tupynambalucas-studio-creative`.

## Navigation Table

| Layer | Structural Unit   | Context Router                 | Documentation                  | Responsibility                                                              |
| :---: | :---------------- | :----------------------------- | :----------------------------- | :-------------------------------------------------------------------------- |
| **2** | **Studio Root**   | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Studio bounded context router.                                       |
| **3** | **Studio Bucket** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | SHA-256 diffing, rename/duplicate detection, and S3-compatible R2 sync CLI. |

## Operational & Security Guardrails

- **Dry-Run First**: Always run `--dry-run` before executing destructive sync operations against `tupynambalucas-studio-assets` or `tupynambalucas-studio-creative`.
- **Secret Hygiene**: Resolve R2 credentials (`CLOUDFLARE_R2_*`) via Infisical Cloud or git-ignored `.env.studio.bucket` (cloned from `.env.studio.bucket.example`); never commit active credential files.

## Required Skills

- **Secrets & Cloudflare**: `infisical-vault-operator`, `wrangler`, `readme-architect`.
