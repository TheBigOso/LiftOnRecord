/**
 * Where an exercise's 3D model comes from (GYM-241), without any phone or browser code, so the rules can be unit
 * tested with fakes (model-source.test.ts). model-source.ts wires it to the real manifest, the bundled models and the
 * platform store (model-store.ts on phones with expo-file-system, model-store.web.ts in the browser cache).
 *
 * Since GYM-417 each exercise is two files: the movement with the equipment, and its mask, the picture that says where
 * the skin turns red. For each of the two:
 * 1. Saved on this device before, and still the right size: play the saved copy, with no network.
 * 2. Otherwise download <address>/<path>, check its size and sha256 and only then save it. A file that arrives broken
 *    (wrong size or sha256) is fetched once more; broken twice is an error.
 * 3. No connection and not saved: a clear error that says so, with Try again in the player.
 */

/** One file to download. `sha256` may be only its first letters (the app's list keeps 12). */
export type ModelEntry = { slug: string; path: string; bytes: number; sha256: string };
/** An exercise's two files. The mask's slug ends in ".mask". */
export type ExerciseFiles = { model: ModelEntry; mask: ModelEntry };

/** A saved still picture of a downloaded exercise (GYM-420): what expo-image shows, and the check code of the model it was taken from. */
export type Still = { source: { uri: string }; code: string };

/** A file ready to read: a saved file's address (phones), or the bytes themselves (web). */
export type ModelFile = { kind: 'uri'; uri: string } | { kind: 'bytes'; data: ArrayBuffer };
/** What the player loads. */
export type PlayFiles = { model: ModelFile; mask: ModelFile };

export type Progress = { received: number; total: number };

export type ModelErrorKind = 'offline' | 'slow' | 'full' | 'broken' | 'server' | 'missing';

export class ModelError extends Error {
  kind: ModelErrorKind;
  constructor(kind: ModelErrorKind, message: string) {
    super(message);
    this.kind = kind;
    this.name = 'ModelError';
  }
}

/** The file that arrived is not the file in the manifest (thrown by a store, caught here to fetch once more). */
export class BrokenDownload extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BrokenDownload';
  }
}

/** The device has no room for the file (GYM-447): not the same as having no connection. */
export class NoRoom extends Error {
  constructor() {
    super('No space left on this device.');
    this.name = 'NoRoom';
  }
}

/**
 * Free space a download always leaves alone, so the sets being logged can still be saved (GYM-447). Android keeps the last
 * part for itself: on the emulator the app could write nothing with 100 MB reported free, and could with 150 MB.
 */
export const KEEP_FREE = 300 * 1024 * 1024;

/** A failed request that did reach the server (for example 404 or 500): not the same as having no connection. */
export class ServerAnswer extends Error {
  status: number;
  constructor(status: number) {
    super(`The server answered ${status}.`);
    this.status = status;
    this.name = 'ServerAnswer';
  }
}

/** The place models are saved: the document folder on phones, the browser's cache on the web. */
export interface ModelStore {
  /** The saved copy of this exact model, checked by size, or null. A saved file of the wrong size is removed. */
  saved(entry: ModelEntry): Promise<ModelFile | null>;
  /**
   * Downloads the model, checks size and sha256, saves it (never half a file: a download goes to a temporary place
   * and is moved in only once it checks out) and removes older versions of the same exercise.
   * Throws BrokenDownload when the file does not check out, ServerAnswer for an HTTP error, NoRoom when the device is full, anything else when the
   * request could not be made (no connection). `again` is true on the second try after a broken file, so a cache
   * on the way (the browser's) must be skipped.
   */
  download(url: string, entry: ModelEntry, onProgress: (p: Progress) => void, signal?: AbortSignal, again?: boolean): Promise<ModelFile>;
  /** The bytes of a file this store handed out. */
  read(file: ModelFile): Promise<ArrayBuffer>;
  /** What is saved now: the number of exercises (`find` gives the file a slug has now) and the bytes of everything. `counted` is false where the store cannot tell. */
  usage(find: (slug: string) => ModelEntry | undefined): Promise<{ count: number; bytes: number; counted: boolean }>;
  /** Removes every saved model. */
  clear(): Promise<void>;
}

export const MESSAGES = {
  offline: 'No connection, and this exercise is not saved on this device yet. Connect to the internet and press Try again.',
  slow: 'The download stopped: the connection is too slow right now. Press Try again in a moment.',
  full: 'There is no room to save the 3D animation. Free up some space on your phone, so your sets keep saving too, then press Try again.',
  broken: 'The 3D animation arrived broken twice. Press Try again in a moment.',
  server: 'The server could not send the 3D animation right now. Press Try again in a moment.',
  missing: 'This exercise has no 3D animation yet.',
} as const;

export type ModelSourceDeps = {
  /** The files of an exercise, or undefined when it has no model. */
  find: (slug: string) => ExerciseFiles | undefined;
  /** The address the paths are under. */
  address: string;
  store: ModelStore;
  /** A download that brings nothing for this long has failed (GYM-435). */
  stuckMs?: number;
};

/** The public address of a file. */
export function modelUrl(address: string, path: string): string {
  return `${address.replace(/\/+$/, '')}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

export function createModelSource({ find, address, store, stuckMs = 30000 }: ModelSourceDeps) {
  // One download per model at a time: opening an exercise while Save for offline fetches it shares the same download.
  const running = new Map<string, { promise: Promise<PlayFiles>; listeners: Set<(p: Progress) => void>; last?: Progress }>();

  /** True when this exercise has a model. */
  function has(slug: string): boolean {
    return find(slug) !== undefined;
  }

  /** Both files when both are saved, else null. */
  async function savedFiles({ model, mask }: ExerciseFiles): Promise<PlayFiles | null> {
    const first = await store.saved(model);
    const second = first && (await store.saved(mask));
    return first && second ? { model: first, mask: second } : null;
  }

  /** True when the model plays with no network. */
  async function isSaved(slug: string): Promise<boolean> {
    const files = find(slug);
    return files ? (await savedFiles(files)) !== null : false;
  }

  async function fetchChecked(entry: ModelEntry, tell: (p: Progress) => void, signal?: AbortSignal): Promise<ModelFile> {
    const url = modelUrl(address, entry.path);
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        tell({ received: 0, total: entry.bytes });
        return await store.download(url, entry, tell, signal, attempt > 0);
      } catch (problem) {
        if (problem instanceof BrokenDownload) continue;
        if (problem instanceof ServerAnswer) throw new ModelError('server', MESSAGES.server);
        if (problem instanceof NoRoom) throw new ModelError('full', MESSAGES.full);
        if ((problem as { name?: string })?.name === 'AbortError') throw problem;
        throw new ModelError('offline', MESSAGES.offline);
      }
    }
    throw new ModelError('broken', MESSAGES.broken);
  }

  /** Downloads whichever of the two files is not saved yet. The progress is of both together. */
  async function fetchBoth({ model, mask }: ExerciseFiles, tell: (p: Progress) => void, signal?: AbortSignal): Promise<PlayFiles> {
    const total = model.bytes + mask.bytes;
    const one = async (entry: ModelEntry, before: number) =>
      (await store.saved(entry)) ?? (await fetchChecked(entry, (p) => tell({ received: before + p.received, total }), signal));
    return { model: await one(model, 0), mask: await one(mask, model.bytes) };
  }

  /** Runs a download and gives up when no byte arrives for `stuckMs`, so nobody waits for a dead connection and Try again starts afresh. */
  function givingUp<T>(run: (alive: () => void, signal: AbortSignal) => Promise<T>, signal?: AbortSignal): Promise<T> {
    const stop = new AbortController();
    signal?.addEventListener('abort', () => stop.abort());
    return new Promise<T>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const alive = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          reject(new ModelError('slow', MESSAGES.slow));
          stop.abort();
        }, stuckMs);
      };
      alive();
      run(alive, stop.signal)
        .then(resolve, reject)
        .finally(() => {
          clearTimeout(timer);
          timer = undefined;
        });
    });
  }

  /**
   * The files to play for this exercise. `onProgress` hears about a download (none for a saved model).
   * Throws a ModelError with a message to show.
   */
  async function get(slug: string, onProgress?: (p: Progress) => void, signal?: AbortSignal): Promise<PlayFiles> {
    const files = find(slug);
    if (!files) throw new ModelError('missing', MESSAGES.missing);
    const saved = await savedFiles(files);
    if (saved) return saved;

    const shared = running.get(slug);
    if (shared) {
      if (onProgress) shared.listeners.add(onProgress);
      // Joining a download under way: say at once how far it is, not only when the next bytes arrive (GYM-435).
      if (onProgress && shared.last) onProgress(shared.last);
      try {
        return await shared.promise;
      } finally {
        if (onProgress) shared.listeners.delete(onProgress);
      }
    }
    const listeners = new Set<(p: Progress) => void>(onProgress ? [onProgress] : []);
    const promise = givingUp((alive, stop) => {
      let received = -1;
      const tell = (p: Progress) => {
        if (p.received !== received) alive();
        received = p.received;
        const now = running.get(slug);
        if (now) now.last = p;
        listeners.forEach((listen) => listen(p));
      };
      return fetchBoth(files, tell, stop);
    }, signal).finally(() => running.delete(slug));
    running.set(slug, { promise, listeners });
    return promise;
  }

  /**
   * Saves every listed model that is not saved yet, one after another (Save for offline, Ryan's plan for
   * gyms with no signal). Reports after each model; stops at the first error and returns how far it got.
   */
  async function saveAll(
    slugs: string[],
    onStep: (step: { done: number; total: number; slug: string; progress?: Progress }) => void
  ): Promise<{ saved: number; total: number; error?: ModelError }> {
    const wanted = slugs.filter(has);
    let done = 0;
    for (const slug of wanted) {
      try {
        await get(slug, (progress) => onStep({ done, total: wanted.length, slug, progress }));
      } catch (problem) {
        const error = problem instanceof ModelError ? problem : new ModelError('offline', MESSAGES.offline);
        return { saved: done, total: wanted.length, error };
      }
      done += 1;
      onStep({ done, total: wanted.length, slug });
    }
    return { saved: done, total: wanted.length };
  }

  /** How many of these exercises still need a download to play offline. */
  async function notSaved(slugs: string[]): Promise<string[]> {
    const out: string[] = [];
    for (const slug of slugs) {
      if (has(slug) && !(await isSaved(slug))) out.push(slug);
    }
    return out;
  }

  return {
    has,
    isSaved,
    get,
    saveAll,
    notSaved,
    read: (file: ModelFile) => store.read(file),
    usage: () => store.usage((slug) => find(slug)?.model),
    clear: () => store.clear(),
  };
}

export type ModelSource = ReturnType<typeof createModelSource>;

/** "12.3 MB" style size for the Downloaded exercises line. */
export function sizeText(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return mb < 0.1 ? '0.1 MB' : `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

/** Checks a downloaded file against its line in the list. Used by both stores. Throws BrokenDownload. */
export function checkFile(entry: ModelEntry, size: number, sha256: string | null): void {
  if (size !== entry.bytes) throw new BrokenDownload(`${entry.slug}: ${size} bytes, expected ${entry.bytes}.`);
  if (sha256 !== null && !sha256.toLowerCase().startsWith(entry.sha256.toLowerCase())) throw new BrokenDownload(`${entry.slug}: the sha256 does not match.`);
}
