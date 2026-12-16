# Studio Assets Manager (`@tupynambalucas-dev/studio-manager`)

Cloudflare Worker + React 19 Zero Trust management portal (`https://studio.tupynambalucas.dev`)
for uploading, downloading, categorizing, renaming, and deduplicating assets across:

- **`tupynambalucas-studio-assets`** (Public Edge CDN at `https://cdn.tupynambalucas.dev`)
- **`tupynambalucas-studio-creative`** (Private creative source files `.psd`, `.ai`, `.blend` — zero public access)

## Security Model

1. **Cloudflare Zero Trust Access (`/*`)**: Requires GitHub/Google/OTP login at `tupynambalucasdev.cloudflareaccess.com`.
2. **Server-Side JWT Verification**: Every `/api/v1/*` request verifies `Cf-Access-Jwt-Assertion` against Cloudflare Access JWKS (`RS256`) and `ACCESS_POLICY_AUD`.
