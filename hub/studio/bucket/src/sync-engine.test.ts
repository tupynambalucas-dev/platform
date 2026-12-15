import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeSyncPlan, deriveCategory, detectDuplicates } from './sync-engine.js';

describe('studio-bucket content-addressed sync engine', () => {
  it('detects uploads, skips, renames, and duplicates deterministically', () => {
    const local = [
      { key: 'brand/logo-v2.svg', size: 120, sha256: 'hash-logo', category: 'brand' },
      { key: 'images/hero.webp', size: 500, sha256: 'hash-hero', category: 'images' },
      { key: 'images/hero-copy.webp', size: 500, sha256: 'hash-hero', category: 'images' },
      { key: 'fonts/nunito.woff2', size: 900, sha256: 'hash-font', category: 'fonts' },
    ];
    const remote = [
      { key: 'brand/logo-v1.svg', size: 120, sha256: 'hash-logo', category: 'brand' },
      { key: 'fonts/nunito.woff2', size: 900, sha256: 'hash-font', category: 'fonts' },
    ];

    const plan = computeSyncPlan('push', local, remote);
    assert.equal(plan.summary.renames, 1);
    assert.equal(plan.summary.skips, 1);
    assert.equal(plan.summary.uploads, 2);
    assert.equal(plan.summary.duplicateGroups, 1);

    const renameAction = plan.actions.find((a) => a.type === 'rename');
    assert.equal(renameAction?.fromKey, 'brand/logo-v1.svg');
    assert.equal(renameAction?.key, 'brand/logo-v2.svg');
  });

  it('plans pull downloads and local rename detection', () => {
    const local = [{ key: 'brand/old.svg', size: 100, sha256: 'hash-1', category: 'brand' }];
    const remote = [
      { key: 'brand/new.svg', size: 100, sha256: 'hash-1', category: 'brand' },
      { key: 'images/new-banner.png', size: 800, sha256: 'hash-2', category: 'images' },
    ];

    const plan = computeSyncPlan('pull', local, remote);
    assert.equal(plan.summary.renames, 1);
    assert.equal(plan.summary.downloads, 1);
    assert.equal(deriveCategory('brand/new.svg'), 'brand');
    assert.equal(detectDuplicates(remote).length, 0);
  });
});
