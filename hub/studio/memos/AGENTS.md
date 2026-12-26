<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Memos Notes Platform Agent Context Router (`platform/hub/studio/memos`)

Layer-3 context router for the Memos self-hosted note-taking container definition deployed in the `studio` Kubernetes namespace (`port 5230`, backed by external Neon Serverless Postgres).

## Verification Commands (Commands-First)

```bash
pnpm infra:build
```

## Architectural Boundaries & Ubiquitous Language

- **Container Definition**: `services/memos/Dockerfile` wraps `neosmemo/memos:stable` (Alpine Go binary) with both `dev` and `prod` multi-stage targets.
- **Skaffold Artifact Coupling**: The Skaffold artifact name `studio-memos` is coupled to Kubernetes manifests and Skaffold config under `../../../k8s/`; never rename without updating both.
- **External Persistence**: Cluster deployments MUST set `MEMOS_DRIVER=postgres` pointing to Neon Serverless Postgres; SQLite is restricted to single-node local testing only.

## Navigation Table

| Layer | Structural Unit | Context Router                 | Documentation                  | Responsibility                                          |
| :---: | :-------------- | :----------------------------- | :----------------------------- | :------------------------------------------------------ |
| **2** | **Studio Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent Studio bounded context router.                   |
| **3** | **Memos**       | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | `neosmemo/memos:stable` container build and guardrails. |

## Operational & Security Guardrails

- **Pinned Stable Tag**: Always use `neosmemo/memos:stable`; floating `latest` tags are forbidden.
- **Non-Root Execution**: The upstream image runs as UID `10001` (`nonroot`); adding `USER root` is forbidden.
- **Volume Mount Invariant**: Keep the data volume mounted at `/var/opt/memos` to preserve state across pod restarts.

## Required Skills

- **Secrets & Workspace**: `infisical-vault-operator`, `router-architect`, `readme-architect`.
