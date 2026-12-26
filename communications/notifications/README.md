# Communications Notifications Worker (`@tupynambalucas-dev/communications-notifications`)

Stateless Cloudflare Worker (`tupynambalucas-communications-notifications`, routed at `https://notify.tupynambalucas.dev`) for `tupynambalucas.dev`.

---

## 1. Endpoints & RPC

| Interface                              | Auth                                            | Behavior                                                                                                                                                                                                                 |
| :------------------------------------- | :---------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/health`                      | Public                                          | Liveness probe returning binding availability (without leaking secrets).                                                                                                                                                 |
| `POST /api/contact`                    | Cloudflare Turnstile + CORS                     | Validates `ContactFormSchema`, verifies Turnstile token, sends email via `env.EMAIL.send()` to `contact@tupynambalucas.dev` (with visitor `replyTo`), and posts an embed to `#contact-inbox`.                            |
| `POST /api/notify`                     | Bearer (`NOTIFICATIONS_API_KEY`, constant-time) | Validates `PlatformAlertSchema` and dispatches to Discord channel webhook and/or Cloudflare Email Service.                                                                                                               |
| `POST /api/notify/app-change`          | Bearer (`NOTIFICATIONS_API_KEY`, constant-time) | Validates strict zero-leakage `AppDriftPointerAlertSchema` and dispatches pointer alert to `#identity-alerts` and `alerts@tupynambalucas.dev` linking to `https://identity-portal.tupynambalucas.dev/apps/<slug>/drift`. |
| `WorkerEntrypoint.dispatchAlert()`     | Cloudflare Service Binding                      | Zero-latency internal RPC equivalent of `/api/notify`.                                                                                                                                                                   |
| `WorkerEntrypoint.dispatchAppChange()` | Cloudflare Service Binding                      | Zero-latency internal RPC equivalent of `/api/notify/app-change`.                                                                                                                                                        |

---

## 2. Commands

```bash
# Regenerate Cloudflare Workers binding types from wrangler.jsonc
pnpm --filter @tupynambalucas-dev/communications-notifications cf-typegen

# Run unit tests
pnpm --filter @tupynambalucas-dev/communications-notifications test

# Typecheck & lint
pnpm --filter @tupynambalucas-dev/communications-notifications typecheck
pnpm --filter @tupynambalucas-dev/communications-notifications lint
```

---

## 3. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Communications Subsystem](../README.md): Parent subsystem documentation.
