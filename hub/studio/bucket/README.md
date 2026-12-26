# Studio Bucket Synchronizer (`@tupynambalucas-dev/studio-bucket`)

Dynamic asset synchronization engine for the Studio workspace providing bidirectional (`push` and `pull`) replication of web-ready assets and raw creative backups with Cloudflare R2 Object Storage (`platform/hub/studio/bucket`).

---

## 1. Architecture Overview

The sync tool uses clean domain separation and dependency injection, abstracting the S3-compatible storage provider and filesystem scanner:

```mermaid
graph TD
    direction TD
    subgraph "CLI Entrypoints"
        Push["push.command.ts (CLI)"]
        Pull["pull.command.ts (CLI)"]
    end

    subgraph "Orchestration"
        Orch["AssetSyncOrchestrator"]
    end

    subgraph "Service Interfaces"
        IF_Disc["IAssetDiscoveryService"]
        IF_Store["IAssetUploaderService / IAssetDownloaderService / IAssetSearchService"]
    end

    subgraph "Infrastructure Adapters"
        Glob["GlobAssetDiscoveryService (Filesystem)"]
        S3["BucketStorageService (Cloudflare R2 AWS SDK)"]
    end

    Push --> Orch
    Pull --> Orch
    Orch --> IF_Disc
    Orch --> IF_Store
    Glob -.->|implements| IF_Disc
    S3 -.->|implements| IF_Store
```

---

## 2. Directory Structure

- **[src/application/](./src/application/)**: Coordinates the main sync sequence by comparing file sizes and hashes to prevent redundant writes.
- **[src/config/](./src/config/)**: Loads, parses, and validates synchronizer variables from `.env.studio.bucket`.
- **[src/services/](./src/services/)**: S3-compatible R2 storage integrations and glob filesystem discovery implementations.
- **[src/infrastructure/cli/](./src/infrastructure/cli/)**: Interactive console push/pull command orchestration.

---

## 3. Optimization & Free-Tier Safety

To operate safely within Cloudflare R2 free-tier limits (10 GB storage, 1M Class A ops/month, 10M Class B ops/month):

- **Zero Redundant Writes**: Uses local hash calculation and remote ETag/metadata comparison.
- **Direct Root Uploads**: Uploads map cleanly to bucket keys based on `studio/assets/src/assets-manifest.json`.
- **Dynamic File Discovery**: Targets declared asset structures without scanning build artifacts.

---

## 4. Environment Configuration

Copy [`.env.studio.bucket.example`](./.env.studio.bucket.example) to git-ignored `.env.studio.bucket` or inject via Infisical CLI:

```properties
# Cloudflare R2 account identifier
CLOUDFLARE_R2_ACCOUNT_ID=<YOUR_CLOUDFLARE_R2_ACCOUNT_ID>

# Public Web Assets Bucket Configuration (CI/CD and CDN Safe)
CLOUDFLARE_R2_ASSETS_ACCESS_KEY_ID=<YOUR_CLOUDFLARE_R2_ASSETS_ACCESS_KEY_ID>
CLOUDFLARE_R2_ASSETS_SECRET_ACCESS_KEY=<YOUR_CLOUDFLARE_R2_ASSETS_SECRET_ACCESS_KEY>
CLOUDFLARE_R2_ASSETS_BUCKET_NAME=<YOUR_CLOUDFLARE_R2_ASSETS_BUCKET_NAME>
CLOUDFLARE_R2_ASSETS_PUBLIC_URL=<YOUR_CLOUDFLARE_R2_ASSETS_PUBLIC_URL>

# Private Creative/Design Bucket Configuration (Restricted to Designers)
CLOUDFLARE_R2_CREATIVE_ACCESS_KEY_ID=<YOUR_CLOUDFLARE_R2_CREATIVE_ACCESS_KEY_ID>
CLOUDFLARE_R2_CREATIVE_SECRET_ACCESS_KEY=<YOUR_CLOUDFLARE_R2_CREATIVE_SECRET_ACCESS_KEY>
CLOUDFLARE_R2_CREATIVE_BUCKET_NAME=<YOUR_CLOUDFLARE_R2_CREATIVE_BUCKET_NAME>
CLOUDFLARE_R2_CREATIVE_PUBLIC_URL=<YOUR_CLOUDFLARE_R2_CREATIVE_PUBLIC_URL>
```

---

## 5. Synchronization & Development Commands

```bash
# Run the interactive R2 sync wizard from monorepo root
pnpm studio:bucket

# Run unit tests, typecheck, and lint
pnpm --filter @tupynambalucas-dev/studio-bucket test
pnpm --filter @tupynambalucas-dev/studio-bucket typecheck
pnpm --filter @tupynambalucas-dev/studio-bucket lint
```

---

## 6. Navigation

- [AGENTS.md](./AGENTS.md): Package-level AI agent context router.
- [Studio Workspace](../README.md): Parent Studio documentation.
