import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mime from 'mime-types';
import {
  computeSha256Buffer,
  computeSyncPlan,
  deriveCategory,
  scanLocalDirectory,
  type FileFingerprint,
} from './sync-engine.js';
import type { BucketManifest } from './bucket.interface.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const studioDir = path.resolve(__dirname, '../..');
const manifestPath = path.resolve(studioDir, 'assets/src/assets-manifest.json');

interface CloudflareR2ListItem {
  key: string;
  size: number;
  etag?: string;
  custom_metadata?: Record<string, string>;
}

interface CloudflareR2ListResponse {
  success: boolean;
  result?: CloudflareR2ListItem[];
  result_info?: { cursor?: string; is_truncated?: boolean };
  errors?: Array<{ code: number; message: string }>;
}

async function listRemoteR2Objects(
  accountId: string,
  bucketName: string,
  apiToken: string,
): Promise<FileFingerprint[]> {
  const results: FileFingerprint[] = [];
  let cursor: string | undefined;

  do {
    const url = new URL(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects`,
    );
    url.searchParams.set('per_page', '100');
    if (cursor !== undefined && cursor !== '') url.searchParams.set('cursor', cursor);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${apiToken}` },
    });
    const data = (await res.json()) as CloudflareR2ListResponse;
    if (!res.ok || !data.success) {
      throw new Error(`R2 list failed (${res.status}): ${JSON.stringify(data.errors)}`);
    }

    for (const item of data.result ?? []) {
      results.push({
        key: item.key,
        size: item.size,
        sha256: item.custom_metadata?.sha256 ?? '',
        category: item.custom_metadata?.category ?? deriveCategory(item.key),
      });
    }

    cursor = data.result_info?.is_truncated === true ? data.result_info.cursor : undefined;
  } while (cursor !== undefined && cursor !== '');

  return results;
}

async function uploadR2Object(
  accountId: string,
  bucketName: string,
  apiToken: string,
  key: string,
  filePath: string,
  sha256: string,
  category: string,
): Promise<void> {
  const body = fs.readFileSync(filePath);
  const lookupResult = mime.lookup(filePath);
  const contentType = typeof lookupResult === 'string' ? lookupResult : 'application/octet-stream';
  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${encodedKey}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': contentType,
        'cf-r2-custom-metadata': JSON.stringify({ sha256, category }),
      },
      body,
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`R2 PUT failed for ${key} (${res.status}): ${errText}`);
  }
}

async function downloadR2Object(
  accountId: string,
  bucketName: string,
  apiToken: string,
  key: string,
  destPath: string,
): Promise<string> {
  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${encodedKey}`,
    {
      headers: { Authorization: `Bearer ${apiToken}` },
    },
  );
  if (!res.ok) {
    throw new Error(`R2 GET failed for ${key} (${res.status})`);
  }

  const buffer = new Uint8Array(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buffer);
  return computeSha256Buffer(buffer);
}

async function deleteR2Object(
  accountId: string,
  bucketName: string,
  apiToken: string,
  key: string,
): Promise<void> {
  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${encodedKey}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${apiToken}` },
    },
  );
  if (!res.ok) {
    throw new Error(`R2 DELETE failed for ${key} (${res.status})`);
  }
}

async function run(): Promise<void> {
  const args = process.argv.slice(2);
  const direction = (args[0] as 'push' | 'pull' | 'audit' | undefined) ?? 'audit';
  const bucketArgIdx = args.indexOf('--bucket');
  const targetBucket =
    bucketArgIdx >= 0 ? (args[bucketArgIdx + 1] as 'assets' | 'creative' | 'all') : 'assets';
  const dryRun = args.includes('--dry-run');
  const applyRenames = args.includes('--apply-renames');

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? '2a6c94a31c5d23bc9d9d1c208036a274';
  const apiToken =
    process.env.CLOUDFLARE_STUDIO_MANAGER_API_TOKEN ?? process.env.CLOUDFLARE_API_TOKEN;

  if (apiToken === undefined || apiToken === '') {
    console.error(
      'Missing CLOUDFLARE_STUDIO_MANAGER_API_TOKEN or CLOUDFLARE_API_TOKEN in environment.',
    );
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as BucketManifest;
  const targets: Array<{
    key: 'assets' | 'creative';
    bucketName: string;
    baseDir: string;
    prefixes: string[];
  }> = [];

  if (targetBucket === 'assets' || targetBucket === 'all') {
    targets.push({
      key: 'assets',
      bucketName: manifest.buckets.assets.name,
      baseDir: path.join(studioDir, 'assets', 'src'),
      prefixes: manifest.buckets.assets.push,
    });
  }
  if (targetBucket === 'creative' || targetBucket === 'all') {
    targets.push({
      key: 'creative',
      bucketName: manifest.buckets.creative.name,
      baseDir: path.join(studioDir, 'creative'),
      prefixes: manifest.buckets.creative.push,
    });
  }

  for (const target of targets) {
    const localFiles = scanLocalDirectory(target.baseDir, target.prefixes);
    const remoteFiles = await listRemoteR2Objects(accountId, target.bucketName, apiToken);
    const plan = computeSyncPlan(direction, localFiles, remoteFiles);

    console.info(
      `[studio-sync] bucket=${target.bucketName} direction=${direction} dryRun=${String(dryRun)} summary=${JSON.stringify(plan.summary)}`,
    );

    if (plan.duplicates.length > 0) {
      console.warn(`[studio-sync] Detected ${plan.duplicates.length} duplicate group(s):`);
      for (const dup of plan.duplicates) {
        console.warn(`  sha256=${dup.sha256.slice(0, 12)} keys=${dup.keys.join(', ')}`);
      }
    }

    if (dryRun || direction === 'audit') {
      for (const action of plan.actions) {
        if (action.type !== 'skip') {
          console.info(`  [${action.type.toUpperCase()}] ${action.key} (${action.reason})`);
        }
      }
      continue;
    }

    for (const action of plan.actions) {
      if (action.type === 'skip') continue;

      if (action.type === 'upload') {
        const localPath = path.join(target.baseDir, action.key);
        await uploadR2Object(
          accountId,
          target.bucketName,
          apiToken,
          action.key,
          localPath,
          action.sha256,
          action.category,
        );
        console.info(`  [UPLOADED] ${action.key}`);
      } else if (action.type === 'rename' && direction === 'push') {
        const localPath = path.join(target.baseDir, action.key);
        await uploadR2Object(
          accountId,
          target.bucketName,
          apiToken,
          action.key,
          localPath,
          action.sha256,
          action.category,
        );
        if (applyRenames && action.fromKey !== undefined && action.fromKey !== '') {
          await deleteR2Object(accountId, target.bucketName, apiToken, action.fromKey);
          console.info(`  [RENAMED] ${action.fromKey} -> ${action.key}`);
        } else {
          console.info(
            `  [COPIED-RENAME] ${action.fromKey ?? ''} -> ${action.key} (pass --apply-renames to delete old key)`,
          );
        }
      } else if (action.type === 'download') {
        const destPath = path.join(target.baseDir, action.key);
        await downloadR2Object(accountId, target.bucketName, apiToken, action.key, destPath);
        console.info(`  [DOWNLOADED] ${action.key}`);
      } else if (direction === 'pull' && action.fromKey !== undefined && action.fromKey !== '') {
        const srcPath = path.join(target.baseDir, action.fromKey);
        const destPath = path.join(target.baseDir, action.key);
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        if (applyRenames) {
          fs.renameSync(srcPath, destPath);
          console.info(`  [RENAMED-LOCAL] ${action.fromKey} -> ${action.key}`);
        } else {
          fs.copyFileSync(srcPath, destPath);
          console.info(`  [COPIED-LOCAL] ${action.fromKey} -> ${action.key}`);
        }
      }
    }
  }
}

void run().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
