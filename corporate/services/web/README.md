# Corporate Instance Web UI (`@tupynambalucas-dev/corporate-web`)

React 19 + Vite Single Page Application providing the public website, shop, and administrative dashboard for the Tupynambalucas corporate platform.

---

## 1. Architectural Role

- **Tailored Experience**: Each community instance receives a customized interface driven by local configurations.
- **Client-Side Isolation**: Manages state, authentication, and interactions for a single tenant instance.
- **Contract-Driven**: Strictly follows data contracts defined in `@tupynambalucas-dev/corporate-core` and canonical design tokens.

Detailed technical documentation is available in the [Knowledge Base](https://docs.tupynambalucas.dev):

- [Architecture Overview](https://docs.tupynambalucas.dev/docs/explanation/architecture-overview)
- [Style Guide](https://docs.tupynambalucas.dev/docs/reference/styleguide)

---

## 2. Directory Structure

The source code follows a DDD + Feature-Sliced Design (FSD) hybrid layout:

```text
src/
├── assets/           # Static resources (Images, Fonts, SVGs)
├── components/       # Reusable UI component library (Atomic Design)
├── domains/          # API integration layer and Stores (Zustand)
├── features/         # Functional Modules
│   ├── admin/        # Control Panel (Management)
│   ├── shop/         # E-commerce and Catalog (Customer)
│   ├── auth/         # Authentication Flows
│   └── landing/      # Institutional Page
├── i18n/             # Translation configurations
├── lib/              # Third-party library configuration
├── loaders/          # Data loading logic
├── types/            # Shared TypeScript types and interfaces
└── utils/            # General purpose utility functions
```

---

## 3. Environment Configuration

Create a git-ignored `.env` file in this directory (or inject via Infisical CLI):

```properties
VITE_TURNSTILE_SITE_KEY=<YOUR_CLOUDFLARE_SITE_KEY>
```

---

## 4. Development & Build Scripts

```bash
# Start local Vite development server at http://localhost:5173
pnpm --filter @tupynambalucas-dev/corporate-web dev

# Build static optimized assets (served by Nginx in container deployments)
pnpm --filter @tupynambalucas-dev/corporate-web build

# Validate types and lint rules
pnpm --filter @tupynambalucas-dev/corporate-web typecheck
pnpm --filter @tupynambalucas-dev/corporate-web lint
```

---

## 5. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Corporate Subsystem](../../README.md): Parent bounded context documentation.
