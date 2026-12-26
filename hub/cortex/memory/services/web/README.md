# Cortex Memory Web Dashboard (`@tupynambalucas-dev/cortex-memory-web`)

Vite + React 19 + Tailwind CSS dashboard for visual inspection of knowledge graphs, episodic chat history, vector similarity search, and documentation synchronization (`platform/hub/cortex/memory/services/web`).

---

## 1. Technology Stack

- **Framework**: React 19, Vite
- **Styling**: Tailwind CSS v4, CSS Modules
- **State Management**: Zustand
- **Visualization**: `react-force-graph-2d`, Lucide React
- **Port**: `9006`

---

## 2. Application Structure (Feature-Sliced Design)

```text
services/web/src/
├── components/              # Reusable shared UI layout components (Sidebar, Card, Badge)
├── domains/
│   └── memory/              # Zustand store and Axios API integration
├── features/
│   ├── chat-memory/         # Episodic conversation inspector
│   ├── docs-sync/           # Knowledge base sync status view
│   ├── graph-explorer/      # 2D force-directed knowledge graph explorer
│   └── vector-playground/   # Live vector search playground
├── types/                   # Vite and CSS Module definitions
├── App.tsx                  # Main application layout and view router
└── main.tsx                 # React DOM mounting entry point
```

---

## 3. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/cortex-memory-web dev
pnpm --filter @tupynambalucas-dev/cortex-memory-web build
pnpm --filter @tupynambalucas-dev/cortex-memory-web preview
pnpm --filter @tupynambalucas-dev/cortex-memory-web typecheck
pnpm --filter @tupynambalucas-dev/cortex-memory-web lint
```

---

## 4. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Cortex Memory Subsystem](../../README.md): Parent subsystem documentation.
