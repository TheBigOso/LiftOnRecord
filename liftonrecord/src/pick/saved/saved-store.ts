/**
 * Saved workouts on Pick exercises (GYM-81.4, GYM-125, GYM-126, GYM-127, GYM-128, GYM-177, GYM-192).
 * STAND-IN, in the check scripts' build only (GYM-474): two saved workouts and an empty AI coach row. The server (saved_workouts and
 * saved_workout_exercises, GYM-192) replaces this store; its shape follows what Save as a workout stores.
 * On the web a test can set the starting values in the address:
 * ?saved=0 is a person with nothing saved, ?coach=1 fills the AI coach row with a stand-in.
 *
 * Server build (stream s8): with the switch on the stand-ins and the address overrides are not used. The list
 * comes from saved_workouts through the sync engine (./server.ts, src/sync/domain-saved.ts), every change here is
 * also written there, and Recently removed and Restore are server calls. With the switch off `live` is null and
 * everything below works as the stand-in.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { setPicked } from '@/pick/picks';
import { showSavedLoaded } from '@/pick/show-loaded';
import { areaHidden } from '@/slim/slim-loop';
import { useAuth } from '@/server/auth';
import type { Session } from '@/state/session';
import { getTodayWorkout, setTodayWorkout, startingSets, type PlannedSet } from '@/state/today-workout';
import { lastTime } from '@/workout/store';

import { withoutSamples } from './samples';

export type SavedExercise = { id: string; sets: PlannedSet[] };

export type SavedWorkout = {
  id: string;
  /** Empty when the person gave no name: the row then shows its muscle groups and date. */
  name: string;
  groups: string[];
  /** The day it was saved, as YYYY-MM-DD. */
  savedOn: string;
  /** The unit its weights were saved in. Loading converts them to today's unit. */
  units: 'lb' | 'kg';
  exercises: SavedExercise[];
};

export type RemovedSaved = {
  workout: SavedWorkout;
  removedAt: number;
  /** Server build: it was the coach workout (its id is then the server id, not 'coach'). */
  coach?: boolean;
};

// The switch is read here, not through serverBuild from @/server/gate: the build inlines this exact expression, so
// with the switch off the condition is a constant and the require (with all the server code behind it) is dropped
// from the bundle. An imported constant is not folded and would keep it (check-sync.py step 4).
const live: typeof import('./server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./server')
    : null;

/** Server build: the server id of the coach row (the store calls it 'coach'). */
let coachServerId: string | null = null;

export type SavedStore = {
  saved: SavedWorkout[];
  /** The one workout accepted from the AI coach (GYM-177). Null when there is none. Stream 9 fills it. */
  coachWorkout: SavedWorkout | null;
  /** A Replace or Remove question is open on the list. Pick exercises hides its Next bar meanwhile. */
  asking: boolean;
  /**
   * Removed workouts, newest first, kept 30 days (GYM-201). This store is their one owner: Profile's
   * Recently removed workouts lists them and restores them with `restoreSaved`.
   */
  removed: RemovedSaved[];
  /**
   * The day each workout was last started from its detail screen, as YYYY-MM-DD, by store id (GYM-249).
   * STAND-IN in both builds: saved_workouts has no last done column yet, so this lives on the device only.
   */
  lastDone: Record<string, string>;
  /** The list has been read (always true with the switch off). False while the server build loads it. */
  loaded: boolean;
  /** The workout the detail screen shows: the one last opened, so a back button without ?id= lands on it. */
  viewing: string;
};

/** The check scripts' build. Nobody else is given the sample workouts below. */
const builtForChecks = process.env.EXPO_PUBLIC_TEST_BUILD === '1';

function sets(count: number, reps: number, weight: number): PlannedSet[] {
  return Array.from({ length: count }, () => ({ weight, reps, done: false }));
}

/** STAND-IN saved workouts. Each keeps the unit its weights were saved in. */
const standInSaved: SavedWorkout[] = [
  {
    id: 'saved-push-day',
    name: 'Push day',
    groups: ['Chest', 'Shoulders', 'Arms'],
    savedOn: '2026-12-01',
    units: 'lb',
    exercises: [
      { id: 'barbell-bench-press', sets: sets(4, 8, 155) },
      { id: 'dumbbell-bench-press', sets: sets(3, 10, 55) },
      { id: 'dumbbell-lateral-raise', sets: sets(3, 12, 20) },
      { id: 'cable-pushdown', sets: sets(3, 12, 40) },
    ],
  },
  {
    id: 'saved-back-legs',
    name: '',
    groups: ['Back', 'Legs', 'Glutes'],
    savedOn: '2026-12-03',
    units: 'lb',
    exercises: [
      { id: 'pull-up', sets: sets(3, 8, 0) },
      { id: 'barbell-full-squat', sets: sets(4, 6, 200) },
      { id: 'barbell-deadlift', sets: sets(3, 5, 245) },
    ],
  },
];

/** STAND-IN AI coach workout, used only when a test asks for it with ?coach=1. */
export const standInCoachWorkout: SavedWorkout = {
  id: 'coach',
  name: 'Upper body from your coach',
  groups: ['Chest', 'Back', 'Core'],
  savedOn: '2026-12-06',
  units: 'kg',
  exercises: [
    { id: 'push-up', sets: sets(3, 15, 0) },
    { id: 'pull-up', sets: sets(3, 6, 0) },
    { id: 'front-plank', sets: sets(3, 1, 0) },
  ],
};

const dayMs = 24 * 60 * 60 * 1000;

/** How long a removed workout is kept (GYM-201). */
export const keptDays = 30;

/** STAND-IN removed workouts for Recently removed on Profile, with 27, 12 and 1 days left. */
function standInRemoved(now = Date.now()): RemovedSaved[] {
  const removedDaysAgo = (left: number) => now - (keptDays - left) * dayMs - 60 * 60 * 1000;
  return [
    {
      removedAt: removedDaysAgo(27),
      workout: { id: 'rw-1', name: 'Push day', groups: ['Chest', 'Shoulders'], savedOn: '2026-11-20', units: 'lb', exercises: [{ id: 'barbell-bench-press', sets: sets(4, 8, 145) }, { id: 'dumbbell-lateral-raise', sets: sets(3, 12, 15) }] },
    },
    {
      removedAt: removedDaysAgo(12),
      workout: { id: 'rw-2', name: 'Legs and core', groups: ['Legs', 'Core'], savedOn: '2026-11-10', units: 'lb', exercises: [{ id: 'barbell-full-squat', sets: sets(4, 6, 185) }, { id: 'front-plank', sets: sets(3, 1, 0) }] },
    },
    {
      removedAt: removedDaysAgo(1),
      workout: { id: 'rw-3', name: 'Quick upper body', groups: ['Chest', 'Back'], savedOn: '2026-11-05', units: 'lb', exercises: [{ id: 'push-up', sets: sets(3, 15, 0) }, { id: 'pull-up', sets: sets(3, 6, 0) }] },
    },
  ];
}

/** Whole days left before a removed workout is deleted. */
export function daysLeft(entry: RemovedSaved, now = Date.now()): number {
  return Math.max(0, keptDays - Math.floor((now - entry.removedAt) / dayMs));
}

/** STAND-IN: Push day was last done on 5 Dec; the unnamed one has not been done since it was saved. */
const standInLastDone: Record<string, string> = { 'saved-push-day': '2026-12-05' };

function starting(): SavedStore {
  if (live?.serverOn()) return { saved: [], coachWorkout: null, asking: false, removed: [], lastDone: {}, loaded: false, viewing: '' };
  const store: SavedStore = {
    // The samples are for the check scripts only (GYM-474).
    saved: builtForChecks ? standInSaved : [],
    coachWorkout: null,
    asking: false,
    removed: builtForChecks ? standInRemoved() : [],
    lastDone: builtForChecks ? { ...standInLastDone } : {},
    loaded: true,
    viewing: '',
  };
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const query = new URLSearchParams(window.location.search);
    if (query.get('saved') === '0') store.saved = [];
    // The slim app (GYM-314) hides the AI coach, so the coach row never fills, not even for a test picture.
    if (query.get('coach') === '1' && !areaHidden('coach')) store.coachWorkout = standInCoachWorkout;
    if (query.get('removed') === '0') store.removed = [];
  }
  return store;
}

let current: SavedStore = starting();
const listeners = new Set<() => void>();

function update(change: Partial<SavedStore>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let refreshing: Promise<void> | null = null;
let refreshedFor = '';
let refreshedAt = 0;

/**
 * Server build: reads the saved list and Recently removed from the server (pulled through the sync engine).
 * Calls made while one runs join it; a second call for the same person within 10 seconds does nothing unless forced.
 */
export function refreshSaved(userId: string, force = false): Promise<void> {
  if (!live) return Promise.resolve();
  if (refreshing) return refreshing;
  if (!force && refreshedFor === userId && Date.now() - refreshedAt < 10_000) return Promise.resolve();
  // Another person signed in on this device: never show the first person's list while this one loads.
  if (refreshedFor && refreshedFor !== userId) {
    refreshedFor = '';
    coachServerId = null;
    update({ saved: [], coachWorkout: null, removed: [], lastDone: {}, loaded: false, viewing: '' });
  }
  const server = live;
  refreshing = (async () => {
    try {
      const loaded = await server.loadSaved();
      if (!loaded) return;
      coachServerId = loaded.coachId;
      refreshedFor = userId;
      refreshedAt = Date.now();
      update({ saved: loaded.saved, coachWorkout: areaHidden('coach') ? null : loaded.coach, removed: loaded.removed ?? current.removed });
    } catch (error) {
      console.warn('Saved workouts could not be read from the server', error);
    } finally {
      refreshing = null;
      // The detail screen stops showing "Loading" and shows the workout, or that it is not there.
      if (!current.loaded) update({ loaded: true });
    }
  })();
  return refreshing;
}

export function useSaved(): SavedStore {
  const auth = useAuth();
  const userId = auth.status === 'signed-in' ? auth.userId : '';
  useEffect(() => {
    if (live && userId) void refreshSaved(userId);
  }, [userId]);
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

export function getSaved(): SavedStore {
  return current;
}

/**
 * Told after every change to this store, for code outside React. src/save/saved-loop.ts (GYM-315) uses it to
 * write the saved workouts, the removed ones and "Last done" to the device again. Returns the unsubscribe.
 */
export function subscribeSaved(listener: () => void): () => void {
  return subscribe(listener);
}

/**
 * Puts the copy read back from the device into this store at start (GYM-315). Only the three fields that are the
 * person's own data: `asking`, `loaded` and `viewing` are about the screen and are left as they are.
 */
export function hydrateSaved(part: Pick<SavedStore, 'saved' | 'removed' | 'lastDone'>) {
  const own = builtForChecks ? part : withoutSamples(part, standInSaved, standInLastDone);
  update({ saved: own.saved, removed: own.removed, lastDone: own.lastDone });
}

export function setSavedAsking(asking: boolean) {
  if (current.asking !== asking) update({ asking });
}

const kgPerLb = 0.45359237;

/** A weight from one unit in another, to one decimal place. */
export function convertWeight(weight: number, from: 'lb' | 'kg', to: 'lb' | 'kg'): number {
  if (from === to || weight === 0) return weight;
  const value = from === 'lb' ? weight * kgPerLb : weight / kgPerLb;
  return Math.round(value * 10) / 10;
}

/** Accepting a coach workout replaces the one before it; null removes the row (GYM-177). */
export function setCoachWorkout(workout: SavedWorkout | null) {
  // With the AI coach hidden (GYM-314) nothing can be accepted from it, so the row stays empty.
  const kept = areaHidden('coach') ? null : workout;
  update({ coachWorkout: kept ? { ...kept, id: 'coach' } : null });
  if (!live?.serverOn()) return;
  // The coach row is changed in place on the server (same id), so the one coach row rule always holds.
  if (kept) {
    const serverId = coachServerId ?? live.newId();
    coachServerId = serverId;
    void live.writeSaved(kept, { isCoach: true, serverId });
  } else if (coachServerId) {
    void live.removeSaved(coachServerId);
    coachServerId = null;
  }
}

/** The day as YYYY-MM-DD in the person's own time zone. */
export function dayKeyOf(at = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/**
 * Adds a workout to the saved list, newest first (Save as a workout on Stats, GYM-141). Sets are stored unchecked.
 * Returns the saved workout with its new id.
 */
export function addSaved(workout: Omit<SavedWorkout, 'id' | 'savedOn'> & { savedOn?: string }): SavedWorkout {
  const saved: SavedWorkout = {
    ...workout,
    id: live?.serverOn() ? live.newId() : `saved-${Date.now()}-${current.saved.length}`,
    savedOn: workout.savedOn ?? dayKeyOf(),
    exercises: workout.exercises.map((exercise) => ({ id: exercise.id, sets: exercise.sets.map((set) => ({ ...set, done: false })) })),
  };
  update({ saved: [saved, ...current.saved] });
  if (live?.serverOn()) void live.writeSaved(saved);
  return saved;
}

/** Removes a saved workout or the coach row. Never touches today's picks (GYM-127). */
export function removeSaved(id: string) {
  const workout = id === 'coach' ? current.coachWorkout : current.saved.find((item) => item.id === id);
  if (!workout) return;
  if (live?.serverOn()) {
    const serverId = id === 'coach' ? coachServerId : id;
    if (id === 'coach') coachServerId = null;
    update({
      saved: current.saved.filter((item) => item.id !== id),
      coachWorkout: id === 'coach' ? null : current.coachWorkout,
      removed: serverId ? [{ workout: { ...workout, id: serverId }, removedAt: Date.now(), coach: id === 'coach' }, ...current.removed] : current.removed,
    });
    if (serverId) void live.removeSaved(serverId);
    return;
  }
  update({
    saved: current.saved.filter((item) => item.id !== id),
    coachWorkout: id === 'coach' ? null : current.coachWorkout,
    removed: [{ workout, removedAt: Date.now() }, ...current.removed],
  });
}

/** Server build: Restore shows at once, then the server's answer (or a refusal) is read back. */
function restoreLive(server: NonNullable<typeof live>, entry: RemovedSaved) {
  const removed = current.removed.filter((item) => item !== entry);
  if (entry.coach && !current.coachWorkout) {
    coachServerId = entry.workout.id;
    update({ removed, coachWorkout: { ...entry.workout, id: 'coach' } });
  } else {
    update({ removed, saved: [entry.workout, ...current.saved.filter((item) => item.id !== entry.workout.id)] });
  }
  const userId = refreshedFor;
  void server
    .restoreSaved(entry.workout.id)
    .catch((error: unknown) => console.warn('Restore was refused or had no connection', error))
    .then(() => (userId ? refreshSaved(userId, true) : undefined));
}

/**
 * Restore from Recently removed (Profile, GYM-201): back at the top of Saved workouts. A restored coach
 * workout goes back to the coach row only when that row is empty, else it joins the list.
 */
export function restoreSaved(id: string) {
  const entry = current.removed.find((item) => item.workout.id === id);
  if (!entry) return;
  if (live?.serverOn()) {
    restoreLive(live, entry);
    return;
  }
  const removed = current.removed.filter((item) => item !== entry);
  if (entry.workout.id === 'coach' && !current.coachWorkout) {
    update({ removed, coachWorkout: entry.workout });
    return;
  }
  const workout = entry.workout.id === 'coach' ? { ...entry.workout, id: `saved-${Date.now()}` } : entry.workout;
  update({ removed, saved: [workout, ...current.saved.filter((item) => item.id !== workout.id)] });
}

/** The detail screen opened this workout (GYM-249). */
export function setViewing(id: string) {
  if (current.viewing !== id) update({ viewing: id });
}

/** A saved workout or the coach row by its store id, or null when it is not in the list (removed, or never was). */
export function findSaved(id: string, store: SavedStore = current): SavedWorkout | null {
  if (!id) return null;
  if (id === 'coach') return store.coachWorkout;
  return store.saved.find((item) => item.id === id) ?? null;
}

/** Start on the detail screen loaded it as today's workout: remembered as its last done day (GYM-249, stand-in). */
export function markStarted(id: string, day = dayKeyOf()) {
  update({ lastDone: { ...current.lastDone, [id]: day } });
}

/**
 * Edit on the detail screen (GYM-249): a new name and exercise list, in their new order. Keeps its id, saved day
 * and unit. With the switch on the same row is written again through the sync engine (saveSavedWorkout keeps
 * the order as positions and marks dropped exercises deleted). Returns the changed workout, or null when gone.
 */
export function updateSaved(id: string, change: { name: string; groups: string[]; exercises: SavedExercise[] }): SavedWorkout | null {
  const before = findSaved(id);
  if (!before) return null;
  const workout: SavedWorkout = {
    ...before,
    name: change.name.trim().slice(0, 80),
    groups: change.groups,
    exercises: change.exercises.map((exercise) => ({ id: exercise.id, sets: exercise.sets.map((set) => ({ ...set, done: false })) })),
  };
  if (id === 'coach') update({ coachWorkout: workout });
  else update({ saved: current.saved.map((item) => (item.id === id ? workout : item)) });
  if (live?.serverOn()) {
    if (id === 'coach') {
      if (coachServerId) void live.writeSaved(workout, { isCoach: true, serverId: coachServerId });
    } else {
      void live.writeSaved(workout);
    }
  }
  return workout;
}

/** The rename to send, by saved workout id. Sent a moment after the last letter, not once per letter. */
const renameTimers = new Map<string, ReturnType<typeof setTimeout>>();
const renameWaitMs = 800;

/** A new name for a saved workout, kept as it is typed (GYM-416). Everything else in it stays. */
export function renameSaved(id: string, name: string) {
  const next = name.trim().slice(0, 80);
  const before = current.saved.find((item) => item.id === id);
  if (!before || before.name === next) return;
  update({ saved: current.saved.map((item) => (item.id === id ? { ...item, name: next } : item)) });
  if (!live?.serverOn()) return;
  clearTimeout(renameTimers.get(id));
  renameTimers.set(
    id,
    setTimeout(() => {
      renameTimers.delete(id);
      // Read again: a workout removed in the meantime is not written, which would bring it back.
      const latest = current.saved.find((item) => item.id === id);
      if (latest) void live?.writeSaved(latest);
    }, renameWaitMs)
  );
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "3 Dec", worked out from the text so the server and the browser always agree. */
export function dayText(savedOn: string): string {
  const [, month, day] = savedOn.split('-').map(Number);
  return `${day} ${months[month - 1] ?? ''}`.trim();
}

/** The row's title: the name, or its muscle groups and date when unnamed (GYM-51, GYM-192). */
export function savedTitle(workout: SavedWorkout): string {
  if (workout.name.trim()) return workout.name.trim();
  return `${workout.groups.join(', ')}, ${dayText(workout.savedOn)}`;
}

export type LoadResult = 'blocked' | 'ask' | 'loaded';

/**
 * Loads a saved workout as today's workout (GYM-125, GYM-126): blocked while a workout is in progress,
 * asks first when exercises are already picked (unless `replace`), else replaces today's picks, their sets
 * and today's muscle groups with the saved ones and opens the Muscle group page with those groups on (GYM-362). The saved workout is not changed.
 * An exercise done before starts with last time's sets instead of the saved ones, unless "Use what I did last time" is off
 * (Ryan, 2026-12-31, GYM-470).
 */
export function loadSaved(workout: SavedWorkout, session: Pick<Session, 'workoutInProgress' | 'pickedExercises' | 'history'>, replace = false): LoadResult {
  if (session.workoutInProgress) return 'blocked';
  if (session.pickedExercises.length > 0 && !replace) return 'ask';
  const ids = workout.exercises.map((exercise) => exercise.id);
  const loaded: Record<string, PlannedSet[]> = {};
  const today = getTodayWorkout();
  const { units } = today;
  for (const exercise of workout.exercises) {
    const last = today.useLastTime ? lastTime(session, exercise.id, units, today.finished) : undefined;
    loaded[exercise.id] = last ? startingSets(last, today) : exercise.sets.map((set) => ({ ...set, weight: convertWeight(set.weight, workout.units, units), done: false }));
  }
  setTodayWorkout({ name: workout.name.trim(), sets: loaded, currentExercise: '' });
  setPicked(ids);
  showSavedLoaded([...workout.groups], ids);
  return 'loaded';
}
