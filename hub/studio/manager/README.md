# Studio Assets Manager (`@tupynambalucas-dev/studio-manager`)

Cloudflare Worker + React 19 Zero Trust management portal (`https://studio.tupynambalucas.dev`) for uploading, downloading, categorizing, renaming, and deduplicating assets across:

- **`tupynambalucas-studio-assets`** (Public Edge CDN at `https://cdn.tupynambalucas.dev`)
- **`tupynambalucas-studio-creative`** (Private creative source files `.psd`, `.ai`, `.blend` — zero public access)

---

## 1. Security Model

1. **Cloudflare Zero Trust Access (`/*`)**: Requires GitHub/Google/OTP login at `tupynambalucasdev.cloudflareaccess.com`.
2. **Server-Side JWT Verification**: Every `/api/v1/*` request verifies `Cf-Access-Jwt-Assertion` against Cloudflare Access JWKS (`RS256`) and `ACCESS_POLICY_AUD`.

---

## 2. Development & Deployment Commands

```bash
pnpm --filter @tupynambalucas-dev/studio-manager dev
pnpm --filter @tupynambalucas-dev/studio-manager build
pnpm --filter @tupynambalucas-dev/studio-manager test
pnpm --filter @tupynambalucas-dev/studio-manager typecheck
pnpm --filter @tupynambalucas-dev/studio-manager lint
pnpm --filter @tupynambalucas-dev/studio-manager deploy:dry-run
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Studio Workspace](../README.md): Parent Studio documentation.
