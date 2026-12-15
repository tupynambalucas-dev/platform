import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface FileFingerprint {
  key: string;
  size: number;
  sha256: string;
  category: string;
}

export interface SyncAction {
  type: 'upload' | 'download' | 'rename' | 'skip';
  key: string;
  fromKey?: string;
  sha256: string;
  size: number;
  category: string;
  reason: string;
}

export interface DuplicateGroup {
  sha256: string;
  keys: string[];
  size: number;
}

export interface SyncPlan {
  direction: 'push' | 'pull' | 'audit';
  actions: SyncAction[];
  duplicates: DuplicateGroup[];
  summary: {
    uploads: number;
    downloads: number;
    renames: number;
    skips: number;
    duplicateGroups: number;
  };
}

export function deriveCategory(key: string): string {
  const normalized = key.replace(/^\/+/, '');
  const firstSegment = normalized.split('/')[0];
  return firstSegment && firstSegment.length > 0 ? firstSegment : 'uncategorized';
}

export function computeSha256Buffer(data: Uint8Array): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function computeSha256File(filePath: string): string {
  const content = fs.readFileSync(filePath);
  return computeSha256Buffer(content);
}

export function scanLocalDirectory(baseDir: string, allowedPrefixes: string[]): FileFingerprint[] {
  const results: FileFingerprint[] = [];
  const normalizedPrefixes = allowedPrefixes.map((p) => p.replace(/^\/+|\/+$/g, ''));

  const walk = (currentDir: string): void => {
    if (!fs.existsSync(currentDir)) return;
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && !entry.name.startsWith('~') && entry.name !== '.DS_Store') {
        const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
        const matchesPrefix =
          normalizedPrefixes.length === 0 ||
          normalizedPrefixes.some((prefix) => rel === prefix || rel.startsWith(`${prefix}/`));
        if (!matchesPrefix) continue;

        const stat = fs.statSync(fullPath);
        results.push({
          key: rel,
          size: stat.size,
          sha256: computeSha256File(fullPath),
          category: deriveCategory(rel),
        });
      }
    }
  };

  walk(baseDir);
  return results.sort((a, b) => a.key.localeCompare(b.key));
}

export function detectDuplicates(files: FileFingerprint[]): DuplicateGroup[] {
  const byHash = new Map<string, FileFingerprint[]>();
  for (const file of files) {
    if (!file.sha256) continue;
    const group = byHash.get(file.sha256) ?? [];
    group.push(file);
    byHash.set(file.sha256, group);
  }

  const duplicates: DuplicateGroup[] = [];
  for (const [sha256, group] of byHash.entries()) {
    if (group.length > 1) {
      duplicates.push({
        sha256,
        keys: group.map((g) => g.key).sort(),
        size: group[0]?.size ?? 0,
      });
    }
  }
  return duplicates.sort((a, b) => a.sha256.localeCompare(b.sha256));
}

export function computeSyncPlan(
  direction: 'push' | 'pull' | 'audit',
  localFiles: FileFingerprint[],
  remoteFiles: FileFingerprint[],
): SyncPlan {
  const localByKey = new Map(localFiles.map((f) => [f.key, f]));
  const remoteByKey = new Map(remoteFiles.map((f) => [f.key, f]));

  const orphanRemoteByHash = new Map<string, FileFingerprint[]>();
  for (const remote of remoteFiles) {
    if (!localByKey.has(remote.key) && remote.sha256) {
      const list = orphanRemoteByHash.get(remote.sha256) ?? [];
      list.push(remote);
      orphanRemoteByHash.set(remote.sha256, list);
    }
  }

  const orphanLocalByHash = new Map<string, FileFingerprint[]>();
  for (const local of localFiles) {
    if (!remoteByKey.has(local.key) && local.sha256) {
      const list = orphanLocalByHash.get(local.sha256) ?? [];
      list.push(local);
      orphanLocalByHash.set(local.sha256, list);
    }
  }

  const actions: SyncAction[] = [];

  if (direction === 'push' || direction === 'audit') {
    for (const local of localFiles) {
      const remote = remoteByKey.get(local.key);
      if (
        remote &&
        (remote.sha256 === local.sha256 || (!remote.sha256 && remote.size === local.size))
      ) {
        actions.push({
          type: 'skip',
          key: local.key,
          sha256: local.sha256,
          size: local.size,
          category: local.category,
          reason: 'Already synchronized (matching content hash)',
        });
        continue;
      }

      const renameCandidates = !remote ? orphanRemoteByHash.get(local.sha256) : undefined;
      if (renameCandidates && renameCandidates.length > 0) {
        const oldRemote = renameCandidates.shift();
        if (oldRemote) {
          actions.push({
            type: 'rename',
            key: local.key,
            fromKey: oldRemote.key,
            sha256: local.sha256,
            size: local.size,
            category: local.category,
            reason: `Detected rename from ${oldRemote.key} (identical SHA-256)`,
          });
          continue;
        }
      }

      actions.push({
        type: 'upload',
        key: local.key,
        sha256: local.sha256,
        size: local.size,
        category: local.category,
        reason: remote ? 'Content hash changed locally' : 'New local asset',
      });
    }
  } else {
    for (const remote of remoteFiles) {
      const local = localByKey.get(remote.key);
      if (
        local &&
        (local.sha256 === remote.sha256 || (!remote.sha256 && local.size === remote.size))
      ) {
        actions.push({
          type: 'skip',
          key: remote.key,
          sha256: remote.sha256 || local.sha256,
          size: remote.size,
          category: remote.category,
          reason: 'Already synchronized locally',
        });
        continue;
      }

      const renameCandidates =
        !local && remote.sha256 ? orphanLocalByHash.get(remote.sha256) : undefined;
      if (renameCandidates && renameCandidates.length > 0) {
        const oldLocal = renameCandidates.shift();
        if (oldLocal) {
          actions.push({
            type: 'rename',
            key: remote.key,
            fromKey: oldLocal.key,
            sha256: remote.sha256,
            size: remote.size,
            category: remote.category,
            reason: `Detected remote rename from ${oldLocal.key} (identical SHA-256)`,
          });
          continue;
        }
      }

      actions.push({
        type: 'download',
        key: remote.key,
        sha256: remote.sha256,
        size: remote.size,
        category: remote.category,
        reason: local ? 'Remote asset updated' : 'New remote asset',
      });
    }
  }

  const duplicates = detectDuplicates(direction === 'pull' ? remoteFiles : localFiles);

  return {
    direction,
    actions,
    duplicates,
    summary: {
      uploads: actions.filter((a) => a.type === 'upload').length,
      downloads: actions.filter((a) => a.type === 'download').length,
      renames: actions.filter((a) => a.type === 'rename').length,
      skips: actions.filter((a) => a.type === 'skip').length,
      duplicateGroups: duplicates.length,
    },
  };
}
