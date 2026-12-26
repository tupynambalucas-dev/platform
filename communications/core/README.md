# Communications Core (`@tupynambalucas-dev/communications-core`)

Pure TypeScript Shared Kernel for the `tupynambalucas.dev` edge communications subsystem (`platform/communications/core/`).

---

## 1. Exports

- **`CORPORATE_EMAILS`**: Canonical `en-US` inbound and outbound addresses for `tupynambalucas.dev` (`contact@`, `contato@`, `privacy@`, `legal@`, `terms@`, `security@`, `support@`, `no-reply@`, `alerts@`).
- **`ContactFormSchema`**: Public contact form payload with Cloudflare Turnstile response token.
- **`TransactionalEmailSchema`**: Structured outbound email envelope (`from`, `to`, `replyTo`, `subject`, `html`, `text`).
- **`DiscordNotificationSchema` & `sanitizeDiscordPayload()`**: Strict Discord Webhook embed schema with deterministic truncation (`256` title, `4096` description, `1024` field value, `6000` total embed size), empty-field rejection/fallback, and `allowed_mentions: { parse: [] }`.
- **`PlatformAlertSchema`**: Cross-repository alert payload routed to `contact`, `identity`, `security`, or `deploys`.
- **`AppDriftPointerAlertSchema`**: Zero-leakage pointer contract for GitHub App and Google Cloud OAuth App drift notifications linking exclusively to `https://identity-portal.tupynambalucas.dev/apps/<slug>/drift`.

---

## 2. Scripts

```bash
pnpm --filter @tupynambalucas-dev/communications-core build
pnpm --filter @tupynambalucas-dev/communications-core typecheck
pnpm --filter @tupynambalucas-dev/communications-core lint
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Communications Subsystem](../README.md): Parent subsystem documentation.
