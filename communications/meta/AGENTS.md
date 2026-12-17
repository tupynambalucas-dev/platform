<context-hierarchy>
  <parent src="../AGENTS.md" type="subsystem-context" />
  <system-instruction>
    AGENT: You are operating inside @tupynambalucas-dev/communications-meta (Layer-3 Edge Worker: tupynambalucas-communications-meta). Enforce Tenant Zero boundaries: outbound WhatsApp HSM templates and Instagram editorial publishing only; 1:1 conversational inbox remains exclusively in ecosystem/commercial/omnichannel.
  </system-instruction>
</context-hierarchy>

# Meta Edge Communications Runtime (`@tupynambalucas-dev/communications-meta`)

Cloudflare Edge Worker (`tupynambalucas-communications-meta` at `meta.tupynambalucas.dev`) unifying Meta Graph API v21+ outbound WhatsApp HSM templates, Instagram editorial publishing, and `X-Hub-Signature-256` webhook intake.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-meta test
pnpm --filter @tupynambalucas-dev/communications-meta typecheck
```

## 1. Commands

```bash
pnpm --filter @tupynambalucas-dev/communications-meta build
pnpm --filter @tupynambalucas-dev/communications-meta typecheck
pnpm --filter @tupynambalucas-dev/communications-meta lint
pnpm --filter @tupynambalucas-dev/communications-meta test
pnpm --filter @tupynambalucas-dev/communications-meta cf-typegen
```

## 2. Internal Architecture (ACL + Vertical Slices)

- `src/acl/meta/`: Unified Meta Graph API v21+ client (`graph-client.ts`, classifying `130429`/`131056` rate limits vs `131026`/`131047`/subcode `2534022` permanent policy errors) and rawBody `X-Hub-Signature-256` verification (`webhook-security.ts` via `@tupynambalucas-dev/shared-core/crypto`).
- `src/modules/webhooks/`: `GET /api/webhooks/meta` challenge handshake and `POST /api/webhooks/meta` signed intake.
- `src/modules/whatsapp/`: `POST /api/whatsapp/templates/send` authenticated outbound HSM dispatch.
- `src/modules/instagram/`: `POST /api/instagram/media/publish` authenticated editorial publishing (`IMAGE`, `REELS`, `CAROUSEL`).
- `src/routes/health.ts`: `GET /api/health` binding readiness probe.

## 3. Non-Inferable Guardrails

- **Tenant Zero Boundary**: Never implement 1:1 conversational FSM, customer inbox state, or `instagram_manage_messages` here; that belongs exclusively to `ecosystem/commercial/omnichannel`.
- **Signature Verification**: Always verify `X-Hub-Signature-256` against the raw UTF-8 request body before parsing JSON.
- **Identity SSOT**: Meta App metadata and compliance URLs reside declaratively in `foundation/identity/apps/meta/org-meta/`.

## 4. Navigation

- [README.md](./README.md): Deployment, endpoints, and secret configuration.
- [Communications Subsystem](../AGENTS.md): Parent Layer-2 context router.
