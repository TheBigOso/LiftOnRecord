/**
 * Where an exercise's 3D model comes from (GYM-241), without any phone or browser code, so the rules can be unit
 * tested with fakes (model-source.test.ts). model-source.ts wires it to the real manifest, the bundled models and the
 * platform store (model-store.ts on phones with expo-file-system, model-store.web.ts in the browser cache).
 *
 * The order, for one exercise:
 * 1. Bundled with the app (test builds and builds with no server): play the bundled file.
 * 2. Saved on this device before, and still the right size: play the saved copy, with no network.
 * 3. Otherwise download <server>/storage/v1/object/public/exercise-models/<path>, check its size and sha256 and only
 *    then save it. A file that arrives broken (wrong size or sha256) is fetched once more; broken twice is an error.
 *    This is the same for the top 250 (the manifest) and for every other exercise (the library list, GYM-266).
 * 4. No connection and not saved: a clear error that says so, with Try again in the player.
 * 5. Storage has no such file (404, or Storage's 400 "not_found"): the model is not uploaded yet. The player shows
 *    the plain "Model not ready yet" notice with its controls off, not the "could not load" box, which is kept for
 *    real server errors (5xx) and broken files. Try again, or opening it again, plays it once the file is there.
 */

/** One model in src/data/model-manifest.json. */
export type ModelEntry = { slug: string; path: string; bytes: number; sha256: string };
export type Manifest = { version: number; bucket: string; models: ModelEntry[] };

/** What the player loads: a bundled module, a saved file's address, or the bytes themselves (web). */
export type ModelFile = { kind: 'module'; module: number } | { kind: 'uri'; uri: string } | { kind: 'bytes'; data: ArrayBuffer };

export type Progress = { received: number; total: number };

export type ModelErrorKind = 'offline' | 'broken' | 'server' | 'not-ready' | 'missing' | 'not-set-up';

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

/** A failed request that did reach the server (for example 404 or 500): not the same as having no connection. */
export class ServerAnswer extends Error {
  status: number;
  /** True when the server says the file is not there (the model is not uploaded yet), not that it is in trouble. */
  notFound: boolean;
  /** `said`: the server's answer or error text, when there is one, to tell Storage's 400 "not_found" from other 400s. */
  constructor(status: number, said = '') {
    super(`The server answered ${status}.`);
    this.status = status;
    this.notFound = isNotFound(status, said);
    this.name = 'ServerAnswer';
  }
}

/**
 * True for an answer that means "no such file": 404, or a 400 whose words say not found (Supabase Storage answers a
 * missing object with 400 and {"statusCode":"404","error":"not_found"} on some paths).
 */
export function isNotFound(status: number, said = ''): boolean {
  if (status === 404) return true;
  return status === 400 && /not[_ ]?found|"statusCode"\s*:\s*"?404/i.test(said);
}

/** The place models are saved: the document folder on phones, the browser's cache on the web. */
export interface ModelStore {
  /** The saved copy of this exact model, checked by size, or null. A saved file of the wrong size is removed. */
  saved(entry: ModelEntry): Promise<ModelFile | null>;
  /**
   * Downloads the model, checks size and sha256, saves it (never half a file: a download goes to a temporary place
   * and is moved in only once it checks out) and removes older versions of the same exercise.
   * Throws BrokenDownload when the file does not check out, ServerAnswer for an HTTP error, anything else when the
   * request could not be made (no connection). `again` is true on the second try after a broken file, so a cache
   * on the way (the browser's) must be skipped.
   */
  download(url: string, entry: ModelEntry, onProgress: (p: Progress) => void, signal?: AbortSignal, again?: boolean): Promise<ModelFile>;
  /** What is saved now: the number of models and their bytes. `counted` is false where the store cannot tell. */
  usage(known: ModelEntry[]): Promise<{ count: number; bytes: number; counted: boolean }>;
  /** Removes every saved model. */
  clear(): Promise<void>;
}

export const MESSAGES = {
  offline: 'No connection, and this exercise is not saved on this device yet. Connect to the internet and press Try again.',
  broken: 'The 3D animation arrived broken twice. Press Try again in a moment.',
  server: 'The server could not send the 3D animation right now. Press Try again in a moment.',
  notReady: "This exercise's 3D animation isn't uploaded yet.",
  missing: 'This exercise has no 3D animation yet.',
  notSetUp: 'This build has no server address, so the 3D animation cannot be downloaded.',
} as const;

/**
 * The models of every exercise outside the manifest, in the same bucket (library-models.ts, GYM-266). The list is
 * big (all 2,871 exercises), so it is only read when an exercise is opened.
 */
export type Library = {
  /** The library's line for this exercise, or undefined. */
  entry(slug: string): ModelEntry | undefined;
  /** Every line, to count what is saved. */
  all(): ModelEntry[];
};

export type ModelSourceDeps = {
  manifest: Manifest;
  /** Bundled models by slug, or null when the build bundles none. */
  bundled: Record<string, number> | null;
  /** The Supabase project address, for example https://abc.supabase.co, or '' when the build has none. */
  serverUrl: string;
  store: ModelStore;
  /** The rest of the library, or null or left out for a source with the manifest only. */
  library?: Library | null;
};

/** The public address of a model in the bucket. */
export function modelUrl(serverUrl: string, bucket: string, path: string): string {
  return `${serverUrl.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

export function createModelSource({ manifest, bundled, serverUrl, store, library = null }: ModelSourceDeps) {
  const entries = new Map(manifest.models.map((entry) => [entry.slug, entry]));
  /** The model's line: the manifest first (the top 250), then the rest of the library. */
  const entryFor = (slug: string): ModelEntry | undefined => entries.get(slug) ?? library?.entry(slug);
  // One download per model at a time: opening an exercise while Save for offline fetches it shares the same download.
  const running = new Map<string, { promise: Promise<ModelFile>; listeners: Set<(p: Progress) => void> }>();

  /** True when this exercise can show a model in this build: bundled, or listed with a server to ask. */
  function has(slug: string): boolean {
    if (bundled?.[slug] !== undefined) return true;
    return serverUrl !== '' && entryFor(slug) !== undefined;
  }

  /** True when the model plays with no network: bundled, or saved before. */
  async function isSaved(slug: string): Promise<boolean> {
    if (bundled?.[slug] !== undefined) return true;
    const entry = entryFor(slug);
    return entry ? (await store.saved(entry)) !== null : false;
  }

  async function fetchChecked(entry: ModelEntry, tell: (p: Progress) => void, signal?: AbortSignal): Promise<ModelFile> {
    const url = modelUrl(serverUrl, manifest.bucket, entry.path);
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        tell({ received: 0, total: entry.bytes });
        return await store.download(url, entry, tell, signal, attempt > 0);
      } catch (problem) {
        if (problem instanceof BrokenDownload) continue;
        if (problem instanceof ServerAnswer) {
          throw problem.notFound ? new ModelError('not-ready', MESSAGES.notReady) : new ModelError('server', MESSAGES.server);
        }
        if ((problem as { name?: string })?.name === 'AbortError') throw problem;
        throw new ModelError('offline', MESSAGES.offline);
      }
    }
    throw new ModelError('broken', MESSAGES.broken);
  }

  /**
   * The model to play for this exercise. `onProgress` hears about a download (none for a bundled or saved model).
   * Throws a ModelError with a message to show.
   */
  async function get(slug: string, onProgress?: (p: Progress) => void, signal?: AbortSignal): Promise<ModelFile> {
    const module = bundled?.[slug];
    if (module !== undefined) return { kind: 'module', module };
    const entry = entryFor(slug);
    if (!entry) throw new ModelError('missing', MESSAGES.missing);
    if (!serverUrl) throw new ModelError('not-set-up', MESSAGES.notSetUp);
    const saved = await store.saved(entry);
    if (saved) return saved;

    const shared = running.get(slug);
    if (shared) {
      if (onProgress) shared.listeners.add(onProgress);
      try {
        return await shared.promise;
      } finally {
        if (onProgress) shared.listeners.delete(onProgress);
      }
    }
    const listeners = new Set<(p: Progress) => void>(onProgress ? [onProgress] : []);
    const tell = (p: Progress) => listeners.forEach((listen) => listen(p));
    const promise = fetchChecked(entry, tell, signal).finally(() => running.delete(slug));
    running.set(slug, { promise, listeners });
    return promise;
  }

  /**
   * Saves every listed model that is not bundled or saved yet, one after another (Save for offline, Ryan's plan for
   * gyms with no signal). Reports after each model; stops at the first error and returns how far it got.
   */
  async function saveAll(
    slugs: string[],
    onStep: (step: { done: number; total: number; slug: string; progress?: Progress }) => void
  ): Promise<{ saved: number; total: number; error?: ModelError }> {
    const wanted = slugs.filter((slug) => bundled?.[slug] === undefined && entryFor(slug) !== undefined);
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
      if (bundled?.[slug] !== undefined || entryFor(slug) === undefined) continue;
      if (!(await isSaved(slug))) out.push(slug);
    }
    return out;
  }

  return {
    has,
    isSaved,
    get,
    saveAll,
    notSaved,
    // The library list holds the top 250 too, under the same names, so each saved model is counted once.
    usage: () => store.usage(library ? [...manifest.models, ...library.all()] : manifest.models),
    clear: () => store.clear(),
    /** True when this build downloads models (no bundled models, and a server address). */
    downloads: bundled === null && serverUrl !== '',
  };
}

export type ModelSource = ReturnType<typeof createModelSource>;

/** "12.3 MB" style size for the Downloaded exercises line. */
export function sizeText(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return mb < 0.1 ? '0.1 MB' : `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

/** Checks a downloaded file against its manifest line. Used by both stores. Throws BrokenDownload. */
export function checkFile(entry: ModelEntry, size: number, sha256: string | null): void {
  if (size !== entry.bytes) throw new BrokenDownload(`${entry.slug}: ${size} bytes, expected ${entry.bytes}.`);
  if (sha256 !== null && sha256.toLowerCase() !== entry.sha256) throw new BrokenDownload(`${entry.slug}: the sha256 does not match.`);
}
