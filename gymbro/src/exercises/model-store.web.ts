/**
 * Saved exercise models in the browser (GYM-241). expo-file-system does not store files on the web, so the browser
 * keeps them: each model is fetched with `cache: 'force-cache'` (the browser's own cache answers when it has the file,
 * even offline) and, where the browser has the Cache Storage API (https and localhost), also kept in a named cache,
 * which lets the app count the saved models, find them offline and clear them.
 *
 * The bytes are checked by size and sha256 (crypto.subtle; size only where the page is not secure) before they are
 * kept or played.
 */

import { checkFile, ServerAnswer, type ModelEntry, type ModelFile, type ModelStore, type Progress } from './model-core';

const CACHE = 'exercise-models';
/**
 * Clear empties the named cache, but a page cannot empty the browser's own HTTP cache, which would hand the same
 * files back with no download. So Clear remembers the paths it removed here, and the next download of each skips the
 * HTTP cache once (and refreshes it).
 */
const REFETCH = 'exercise-models-refetch';

function refetchList(): string[] {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(REFETCH) ?? '[]') as string[];
  } catch {
    return [];
  }
}
function setRefetchList(paths: string[]) {
  try {
    if (paths.length) globalThis.localStorage?.setItem(REFETCH, JSON.stringify(paths));
    else globalThis.localStorage?.removeItem(REFETCH);
  } catch {
    // Private mode without storage: the HTTP cache may answer once more, which only skips a download.
  }
}

function cacheApi(): CacheStorage | null {
  return typeof caches !== 'undefined' ? caches : null;
}

/** The cache key for a model: its path only, so the same file is found whatever the server address looks like. */
const keyFor = (entry: ModelEntry) => `/exercise-models/${entry.path}`;

async function sha256(data: ArrayBuffer): Promise<string | null> {
  const subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined;
  if (!subtle) return null;
  const digest = new Uint8Array(await subtle.digest('SHA-256', data));
  return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Reads the whole body, telling about progress as the chunks arrive. */
async function readAll(response: Response, total: number, onProgress: (p: Progress) => void): Promise<ArrayBuffer> {
  const reader = response.body?.getReader();
  if (!reader) return response.arrayBuffer();
  const parts: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    received += value.byteLength;
    onProgress({ received, total });
  }
  const out = new Uint8Array(received);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.byteLength;
  }
  return out.buffer;
}

export const modelStore: ModelStore = {
  async saved(entry) {
    const api = cacheApi();
    if (!api) return null;
    try {
      const cache = await api.open(CACHE);
      const hit = await cache.match(keyFor(entry));
      if (!hit) return null;
      const data = await hit.arrayBuffer();
      if (data.byteLength !== entry.bytes) {
        await cache.delete(keyFor(entry));
        return null;
      }
      return { kind: 'bytes', data };
    } catch {
      return null;
    }
  },

  async download(url, entry, onProgress, signal, again): Promise<ModelFile> {
    // The browser's cache answers first; after a broken file, or after Clear, it is skipped, or it would hand back
    // the same bytes.
    const refetch = refetchList();
    const skipCache = again || refetch.includes(entry.path);
    let response = await fetch(url, { cache: skipCache ? 'reload' : 'force-cache', signal });
    // An error answer the browser kept (a 404 from before the file was uploaded) must not stop Try again: ask again.
    if (!skipCache && (response.status === 404 || response.status === 400)) response = await fetch(url, { cache: 'reload', signal });
    if (!response.ok) {
      // Storage's words tell its 400 "not_found" (the file is not uploaded yet) from other 400s.
      const said = response.status === 400 ? await response.text().catch(() => '') : '';
      throw new ServerAnswer(response.status, said);
    }
    const data = await readAll(response, entry.bytes, onProgress);
    checkFile(entry, data.byteLength, await sha256(data));
    if (refetch.includes(entry.path)) setRefetchList(refetch.filter((path) => path !== entry.path));
    const api = cacheApi();
    if (api) {
      try {
        const cache = await api.open(CACHE);
        await cache.put(keyFor(entry), new Response(data, { headers: { 'content-type': 'model/gltf-binary', 'content-length': String(entry.bytes) } }));
        // Older versions of this exercise (a changed model has a new path).
        for (const request of await cache.keys()) {
          const path = new URL(request.url).pathname;
          if (path.startsWith(`/exercise-models/${entry.slug}/`) && path !== keyFor(entry)) await cache.delete(request);
        }
      } catch {
        // A full or blocked cache only means the model is downloaded again next time.
      }
    }
    return { kind: 'bytes', data };
  },

  async usage(known) {
    const api = cacheApi();
    if (!api) return { count: 0, bytes: 0, counted: false };
    const byKey = new Map(known.map((entry) => [keyFor(entry), entry.bytes]));
    try {
      const cache = await api.open(CACHE);
      let count = 0;
      let bytes = 0;
      for (const request of await cache.keys()) {
        const size = byKey.get(new URL(request.url).pathname);
        if (size !== undefined) {
          count += 1;
          bytes += size;
        }
      }
      return { count, bytes, counted: true };
    } catch {
      return { count: 0, bytes: 0, counted: false };
    }
  },

  async clear() {
    const api = cacheApi();
    if (!api) return;
    const removed = new Set(refetchList());
    try {
      const cache = await api.open(CACHE);
      for (const request of await cache.keys()) removed.add(new URL(request.url).pathname.replace(/^\/exercise-models\//, ''));
    } catch {
      // Nothing to list: nothing more to remember.
    }
    await api.delete(CACHE);
    setRefetchList([...removed]);
  },
};
