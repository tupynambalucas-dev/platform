<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Kubernetes Orchestration Agent Context Router (`@tupynambalucas-dev/k8s`)

Layer-2 context router for `platform/k8s`, managing centralized Kubernetes orchestration, Kustomize overlays (`dev`, `staging`, `prod`), vendored Helm charts, and isolated local `k3d` Skaffold stacks (`k3d-hub`, `k3d-corporate`).

## Verification Commands (Commands-First)

```bash
pnpm infra:build
kubectl kustomize --load-restrictor=LoadRestrictionsNone overlays/dev > /dev/null
```

## Architectural Boundaries & Ubiquitous Language

- **Dual Cluster Isolation**: `skaffold.hub.yaml` deploys observability, Traefik, Cloudflared, Cortex MCP/Memory, and Studio to `k3d-hub`; `skaffold.corporate.yaml` deploys Corporate API, Web, and portal to `k3d-corporate`.
- **Base vs. Overlay Separation**: `manifests/` holds environment-agnostic base manifests declaring production hostnames only. `overlays/{dev,staging,prod}/` apply environment-specific replicas, resources, and inline JSON 6902 Ingress host patches.
- **Kustomize & Helm Separation**: Every directory under `resources:` MUST contain a `kustomization.yaml`. Each service with config files generates its ConfigMap via `configMapGenerator` (no embedded `ConfigMap` resources). Third-party charts in `charts/` are rendered by Helm, never Kustomize (`--enable-helm` is forbidden).

## Bounded Context Navigation

| Layer | Structural Unit   | Context Router                 | Documentation                  | Responsibility                                                              |
| :---: | :---------------- | :----------------------------- | :----------------------------- | :-------------------------------------------------------------------------- |
| **1** | **Platform Root** | [`../AGENTS.md`](../AGENTS.md) | [`../README.md`](../README.md) | Parent monorepo orchestration and cross-context boundaries.                 |
| **2** | **Kubernetes**    | [`AGENTS.md`](./AGENTS.md)     | [`README.md`](./README.md)     | Skaffold profiles, base manifests, Kustomize overlays, and vendored charts. |

## Operational & Security Guardrails

- **Kubernetes-Only Orchestration**: Never recreate `docker-compose` files; use `k3d` (never `minikube`) and Skaffold for local cluster workflows.
- **Modern Kustomize Syntax**: Use `resources` and `patches` exclusively (deprecated `bases` and `patchesStrategicMerge` are forbidden).
- **Mandatory Render Gate**: Every modified overlay MUST pass `kubectl kustomize --load-restrictor=LoadRestrictionsNone` before completion.
- **Secret Hygiene**: Never commit `k8s/.env`; keep templates in `k8s/.env.example` and resolve cluster secrets via `InfisicalSecret` CRDs.

## Architectural Plans & Dual-Storage Matrix

- Plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/<slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<slug>/`.

## Required Skills

- **Docs & Secrets**: `readme-auditor`, `readme-architect`, `infisical-vault-operator`, `env-template-architect`.
