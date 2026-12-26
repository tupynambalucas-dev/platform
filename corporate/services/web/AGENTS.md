<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Corporate Web Agent Context Router (`@tupynambalucas-dev/corporate-web`)

Layer-3 context router for the React 19 + Vite Single Page Application client powering the public website, shop, and administration dashboard.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/corporate-web build
pnpm --filter @tupynambalucas-dev/corporate-web typecheck
pnpm --filter @tupynambalucas-dev/corporate-web lint
```

## Architectural Boundaries & Ubiquitous Language

- **DDD + FSD Hybrid Layout**: `src/domains/` owns API integration and Zustand stores (`auth`, `product`, `cycle`); `src/features/` isolates user workflows (`admin`, `shop`, `auth`, `landing`); `src/shared/` holds domain-agnostic UI primitives, styles, and locales.
- **Zustand Atomic Selectors**: Stores MUST separate state properties from `actions`, and components MUST consume state exclusively via atomic selector hooks to prevent redundant renders.
- **Fluid CSS Modules**: Use relative units (`rem`, `em`, `vw/vh`, `%`) and fluid functions (`clamp()`, `calc()`, `min()`, `max()`) in `.module.css`; `px` is forbidden except `1px` hairline borders.
- **React 19 Conventions**: Prefer explicit JSX checks (`items.length > 0 && ...`), use the native `use()` hook for promises/context where applicable, and never read or mutate `ref.current` during render.

## Navigation Table

| Layer | Structural Unit    | Context Router                       | Documentation                        | Responsibility                                           |
| :---: | :----------------- | :----------------------------------- | :----------------------------------- | :------------------------------------------------------- |
| **2** | **Corporate Root** | [`../../AGENTS.md`](../../AGENTS.md) | [`../../README.md`](../../README.md) | Parent Corporate bounded context router.                 |
| **3** | **Corporate Web**  | [`AGENTS.md`](./AGENTS.md)           | [`README.md`](./README.md)           | React 19 SPA client, Zustand stores, and CSS Modules UI. |

## Operational & Security Guardrails

- **No `console.log` in Production**: Production builds forbid `console.log`; use `console.info`, `console.warn`, or `console.error` when runtime logging is required.
- **Client-Side Secrets**: Never expose private secrets in `VITE_*` variables; only public values such as `VITE_TURNSTILE_SITE_KEY` belong in client environment files.

## Required Skills

- **Web & Performance**: `modern-web-guidance`, `turnstile-spin`, `web-perf`, `browser-auditor`.
