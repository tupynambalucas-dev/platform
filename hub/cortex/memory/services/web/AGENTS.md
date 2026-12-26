<context-hierarchy>
  <parent src="../../../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Cortex Memory Web Agent Context Router (`@tupynambalucas-dev/cortex-memory-web`)

Layer-3 context router for the Vite + React 19 dashboard inspecting Cortex knowledge graphs, episodic chat history, vector search playground, and documentation sync status.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/cortex-memory-web build
pnpm --filter @tupynambalucas-dev/cortex-memory-web typecheck
pnpm --filter @tupynambalucas-dev/cortex-memory-web lint
```

## Architectural Boundaries & Ubiquitous Language

- **Feature-Sliced Design**: Enforce unidirectional imports (`features` -> `domains` -> `components`); cross-layer imports are forbidden.
- **State Separation**: Use TanStack Query for server state and Zustand strictly for local UI state with zero direct API coupling.

## Navigation Table

| Layer | Structural Unit      | Context Router                       | Documentation                        | Responsibility                                         |
| :---: | :------------------- | :----------------------------------- | :----------------------------------- | :----------------------------------------------------- |
| **3** | **Memory Subsystem** | [`../../AGENTS.md`](../../AGENTS.md) | [`../../README.md`](../../README.md) | Parent Cortex Memory subsystem router.                 |
| **3** | **Memory Web**       | [`AGENTS.md`](./AGENTS.md)           | [`README.md`](./README.md)           | React 19 dashboard for graph, chat, and vector search. |

## Operational & Security Guardrails

- **Contract Isolation**: Consume shared contracts strictly from `@tupynambalucas-dev/cortex-memory-core`; NEVER import server-side code or secrets from `../api`.
- **Internal Access Only**: This dashboard is an internal Hub tool and MUST remain protected behind internal cluster ingress / Cloudflare Access.

## Required Skills

- **Web & Docs**: `modern-web-guidance`, `router-architect`, `readme-architect`.
