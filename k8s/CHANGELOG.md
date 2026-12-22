# Changelog

## [1.2.0] (2026-12-22)

### Features

- **k8s:** document github app machine identity variables in env template (@tupynambalucas) ([#40](https://github.com/tupynambalucas-dev/platform/pull/40)) ([cd5c995](https://github.com/tupynambalucas-dev/platform/commit/cd5c99528e156acadc40352d24ad1d5909454269))
- **k8s:** harden cluster mcp manifests and restore playwright service (@tupynambalucas) ([#36](https://github.com/tupynambalucas-dev/platform/pull/36)) ([24a2798](https://github.com/tupynambalucas-dev/platform/commit/24a2798f9cc206eb12a960bf12dcd2e7b70b65c2))
- **cortex:** eliminate mcp services in favor of zero-dockerfile manifests (@tupynambalucas) ([0472423](https://github.com/tupynambalucas-dev/platform/commit/04724237640bc73d36469d4534542d157519bf59))
- **cortex-gateway:** register google-workspace and appsheet mcp targets (@tupynambalucas) ([f32a359](https://github.com/tupynambalucas-dev/platform/commit/f32a35954ff8d0e18005e421994a8d95575107e4))
- **hub:** align studio and cortex packages with enterprise scopes (@tupynambalucas) ([a0f878c](https://github.com/tupynambalucas-dev/platform/commit/a0f878cfd9ddb6ccef788864937d5ce8603ea6d2))
- **corporate:** configure corporate workloads, multi-cluster overlays, and skaffold development pipeline (@tupynambalucas) ([f59bb7c](https://github.com/tupynambalucas-dev/platform/commit/f59bb7c6768e7012da4fc208f51d6a314b643325))
- **observability:** add Grafana, Loki, Tempo, and Prometheus configurations (@tupynambalucas) ([bc6c5c1](https://github.com/tupynambalucas-dev/platform/commit/bc6c5c19ca6868842dd8cca879d679521e297d93))

### Bug Fixes

- remove hardcoded env domains from memory ingress and add dev patch (@tupynambalucas) ([0c4508f](https://github.com/tupynambalucas-dev/platform/commit/0c4508fc96489e515ee833c663af1380d8aced91))

### Documentation

- **agents:** standardize 30 platform routers and add studio/memory Layer-3 pairs (@tupynambalucas) ([#82](https://github.com/tupynambalucas-dev/platform/pull/82)) ([16f6513](https://github.com/tupynambalucas-dev/platform/commit/16f6513d0819470b2cade767fb8aee391c17916c))
- **changelog:** adopt docusaurus isolated link and committers standard (@tupynambalucas) ([#58](https://github.com/tupynambalucas-dev/platform/pull/58)) ([0e2e00e](https://github.com/tupynambalucas-dev/platform/commit/0e2e00e17361a08905e1d8e9099c2fd92daaa26e))
- **changelog:** align with docusaurus pull request link format (@tupynambalucas) ([#54](https://github.com/tupynambalucas-dev/platform/pull/54)) ([15deb5a](https://github.com/tupynambalucas-dev/platform/commit/15deb5ad395ba516fbe154e0e071dfbb9ad1b977))
- **plans:** consolidate enterprise architecture artifacts, roadmap, and tunnel strategy (@tupynambalucas) ([4b96884](https://github.com/tupynambalucas-dev/platform/commit/4b9688401caf042aa340754e7b37ecd1a861e4c8))
- **k8s:** revert reference directory rename (@tupynambalucas) ([90aa841](https://github.com/tupynambalucas-dev/platform/commit/90aa841571943a26ef42fe10683004fe9184120b))
- **k8s:** rename references to reference and update plugin (@tupynambalucas) ([74ab967](https://github.com/tupynambalucas-dev/platform/commit/74ab967234803424f3bb10767d3069a5bc5ac87d))
- **agents:** enforce exact directory name for bounded contexts (@tupynambalucas) ([928f735](https://github.com/tupynambalucas-dev/platform/commit/928f7356f009fe7184e3d0790d82adc7b2fd44c3))
- formalize explicit bounded context constraints in AGENTS.md (@tupynambalucas) ([3f6c1fb](https://github.com/tupynambalucas-dev/platform/commit/3f6c1fbbd5b8c429f0ea0418c2b32e27859be846))
- **k8s:** flatten gitops-architecture into k8s/references (@tupynambalucas) ([e2ff207](https://github.com/tupynambalucas-dev/platform/commit/e2ff2078bcd4991d161892601cbf2613786e2d88))
- **k8s:** scaffold gitops-architecture docs and k8s-expert plugin (@tupynambalucas) ([aa10cd5](https://github.com/tupynambalucas-dev/platform/commit/aa10cd5b3a89a629d1e2ef1189ff1cca39d4069f))

### Code Refactoring

- **hooks:** migrate from husky to lefthook and purge lint-staged (@tupynambalucas) ([#55](https://github.com/tupynambalucas-dev/platform/pull/55)) ([1472f5b](https://github.com/tupynambalucas-dev/platform/commit/1472f5b573bf3335eea43f4b70928b911e10ebcf))
- **k8s:** standardize github app environment variable names in env template (@tupynambalucas) ([#41](https://github.com/tupynambalucas-dev/platform/pull/41)) ([a49c683](https://github.com/tupynambalucas-dev/platform/commit/a49c6835e8d6e5a5904d46f2dd34ade0179480a9))
- **k8s:** decommission mcp-playwright from cluster infrastructure (@tupynambalucas) ([#35](https://github.com/tupynambalucas-dev/platform/pull/35)) ([d010a62](https://github.com/tupynambalucas-dev/platform/commit/d010a625856fcf944fa1513f9cf9d7f8ac2777d8))
- **k8s:** implement multi-cluster isolation, tunnel separation, and workspace readiness (@tupynambalucas) ([113373b](https://github.com/tupynambalucas-dev/platform/commit/113373b775d562de86ba93d3cc394f8a929bed20))
- **k8s:** separate helm and kustomize deployers in skaffold (@tupynambalucas) ([bec0ecc](https://github.com/tupynambalucas-dev/platform/commit/bec0ecca3312e98c44899359d0c7b347d7a2657d))
