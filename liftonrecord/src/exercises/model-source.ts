/**
 * The 3D models of the exercises (GYM-241, GYM-417): each one is downloaded the first time its exercise is opened and
 * kept on the device. The rules are in model-core.ts, the list of files in new-models.ts, the saving in
 * model-store.ts (phones) and model-store.web.ts (browsers).
 *
 * They come from the project's own public GitHub folder new-models/ (Ryan, 2026-12-29: "Yes, download each when
 * opened"). EXPO_PUBLIC_MODELS_URL points a build at another place, for example a local copy while testing.
 */

import { useEffect, useSyncExternalStore } from 'react';

import { createModelSource, MESSAGES, type ModelError, type PlayFiles, type Progress } from './model-core';
import { modelStore } from './model-store';
import { filesFor } from './new-models';

const GITHUB = 'https://raw.githubusercontent.com/TheBigOso/LiftOnRecord/main/new-models';

const source = createModelSource({
  find: filesFor,
  address: (process.env.EXPO_PUBLIC_MODELS_URL ?? '').trim() || GITHUB,
  store: modelStore,
});

/** How the download of one exercise is going (GYM-435). `percent` counts while downloading; `message` says why it failed. */
export type DownloadStatus = { state: 'none' | 'waiting' | 'downloading' | 'saved' | 'failed'; percent: number; message: string };
const NONE: DownloadStatus = { state: 'none', percent: 0, message: '' };
const statuses = new Map<string, DownloadStatus>();
const statusListeners = new Set<() => void>();
function setStatus(slug: string, state: DownloadStatus['state'], percent = 0, message = '') {
  const old = statuses.get(slug);
  if (old?.state === state && old.percent === percent && old.message === message) return;
  statuses.set(slug, { state, percent, message });
  statusListeners.forEach((listen) => listen());
}
function listenToStatus(listen: () => void) {
  statusListeners.add(listen);
  return () => statusListeners.delete(listen);
}

/** Every download goes through here, whoever asked for it, so its status is the same everywhere. */
async function get(slug: string, onProgress?: (p: Progress) => void, signal?: AbortSignal): Promise<PlayFiles> {
  try {
    const files = await source.get(
      slug,
      (p) => {
        setStatus(slug, 'downloading', p.total > 0 ? Math.min(99, Math.floor((p.received / p.total) * 100)) : 0);
        onProgress?.(p);
      },
      signal
    );
    setStatus(slug, 'saved', 100);
    return files;
  } catch (problem) {
    setStatus(slug, 'failed', 0, (problem as Error).message || MESSAGES.offline);
    throw problem;
  }
}

export const models = { ...source, get };

/** The status of one exercise's download. It looks once whether the exercise was saved earlier. */
export function useDownload(slug: string): DownloadStatus {
  const status = useSyncExternalStore(listenToStatus, () => statuses.get(slug) ?? NONE, () => NONE);
  useEffect(() => {
    if (statuses.has(slug)) return;
    source.isSaved(slug).then((saved) => saved && !statuses.has(slug) && setStatus(slug, 'saved', 100), () => undefined);
  }, [slug]);
  return status;
}

const queue: string[] = [];
/** Those in the queue that nobody tapped for, so turning downloads off takes them out again (GYM-464). */
const byItself = new Set<string>();
let working = false;

/**
 * Downloads these exercises one after another, without anything waiting for it (GYM-426, GYM-435). The down arrow and its
 * try again call it; what the app starts by itself goes through autoDownloads (auto-download.ts). An exercise already saved
 * or under way is left alone.
 */
export function startDownloads(slugs: string[], automatic = false): void {
  for (const slug of slugs) {
    if (!automatic) byItself.delete(slug);
    if (!source.has(slug) || queue.includes(slug) || ['saved', 'downloading'].includes(statuses.get(slug)?.state ?? '')) continue;
    queue.push(slug);
    if (automatic) byItself.add(slug);
    setStatus(slug, 'waiting');
  }
  if (!working) void work();
}

/** Takes the automatic downloads that have not begun out of the queue (GYM-464). The one under way finishes. */
export function dropWaiting(): void {
  for (const slug of queue.splice(1)) {
    if (byItself.delete(slug)) setStatus(slug, 'none');
    else queue.push(slug);
  }
}

async function work() {
  working = true;
  for (let slug = queue[0]; slug; slug = queue[0]) {
    try {
      await get(slug);
    } catch (problem) {
      // No connection or no room: the rest would only fail one by one, so they say so now.
      const { kind, message } = problem as ModelError;
      if (kind === 'offline' || kind === 'slow' || kind === 'full') queue.splice(1).forEach((other) => setStatus(other, 'failed', 0, message));
    }
    queue.shift();
    byItself.delete(slug);
  }
  working = false;
  await refreshUsage();
}

/** The saved models line and the Save for offline progress, shared by the Workout screen and Profile. */
export type DownloadsState = {
  /** Saved models now: count and bytes; null until counted. `counted` is false where the browser cannot tell. */
  usage: { count: number; bytes: number; counted: boolean } | null;
  /** Save for offline while it runs: models done of total, and the current model's bytes. */
  saving: { done: number; total: number; received: number; bytes: number } | null;
  /** The last Save for offline or Clear result, in words. */
  note: string;
  noteTone: 'info' | 'warn';
  /** Which control the note answers, so it shows only next to that control. */
  noteFor: 'save' | 'clear' | '';
};

let state: DownloadsState = { usage: null, saving: null, note: '', noteTone: 'info', noteFor: '' };
const listeners = new Set<() => void>();
function set(change: Partial<DownloadsState>) {
  state = { ...state, ...change };
  listeners.forEach((listen) => listen());
}

export function useDownloads(): DownloadsState {
  return useSyncExternalStore(
    (listen) => {
      listeners.add(listen);
      return () => listeners.delete(listen);
    },
    () => state,
    () => state
  );
}

/** Counts the saved models again (after a download, Save for offline or Clear). */
export async function refreshUsage(): Promise<void> {
  try {
    set({ usage: await models.usage() });
  } catch {
    set({ usage: { count: 0, bytes: 0, counted: false } });
  }
}

/** Save for offline: downloads every listed exercise's model that is not saved yet. */
export async function saveForOffline(slugs: string[]): Promise<void> {
  if (state.saving) return;
  const total = slugs.filter((slug) => models.has(slug)).length;
  set({ saving: { done: 0, total, received: 0, bytes: 0 }, note: '' });
  const result = await models.saveAll(slugs, ({ done, total, progress }) =>
    set({ saving: { done, total, received: progress?.received ?? 0, bytes: progress?.total ?? 0 } })
  );
  const error: ModelError | undefined = result.error;
  set({
    saving: null,
    note: error
      ? `Saved ${result.saved} of ${result.total}. ${error.message}`
      : result.total === 0
        ? "Today's exercises are already saved for offline use."
        : `Saved ${result.total} ${result.total === 1 ? 'exercise' : 'exercises'} for offline use. They play with no signal.`,
    noteTone: error ? 'warn' : 'info',
    noteFor: 'save',
  });
  await refreshUsage();
}

/** Clear: removes every saved model. Each one downloads again the next time its exercise is opened. */
export async function clearDownloads(): Promise<void> {
  await models.clear();
  statuses.clear();
  statusListeners.forEach((listen) => listen());
  set({ note: 'Downloaded exercises cleared.', noteTone: 'info', noteFor: 'clear' });
  await refreshUsage();
}
