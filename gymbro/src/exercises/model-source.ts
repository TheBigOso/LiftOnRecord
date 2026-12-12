/**
 * The exercise models for this build (GYM-241): bundled in test builds, downloaded from Supabase Storage and saved
 * on the device in server builds. The rules are in model-core.ts; the saving is model-store.ts (phones) and
 * model-store.web.ts (browsers).
 *
 * Which builds bundle the top 50 models (about 72 MB), decided at build time so a server build carries none of them:
 * - EXPO_PUBLIC_MODEL_SOURCE=bundle: always bundled. EXPO_PUBLIC_MODEL_SOURCE=storage: never bundled (the check
 *   scripts/check-model-storage.py builds a test build this way against a local stand-in for Storage).
 * - Otherwise bundled in test builds (EXPO_PUBLIC_TEST_BUILD=1, so the check scripts never need a network) and in
 *   builds with the server switch off (there is nothing to download from); downloaded in server builds.
 * build-tools/inline-test-flag.js writes these flags into every bundle as literals, so the minifier drops the
 * require below, and with it every .glb, from a server build. The test is written inline on purpose (see
 * src/server/gate.ts for why an imported constant is not enough).
 *
 * Downloads come from <EXPO_PUBLIC_SUPABASE_URL>/storage/v1/object/public/exercise-models/<path>, the public bucket
 * made by supabase/migrations/10700_exercise_models_bucket.sql; no key is needed to read it.
 *
 * Every exercise in the library, all 2,871, is listed (GYM-266, issue 928 part A): the top 250 in the manifest and
 * the rest in library-models.ts, read only when an exercise is opened. The files in the bucket are small: each
 * holds the exercise's own movement and equipment, and the Studio clay body they all share ships once with the app
 * (body.ts, body-join.ts).
 */

import { useSyncExternalStore } from 'react';

import manifestJson from '@/data/model-manifest.json';

import { library } from './library-models';
import { createModelSource, type Manifest, type ModelError } from './model-core';
import { modelStore } from './model-store';

const bundled: Record<string, number> | null =
  process.env.EXPO_PUBLIC_MODEL_SOURCE === 'bundle' ||
  (process.env.EXPO_PUBLIC_MODEL_SOURCE !== 'storage' &&
    (process.env.EXPO_PUBLIC_TEST_BUILD === '1' || process.env.EXPO_PUBLIC_USE_SERVER !== '1'))
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      (require('./model-assets') as { models: Record<string, number> }).models
    : null;

export const models = createModelSource({
  manifest: manifestJson as Manifest,
  bundled,
  serverUrl: (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim(),
  store: modelStore,
  library,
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

/** Clear: removes every saved model. Each one downloads again the next time its exercise is opened. */
export async function clearDownloads(): Promise<void> {
  await models.clear();
  set({ note: 'Downloaded exercises cleared. Each one downloads again the next time you open it.', noteTone: 'info', noteFor: 'clear' });
  await refreshUsage();
}
