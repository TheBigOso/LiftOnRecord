/**
 * The one piece of wiring behind GYM-315: it reads the loop back from the device at start, and writes it again
 * after every change. No account, no network, no server, and no screen knows it is there.
 *
 * WHERE IT IS KEPT. The same device store the sync engine uses (src/sync/store/local-store.ts): an expo-sqlite
 * database on iPhone and Android, the browser's localStorage on the web, and memory when a browser gives no
 * storage (a private window, or the static page render during an export). It is opened in its OWN area,
 * `gymbro-save.db` and the `gymbro.save.` keys, NOT the sync engine's area. That matters: signing out of a server
 * or sign-in-only build calls SyncEngine.clear(), which empties the sync area. The loop saved on the device sits
 * outside it, so a sign-out cannot throw a person's workout away.
 *
 * WHY NOT THE SYNC ENGINE ITSELF. getSync() is the door to the engine, and it stays exactly as it was: null while
 * EXPO_PUBLIC_USE_SERVER is off. The engine's job is an outbox and a merge against a server; with no account and
 * no server there is nothing to send and nothing to merge, and an outbox that can never empty would only grow.
 * So GYM-315 uses the store the engine would have used, and leaves the engine alone. Turning the wide server
 * switch on later therefore behaves exactly as it does today, and GYM-256 part B is free to read the copy written
 * here and send it up.
 *
 * ORDER AT START. The root layout keeps the splash up until `useSavedLoopReady()` is true, the same way it waits
 * for the stored sign-in (useAuthReady), so no screen is ever drawn with the stand-in numbers and then jumps.
 */

import { useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';

import { withImported } from '@/history/files/layout';
import { getSaved, hydrateSaved, subscribeSaved } from '@/pick/saved/saved-store';
import { startDay } from '@/pick/start-day';
import { getProfile, setProfile, subscribeProfile } from '@/profile/store';
import { currentUserId } from '@/server/auth';
import { getSession, setSession, subscribeSession } from '@/state/session';
import { getTodayWorkout, setTodayWorkout, subscribeTodayWorkout, type FinishedWorkout } from '@/state/today-workout';
import { makeLocalStore } from '@/sync/store/local-store';
import type { LocalStore } from '@/sync/types';

import { getSwappedOut, markSwappedOut } from '@/workout/store';
import { saveOnDeviceOn } from './save-on-device';
import { packLoop, sessionAtStart, trimLoop, unpackLoop, weighInsAtStart, workoutAtStart, type SavedLoop } from './saved-shape';
import { createSaver, type SaveStatus } from './saver';

/** The one key the copy is kept under, inside this module's own area. */
const KEY = 'loop';

/** How long after the last change the copy is written, in milliseconds. Keystrokes in a weight box coalesce into one write. */
const settleMs = 200;

/** The one case where the whole copy will not fit: how many finished workouts are kept then (about a year of daily training). */
const keepWhenFull = 400;

let store: LocalStore | null = null;
let ready = false;
let started = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let status: SaveStatus = 'ok';
const statusListeners = new Set<() => void>();
const readyListeners = new Set<() => void>();

function tellReady() {
  ready = true;
  readyListeners.forEach((listener) => listener());
}

function setStatus(next: SaveStatus) {
  if (next === status) return;
  status = next;
  statusListeners.forEach((listener) => listener());
}

/** Whether what is on the screen is also saved on the device (GYM-459), for save-warning.tsx. */
export function useSaveStatus(): SaveStatus {
  return useSyncExternalStore(
    (listener) => {
      statusListeners.add(listener);
      return () => statusListeners.delete(listener);
    },
    () => status,
    () => 'ok'
  );
}

/** What the stores hold now, as the copy to write. */
function snapshotNow(): SavedLoop {
  const workout = getTodayWorkout();
  const session = getSession();
  const saved = getSaved();
  return packLoop({
    savedAt: Date.now(),
    forUser: currentUserId() ?? '',
    workout: {
      name: workout.name,
      sets: workout.sets,
      currentExercise: workout.currentExercise,
      startedAt: workout.startedAt,
      lastEntryAt: workout.lastEntryAt,
      reopened: workout.reopened,
      swappedOut: getSwappedOut(),
      standardSets: workout.standardSets,
      standardReps: workout.standardReps,
      standardRepsPerSet: workout.standardRepsPerSet,
      useLastTime: workout.useLastTime,
      useStandard: workout.useStandard,
      units: workout.units,
      finished: workout.finished,
    },
    session: {
      workoutInProgress: session.workoutInProgress,
      pickedExercises: session.pickedExercises,
      pickedToday: session.pickedToday,
      plannedDays: session.plannedDays,
      plannedSaved: session.plannedSaved,
      starredExercises: session.starredExercises,
      starredGroups: session.starredGroups,
      allStarred: session.allStarred,
      tapToPlay: session.tapToPlay,
      exerciseListSize: session.exerciseListSize,
      startGroups: session.startGroups,
      autoDownload: session.autoDownload,
      dataWarned: session.dataWarned,
    },
    saved: { saved: saved.saved, removed: saved.removed, lastDone: saved.lastDone },
    weighIns: getProfile().weighIns,
  });
}

/** savedAt changes on every call, so compare everything but it: an unchanged loop is not written again. */
const sameness = (loop: SavedLoop) => JSON.stringify({ ...loop, savedAt: 0 });

const saver = createSaver({
  put: (text) => (store ? store.setMeta(KEY, text) : Promise.resolve()),
  copy: () => {
    const loop = snapshotNow();
    return { text: JSON.stringify(loop), same: sameness(loop) };
  },
  // The browser's storage limit: keep the newest workouts rather than lose the one just finished. A phone that is full can
  // get room again, so there nothing is dropped (GYM-459).
  shorter: Platform.OS === 'web' ? () => JSON.stringify(trimLoop(snapshotNow(), keepWhenFull)) : undefined,
  onStatus: setStatus,
});

/**
 * Adds imported workouts to the history (GYM-430). They are written to the device first and only then shown, so an
 * import that doesn't fit leaves the history as it was. Nothing already there is changed or left out.
 */
export function addImported(workouts: FinishedWorkout[]): Promise<SaveStatus> {
  const apply = () => setTodayWorkout({ finished: withImported(getTodayWorkout().finished, workouts) });
  if (!saveOnDeviceOn()) {
    apply();
    return Promise.resolve('ok');
  }
  if (!store) return Promise.resolve('unread');
  return saver.addFirst(() => {
    const now = snapshotNow();
    const loop = { ...now, workout: { ...now.workout, finished: withImported(now.workout.finished, workouts) } };
    return { text: JSON.stringify(loop), same: sameness(loop) };
  }, apply);
}

/** Writes after the changes settle. Calls while a write runs join the next one. */
function writeSoon() {
  if (!store || !ready) return;
  if (timer !== null) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void saver.save();
  }, settleMs);
}

/** Writes right now, without waiting for the settle time: the app is going away. */
function writeNow() {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
  if (store && ready) void saver.save();
}

function watchForLeaving() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    // pagehide fires on closing the tab, reloading and going back; visibilitychange catches a phone browser that
    // is put in the background without a pagehide.
    window.addEventListener('pagehide', writeNow);
    window.addEventListener('visibilitychange', () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') writeNow();
    });
    return;
  }
  AppState.addEventListener('change', (state) => {
    if (state !== 'active') writeNow();
  });
}

/**
 * Reads the copy back and puts it into the stores. Anything the copy does not hold is left as it was, and a
 * copy that is not this person's or not this version is left on the device untouched (unpackLoop says which).
 */
async function read(): Promise<void> {
  if (!store) return;
  let text: string | undefined;
  try {
    text = await store.getMeta(KEY);
  } catch (error) {
    console.warn('The loop saved on this device could not be read.', error);
    // Never write over a copy that is there but could not be opened, as on a full phone (GYM-459).
    store = null;
    setStatus('unread');
    return;
  }
  const answer = unpackLoop(text, currentUserId() ?? '');
  if (!answer.ok) {
    if (answer.keep && text) console.warn('The loop saved on this device was not used and was left where it is: ' + answer.why);
    return;
  }
  const { saved } = answer.loop;
  const now = Date.now();
  const { swappedOut, ...workout } = workoutAtStart(answer.loop, now);
  setTodayWorkout(workout);
  if (Array.isArray(swappedOut)) swappedOut.forEach(markSwappedOut);
  setSession(sessionAtStart(answer.loop, now));
  // Nothing chosen yet: the muscle groups the person starts with (GYM-495).
  if (getSession().selectedGroups.length === 0) startDay();
  hydrateSaved(saved);
  const weighIns = weighInsAtStart(answer.loop);
  if (weighIns) setProfile({ weighIns });
  // Written by the start, not by the person: do not write it straight back.
  saver.known(sameness(answer.loop));
}

/**
 * Starts saving the loop on the device. Called once by the root layout. With the switch off, or with the wide
 * server switch on, it marks itself ready and does nothing else, so the app is unchanged.
 */
export function startSavedLoop(): void {
  if (started) return;
  started = true;
  if (!saveOnDeviceOn()) {
    tellReady();
    return;
  }
  store = makeLocalStore('save');
  void read()
    .catch((error) => console.warn('The loop saved on this device could not be read.', error))
    .finally(() => {
      tellReady();
      subscribeSession(writeSoon);
      subscribeTodayWorkout(writeSoon);
      subscribeSaved(writeSoon);
      subscribeProfile(writeSoon);
      watchForLeaving();
    });
}

function subscribeReady(listener: () => void) {
  readyListeners.add(listener);
  return () => {
    readyListeners.delete(listener);
  };
}

/**
 * False only while the copy on the device is still being read at start. Always true with the switch off, and
 * always true for the static page render during an export (the browser then takes over and reads it).
 */
export function useSavedLoopReady(): boolean {
  return useSyncExternalStore(
    subscribeReady,
    () => ready,
    () => true
  );
}

/**
 * Forgets the copy on the device. NOTHING IN THE APP CALLS THIS: a person's workouts are never thrown away
 * without being asked. It is here for the Developer panel and for whoever builds the account sync (GYM-256 part
 * B), once the work has been merged into an account.
 */
export async function forgetSavedLoop(): Promise<void> {
  saver.known('');
  if (store) await store.setMeta(KEY, '');
}
