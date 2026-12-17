<context-hierarchy>
  <parent src="../../../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in the Cortex Memory Web client (platform/hub/cortex/memory/services/web). If you have not read "../../../../../AGENTS.md" and "../../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Cortex Memory Web Agent Context Router (`platform/hub/cortex/memory/services/web`)

Layer-3 context router for the Cortex Memory frontend web application inspecting semantic memory collections and query traces.

## Verification Commands (Commands-First)

```bash
pnpm --filter "./hub/cortex/memory/services/web" build
pnpm --filter "./hub/cortex/memory/services/web" typecheck
```

## Operational Guardrails

- Consume shared contracts strictly from `../../packages/core`; NEVER import server-side code or secrets from `../api`.
- See [`README.md`](./README.md) for local Vite development and environment variable templates.

## Required Skills

- `modern-web-guidance`, `router-architect`, `readme-architect`.
