/**
 * The 3D models of the exercises (GYM-241, GYM-417): each one is downloaded the first time its exercise is opened and
 * kept on the device. The rules are in model-core.ts, the list of files in new-models.ts, the saving in
 * model-store.ts (phones) and model-store.web.ts (browsers).
 *
 * They come from the project's own public GitHub folder new-models/ (Ryan, 2026-12-29: "Yes, download each when
 * opened"). EXPO_PUBLIC_MODELS_URL points a build at another place, for example a local copy while testing.
 */

import { useSyncExternalStore } from 'react';

import { createModelSource, type ModelError } from './model-core';
import { modelStore } from './model-store';
import { filesFor } from './new-models';
import { forgetStills } from './stills';

const GITHUB = 'https://raw.githubusercontent.com/TheBigOso/LiftOnRecord/main/new-models';

export const models = createModelSource({
  find: filesFor,
  address: (process.env.EXPO_PUBLIC_MODELS_URL ?? '').trim() || GITHUB,
  store: modelStore,
});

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

/** Add exercise (GYM-426): the picked exercises download right away, in order, so each opens with no wait. With no connection it stops; opening one tries again. */
export async function downloadPicked(slugs: string[]): Promise<void> {
  await models.saveAll(slugs, () => {});
  await refreshUsage();
}

/** Clear: removes every saved model. Each one downloads again the next time its exercise is opened. */
export async function clearDownloads(): Promise<void> {
  await models.clear();
  forgetStills();
  set({ note: 'Downloaded exercises cleared. Each one downloads again the next time you open it.', noteTone: 'info', noteFor: 'clear' });
  await refreshUsage();
}
