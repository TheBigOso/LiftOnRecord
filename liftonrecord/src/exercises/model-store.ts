/**
 * Saved exercise models on phones (GYM-241), with expo-file-system (approved by Ryan on 2026-12-09).
 * The browser keeps its own copies instead (model-store.web.ts).
 *
 * Files live in <document folder>/exercise-models/<slug>-<first 12 of sha256>.glb, two for each exercise
 * (the second one's slug ends in ".mask"). A download goes first to the cache
 * folder, is checked by size and sha256, and only then is moved in, so a saved file is never half a file (airplane
 * mode in the middle of a download leaves only a temporary file, which the next try replaces). Saved files are checked
 * by size each time they are used; a file of the wrong size is removed and downloaded again.
 */

import { Directory, File, Paths } from 'expo-file-system';

import { checkFile, KEEP_FREE, NoRoom, ServerAnswer, type ModelEntry, type ModelFile, type ModelStore, type Progress, type Still } from './model-core';

export type { Still };

const folder = () => new Directory(Paths.document, 'exercise-models');
const nameFor = (entry: ModelEntry) => `${entry.slug}-${entry.sha256.slice(0, 12)}.glb`;

function ensureFolder(): Directory {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

/** Older saved versions of this exercise (a model changed on the server gets a new name). */
function removeOldVersions(dir: Directory, entry: ModelEntry) {
  const keep = nameFor(entry);
  for (const item of dir.list()) {
    if (item instanceof File && item.name.startsWith(`${entry.slug}-`) && item.name !== keep && /^[0-9a-f]{12}\.glb$/.test(item.name.slice(entry.slug.length + 1))) {
      item.delete();
    }
  }
}

/** Android says ENOSPC or "No space left on device"; the free space is asked too, for a system that words it otherwise. */
function isFull(problem: unknown, bytes: number): boolean {
  return /ENOSPC|no space left/i.test(String((problem as Error)?.message ?? '')) || Paths.availableDiskSpace < bytes;
}

export const modelStore: ModelStore = {
  async saved(entry) {
    const file = new File(folder(), nameFor(entry));
    if (!file.exists) return null;
    if (file.size !== entry.bytes) {
      file.delete();
      return null;
    }
    return { kind: 'uri', uri: file.uri };
  },

  async download(url, entry, onProgress: (p: Progress) => void, signal?: AbortSignal): Promise<ModelFile> {
    if (Paths.availableDiskSpace < entry.bytes + KEEP_FREE) throw new NoRoom();
    const temp = new File(Paths.cache, `model-download-${entry.slug}-${Date.now()}.glb`);
    try {
      await File.downloadFileAsync(url, temp, {
        idempotent: true,
        signal,
        onProgress: ({ bytesWritten }) => onProgress({ received: bytesWritten, total: entry.bytes }),
      });
    } catch (problem) {
      const full = isFull(problem, entry.bytes);
      if (temp.exists) temp.delete();
      if (full) throw new NoRoom();
      // expo-file-system puts the HTTP status in the message when the server answered with an error.
      const status = Number(/\b([45]\d\d)\b/.exec(String((problem as Error)?.message ?? ''))?.[1] ?? 0);
      if (status) throw new ServerAnswer(status);
      throw problem;
    }
    try {
      checkFile(entry, temp.size, await temp.digest('SHA-256'));
    } catch (problem) {
      temp.delete();
      throw problem;
    }
    const dir = ensureFolder();
    const final = new File(dir, nameFor(entry));
    if (final.exists) final.delete();
    await temp.move(final);
    removeOldVersions(dir, entry);
    onProgress({ received: entry.bytes, total: entry.bytes });
    return { kind: 'uri', uri: final.uri };
  },

  read: (file) => (file.kind === 'uri' ? new File(file.uri).arrayBuffer() : Promise.resolve(file.data)),

  async usage(find) {
    const dir = folder();
    if (!dir.exists) return { count: 0, bytes: 0, counted: true };
    let count = 0;
    let bytes = 0;
    for (const item of dir.list()) {
      if (!(item instanceof File)) continue;
      bytes += item.size ?? 0;
      const entry = find(item.name.slice(0, -'-123456789012.glb'.length));
      if (entry && nameFor(entry) === item.name) count += 1;
    }
    return { count, bytes, counted: true };
  },

  async clear() {
    const dir = folder();
    if (dir.exists) dir.delete();
  },
};

// The still pictures (GYM-420) sit beside the models as <slug>-<first 12 of the model's sha256>.png, so the size shown
// in Profile counts them and Clear removes them.
const STILL = /^(.+)-([0-9a-f]{12})\.png$/;

export async function savedStills(): Promise<Record<string, Still>> {
  const dir = folder();
  const found: Record<string, Still> = {};
  if (!dir.exists) return found;
  for (const item of dir.list()) {
    const [, slug, code] = (item instanceof File && STILL.exec(item.name)) || [];
    if (slug) found[slug] = { source: { uri: item.uri }, code };
  }
  return found;
}

export async function saveStill(entry: ModelEntry, png: Uint8Array): Promise<Still> {
  const dir = ensureFolder();
  const code = entry.sha256.slice(0, 12);
  for (const item of dir.list()) {
    if (item instanceof File && STILL.exec(item.name)?.[1] === entry.slug) item.delete();
  }
  const file = new File(dir, `${entry.slug}-${code}.png`);
  file.create();
  file.write(png);
  return { source: { uri: file.uri }, code };
}
