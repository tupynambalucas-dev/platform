<context-hierarchy>
  <parent src="../AGENTS.md" type="subsystem-rules" />
  <system-instruction>
    AGENT: You are operating in the communications-notifications Bounded Context (Layer 3). If you have not read "../AGENTS.md" in this session, stop now and read it using your file-reading tools before proceeding.
  </system-instruction>
</context-hierarchy>

# Package: `@tupynambalucas-dev/communications-notifications` (`tupynambalucas.dev`)

Stateless Cloudflare Edge Worker (`tupynambalucas-communications-notifications`, custom domain `notify.tupynambalucas.dev`) dispatching contact forms, platform alerts, and zero-leakage app drift pointers for `tupynambalucas.dev`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/communications-notifications test
pnpm --filter @tupynambalucas-dev/communications-notifications typecheck
```

## Architecture & Channels

- **Primary Email Adapter (`src/channels/cloudflare-email.adapter.ts`)**: Uses the native Cloudflare Email Service `send_email` binding (`env.EMAIL.send()`), costing `$0/month` for verified account destinations without external API keys.
- **Optional External Email Adapter (`src/channels/external-email.adapter.ts`)**: Optional Resend Free tier adapter for arbitrary third-party recipients when `RESEND_API_KEY` is configured.
- **Discord Webhook Adapter (`src/channels/discord-webhook.adapter.ts`)**: Sends sanitized, zero-emoji embeds with `allowed_mentions: { parse: [] }` and HTTP 429 `retry_after` backoff.
- **RPC Service Binding (`WorkerEntrypoint`)**: Exposes `dispatchAlert()` and `dispatchAppChange()` for zero-latency Worker-to-Worker invocation from `foundation/identity/portal` (`tupynambalucas-identity-portal`).

## Security Guardrails

- `POST /api/contact` enforces Cloudflare Turnstile server-side verification (`siteverify`) and strict CORS restricted to `tupynambalucas.dev` origins.
- `POST /api/notify` and `POST /api/notify/app-change` authenticate Bearer tokens using constant-time comparison (`crypto.subtle.timingSafeEqual`).
- Never log plaintext secrets, webhook URLs, or full Turnstile tokens.
