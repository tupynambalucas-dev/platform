<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Communications Notifications Agent Context Router (`@tupynambalucas-dev/communications-notifications`)

Layer-3 context router for the stateless Cloudflare Edge Worker (`tupynambalucas-communications-notifications`, custom domain `notify.tupynambalucas.dev`) dispatching contact forms, platform alerts, and zero-leakage app drift pointers for `tupynambalucas.dev`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-notifications test
pnpm --filter @tupynambalucas-dev/communications-notifications typecheck
pnpm --filter @tupynambalucas-dev/communications-notifications lint
```

## Architectural Boundaries & Ubiquitous Language

- **Email Adapters**: `src/channels/cloudflare-email.adapter.ts` uses the native Cloudflare Email Service `send_email` binding (`env.EMAIL.send()`). `src/channels/external-email.adapter.ts` provides an optional Resend adapter when `RESEND_API_KEY` is configured.
- **Discord Webhook Adapter**: `src/channels/discord-webhook.adapter.ts` sends sanitized, zero-emoji embeds with `allowed_mentions: { parse: [] }` and HTTP 429 `retry_after` backoff.
- **RPC Service Binding (`WorkerEntrypoint`)**: Exposes `dispatchAlert()` and `dispatchAppChange()` for zero-latency Worker-to-Worker invocation from `foundation/identity/portal` (`tupynambalucas-identity-portal`).

## Navigation Table

| Layer | Structural Unit          | Context Router                 | Documentation                  | Responsibility                                                 |
| :---: | :----------------------- | :----------------------------- | :----------------------------- | :------------------------------------------------------------- |
| **2** | **Communications Root**  | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent edge communications subsystem router.                   |
| **3** | **Notifications Worker** | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Stateless email, Discord webhook, and Service Binding RPC hub. |

## Operational & Security Guardrails

- **Contact Endpoint Protection**: `POST /api/contact` enforces Cloudflare Turnstile server-side verification (`siteverify`) and strict CORS restricted to `tupynambalucas.dev` origins.
- **Constant-Time Auth**: `POST /api/notify` and `POST /api/notify/app-change` authenticate Bearer tokens using `crypto.subtle.timingSafeEqual`.
- **Zero-Leakage Logging**: Never log plaintext secrets, webhook URLs, or full Turnstile tokens.

## Required Skills

- **Notifications & Cloudflare**: `edge-notifications-operator`, `cloudflare-email-service`, `turnstile-spin`, `wrangler`, `workers-best-practices`.
