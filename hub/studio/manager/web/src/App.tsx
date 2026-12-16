import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  FolderLock,
  Globe,
  Pencil,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';

interface AssetItem {
  key: string;
  size: number;
  etag: string;
  uploaded: string;
  contentType: string;
  sha256: string;
  category: string;
  cdnUrl: string | null;
}

interface DuplicateGroup {
  sha256: string;
  keys: string[];
}

interface AssetsListResponse {
  bucket: 'assets' | 'creative';
  user: string;
  count: number;
  duplicates: DuplicateGroup[];
  items: AssetItem[];
}

const ASSET_CATEGORIES = ['brand', 'images', 'three', 'fonts', 'icons'];
const CREATIVE_CATEGORIES = ['photoshop', 'illustrator', 'blender', 'premiere'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function App(): React.ReactElement {
  const [bucket, setBucket] = useState<'assets' | 'creative'>('assets');
  const [items, setItems] = useState<AssetItem[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [userEmail, setUserEmail] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [uploadCategory, setUploadCategory] = useState<string>('images');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [dragging, setDragging] = useState<boolean>(false);

  const categories = bucket === 'assets' ? ASSET_CATEGORIES : CREATIVE_CATEGORIES;

  const loadAssets = useCallback(async (targetBucket: 'assets' | 'creative') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/assets?bucket=${targetBucket}`);
      if (!res.ok) {
        setStatusMsg(`Failed to load assets (${res.status})`);
        return;
      }
      const data = (await res.json()) as AssetsListResponse;
      setItems(data.items);
      setDuplicates(data.duplicates);
      setUserEmail(data.user);
      setStatusMsg('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSelectedCategory('all');
    setUploadCategory(bucket === 'assets' ? 'images' : 'photoshop');
    void loadAssets(bucket);
  }, [bucket, loadAssets]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (search && !item.key.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [items, selectedCategory, search]);

  const handleUploadFiles = async (fileList: FileList | null): Promise<void> => {
    if (!fileList || fileList.length === 0) return;
    setLoading(true);
    const notes: string[] = [];
    try {
      for (const file of Array.from(fileList)) {
        const form = new FormData();
        form.append('bucket', bucket);
        form.append('category', uploadCategory);
        form.append('file', file);
        const res = await fetch('/api/v1/assets/upload', { method: 'POST', body: form });
        const body = (await res.json()) as {
          key?: string;
          duplicateOf?: string | null;
          error?: string;
        };
        if (!res.ok) {
          notes.push(`Error uploading ${file.name}: ${body.error ?? res.status}`);
        } else if (
          body.duplicateOf !== undefined &&
          body.duplicateOf !== null &&
          body.duplicateOf !== ''
        ) {
          notes.push(
            `Uploaded ${body.key ?? file.name} (duplicate content of ${body.duplicateOf})`,
          );
        } else {
          notes.push(`Uploaded ${body.key ?? file.name}`);
        }
      }
      setStatusMsg(notes.join(' | '));
      await loadAssets(bucket);
    } finally {
      setLoading(false);
    }
  };

  const handleRename = async (item: AssetItem): Promise<void> => {
    const nextKey = window.prompt('New object key (category/filename):', item.key);
    if (nextKey === null || nextKey === '' || nextKey === item.key) return;
    const res = await fetch('/api/v1/assets/rename', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bucket, fromKey: item.key, toKey: nextKey, deleteOriginal: true }),
    });
    if (res.ok) {
      setStatusMsg(`Renamed ${item.key} -> ${nextKey}`);
      await loadAssets(bucket);
    }
  };

  const handleDelete = async (item: AssetItem): Promise<void> => {
    if (!window.confirm(`Delete ${item.key} from ${bucket}?`)) return;
    const res = await fetch(`/api/v1/assets?bucket=${bucket}&key=${encodeURIComponent(item.key)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setStatusMsg(`Deleted ${item.key}`);
      await loadAssets(bucket);
    }
  };

  const copyCdnUrl = async (url: string): Promise<void> => {
    await navigator.clipboard.writeText(url);
    setStatusMsg(`Copied CDN URL: ${url}`);
  };

  return (
    <div className="min-h-screen bg-[#F6F6F7] text-[#0F0F0F]">
      <header className="bg-[#1C1C21] text-white border-b border-[#2A2A30]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#AA77A7] font-semibold">
              Zero Trust Asset Control Plane
            </p>
            <h1 className="text-xl font-bold">tupynambalucas.dev Studio Manager</h1>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#E2E2E9]">
            <span>{userEmail || 'Cloudflare Access Authenticated'}</span>
            <button
              type="button"
              onClick={() => void loadAssets(bucket)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#4C4D9A] px-3 py-1.5 text-white hover:bg-[#2E55A3] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBucket('assets')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium cursor-pointer border ${
              bucket === 'assets'
                ? 'bg-[#4C4D9A] text-white border-[#4C4D9A]'
                : 'bg-white text-[#2B2B30] border-[#E2E2E9]'
            }`}
          >
            <Globe className="w-4 h-4" />
            Public CDN (tupynambalucas-studio-assets)
          </button>
          <button
            type="button"
            onClick={() => setBucket('creative')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium cursor-pointer border ${
              bucket === 'creative'
                ? 'bg-[#1C1C21] text-white border-[#1C1C21]'
                : 'bg-white text-[#2B2B30] border-[#E2E2E9]'
            }`}
          >
            <FolderLock className="w-4 h-4" />
            Private Creative (tupynambalucas-studio-creative)
          </button>
        </div>

        <section
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleUploadFiles(e.dataTransfer.files);
          }}
          className={`rounded-xl border-2 border-dashed p-6 bg-white transition-colors ${
            dragging ? 'border-[#4C4D9A] bg-[#4C4D9A]/5' : 'border-[#E2E2E9]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <UploadCloud className="w-8 h-8 text-[#4C4D9A]" />
              <div>
                <h2 className="font-semibold text-base">
                  Upload to {bucket === 'assets' ? 'Public CDN' : 'Private Creative'}
                </h2>
                <p className="text-sm text-[#7E7E86]">
                  Drag and drop files here or select from disk. SHA-256 checksums are computed
                  automatically for duplicate and rename tracking.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="rounded-md border border-[#E2E2E9] px-3 py-2 text-sm bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    /{cat}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 rounded-md bg-[#2E55A3] px-4 py-2 text-sm font-medium text-white hover:bg-[#4C4D9A] cursor-pointer">
                Choose Files
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleUploadFiles(e.target.files)}
                />
              </label>
            </div>
          </div>
          {statusMsg && (
            <p className="mt-4 text-sm font-medium text-[#2E55A3] bg-[#2E55A3]/10 rounded-md px-3 py-2">
              {statusMsg}
            </p>
          )}
        </section>

        {duplicates.length > 0 && (
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
              <AlertTriangle className="w-4 h-4" />
              {duplicates.length} duplicate SHA-256 group(s) detected in {bucket}
            </div>
            <ul className="text-xs text-amber-800 space-y-1">
              {duplicates.map((group) => (
                <li key={group.sha256}>
                  <code>{group.sha256.slice(0, 12)}</code>: {group.keys.join(', ')}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="bg-white rounded-xl border border-[#E2E2E9] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#4C4D9A] text-white'
                    : 'bg-[#F6F6F7] text-[#2B2B30]'
                }`}
              >
                All ({items.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#4C4D9A] text-white'
                      : 'bg-[#F6F6F7] text-[#2B2B30]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by key..."
              className="rounded-md border border-[#E2E2E9] px-3 py-1.5 text-sm w-64"
            />
          </div>

          {loading ? (
            <p className="text-sm text-[#7E7E86] py-8 text-center">Loading objects from R2...</p>
          ) : filteredItems.length === 0 ? (
            <p className="text-sm text-[#7E7E86] py-8 text-center">No objects found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E2E9] text-xs uppercase text-[#7E7E86]">
                  <tr>
                    <th className="py-2 pr-4">Key</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Size</th>
                    <th className="py-2 pr-4">SHA-256</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E2E9]">
                  {filteredItems.map((item) => (
                    <tr key={item.key} className="hover:bg-[#F6F6F7]/60">
                      <td className="py-2.5 pr-4 font-mono text-xs">{item.key}</td>
                      <td className="py-2.5 pr-4">
                        <span className="inline-block rounded bg-[#4C4D9A]/10 text-[#4C4D9A] px-2 py-0.5 text-xs font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-[#7E7E86]">
                        {formatBytes(item.size)}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-[#7E7E86]">
                        {item.sha256 ? item.sha256.slice(0, 12) : 'legacy'}
                      </td>
                      <td className="py-2.5 text-right space-x-2 whitespace-nowrap">
                        {item.cdnUrl !== null && item.cdnUrl !== '' && (
                          <button
                            type="button"
                            onClick={() => void copyCdnUrl(item.cdnUrl ?? '')}
                            title="Copy CDN URL"
                            className="inline-flex items-center gap-1 rounded border border-[#E2E2E9] px-2 py-1 text-xs hover:bg-[#F6F6F7] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            CDN
                          </button>
                        )}
                        <a
                          href={`/api/v1/assets/download?bucket=${bucket}&key=${encodeURIComponent(item.key)}`}
                          className="inline-flex items-center gap-1 rounded border border-[#E2E2E9] px-2 py-1 text-xs hover:bg-[#F6F6F7]"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleRename(item)}
                          className="inline-flex items-center gap-1 rounded border border-[#E2E2E9] px-2 py-1 text-xs hover:bg-[#F6F6F7] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 text-red-700 px-2 py-1 text-xs hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
