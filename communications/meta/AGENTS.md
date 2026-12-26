<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Meta Edge Communications Agent Context Router (`@tupynambalucas-dev/communications-meta`)

Layer-3 context router for the Cloudflare Edge Worker (`tupynambalucas-communications-meta` at `meta.tupynambalucas.dev`) unifying Meta Graph API v21+ outbound WhatsApp HSM templates, Instagram editorial publishing, and `X-Hub-Signature-256` webhook intake.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-meta build
pnpm --filter @tupynambalucas-dev/communications-meta typecheck
pnpm --filter @tupynambalucas-dev/communications-meta lint
pnpm --filter @tupynambalucas-dev/communications-meta test
```

## Architectural Boundaries & Ubiquitous Language

- **ACL & Vertical Slices**: `src/acl/meta/` handles Meta Graph API v21+ calls (`130429`/`131056` rate limits vs `131026`/`131047`/subcode `2534022` permanent policy errors) and raw-body `X-Hub-Signature-256` verification via `@tupynambalucas-dev/shared-core/crypto`. Vertical slices cover `webhooks/`, `whatsapp/`, `instagram/`, and `routes/health.ts`.
- **Tenant Zero Boundary**: Never implement 1:1 conversational FSM, customer inbox state, or `instagram_manage_messages` here; that belongs exclusively to `ecosystem/commercial/omnichannel`.
- **Identity SSOT**: Meta App metadata and compliance URLs reside declaratively in `foundation/identity/apps/meta/org-meta/`.

## Navigation Table

| Layer | Structural Unit         | Context Router                 | Documentation                  | Responsibility                                             |
| :---: | :---------------------- | :----------------------------- | :----------------------------- | :--------------------------------------------------------- |
| **2** | **Communications Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent edge communications subsystem router.               |
| **3** | **Meta Runtime**        | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Meta Graph API v21+ outbound HSM, Instagram, and webhooks. |

## Operational & Security Guardrails

- **Signature Verification**: Always verify `X-Hub-Signature-256` against the raw UTF-8 request body before parsing JSON.
- **Secret Hygiene**: Store runtime tokens in Infisical (`/communications/meta`) and Cloudflare Worker Secrets; never commit `.dev.vars`.

## Required Skills

- **Meta & Cloudflare**: `meta-app-architect`, `meta-instagram-operator`, `meta-whatsapp-operator`, `wrangler`, `workers-best-practices`.
