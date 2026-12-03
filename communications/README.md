# Edge Communications Subsystem (`platform/communications/`)

Layer-2 subsystem for `tupynambalucas.dev` organizing independent Layer-3 edge communication Bounded Contexts on Cloudflare Workers.

## Packages

| Package                                       | Workspace Name                                     | Responsibility                                                                                                                                                                                                                         |
| :-------------------------------------------- | :------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`core/`](./core/README.md)                   | `@tupynambalucas-dev/communications-core`          | Pure TypeScript Shared Kernel: Zod v4 contracts (`ContactFormSchema`, `TransactionalEmailSchema`, `DiscordNotificationSchema`, `PlatformAlertSchema`, `AppDriftPointerAlertSchema`), `CORPORATE_EMAILS`, and Discord limit sanitizers. |
| [`notifications/`](./notifications/README.md) | `@tupynambalucas-dev/communications-notifications` | Stateless Cloudflare Worker (`tupynambalucas-notifications`) delivering contact form submissions, platform alerts, and zero-leakage app drift pointers via Cloudflare Email Service (`send_email` binding) and Discord Webhooks.       |

## Corporate Email Topology (`tupynambalucas.dev`)

- **Inbound (Cloudflare Email Routing)**: `contact@tupynambalucas.dev` (primary, with legacy alias `contato@tupynambalucas.dev`), `privacy@tupynambalucas.dev`, `legal@tupynambalucas.dev` (alias `terms@tupynambalucas.dev`), `security@tupynambalucas.dev`, and `support@tupynambalucas.dev`.
- **Outbound (Cloudflare Email Sending `send_email`)**: `no-reply@tupynambalucas.dev` (contact form and system notices) and `alerts@tupynambalucas.dev` (app drift pointers, security gates, and CI alerts).

## Development Commands

```bash
# Build all communications packages
pnpm communications:build

# Typecheck all communications packages
pnpm communications:typecheck

# Lint all communications packages
pnpm communications:lint

# Run notifications unit test suite
pnpm communications:test
```
