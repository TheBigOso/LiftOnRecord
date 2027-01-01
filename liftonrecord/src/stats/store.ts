/**
 * What Stats (screen 6) remembers while the app is open (GYM-65, GYM-76, GYM-139, GYM-140, GYM-141):
 * the "Show stats for" choice, the time range stop, the note and Share switch being filled in,
 * what Done saved, and which workouts were saved with Save as a workout.
 * Reset on reload, like the rest of the stand-in. The server (GYM-73, GYM-139, GYM-140, GYM-141) replaces it.
 *
 * Server build (stream s8): useLiveTotal, useLiveExercise and useBodyWeight ask the server (./server.ts) for the
 * numbers of the range shown and the newest weigh-in. Until an answer comes, or with the switch off (`live` is
 * null), the screen adds up the workouts on the device and uses the stand-in body weight, exactly as before.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { exerciseById } from '@/pick/library';
import { useProfile } from '@/profile/store';
import { currentUserId } from '@/server/auth';
import { getTodayWorkout, setTodayWorkout, type FinishedWorkout } from '@/state/today-workout';

import type { LiveExercise, LiveTotal } from './adapter';
import { convert, daysSince, shortDate, standInBodyWeightKg, type Units } from './data';
import type { LinePoint } from './lines';

// The switch is read here, not through serverBuild from @/server/gate: the build inlines this exact expression, so
// with the switch off the condition is a constant and the require (with all the server code behind it) is dropped
// from the bundle. An imported constant is not folded and would keep it (check-sync.py step 4).
const live: typeof import('./server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./server')
    : null;

export type FinishNote = { note: string; share: boolean };

export type StatsState = {
  /** "total" or an exercise id (GYM-65). Falls back to "total" when the workout shown has no such exercise. */
  view: string;
  /** Index into rangeStops. Opens on 1 day (GYM-65). */
  range: number;
  /** The note and Share switch being filled in, for the workout with this key (GYM-76). */
  draftFor: string;
  draftNote: string;
  draftShare: boolean;
  /** What Done saved, by workout key. Private: never sent to friends (GYM-140). */
  saved: Record<string, FinishNote>;
  /** Workouts saved with Save as a workout, by workout key, with the name they were saved as (GYM-141). */
  savedAs: Record<string, string>;
  /** The id of that saved copy, by workout key, so a later rename reaches it (GYM-416). */
  savedIds: Record<string, string>;
  /** Workouts whose finish-up was closed with Done. Coming back to Stats shows them without the finish-up card. */
  closed: string[];
};

let current: StatsState = {
  view: 'total',
  range: 0,
  draftFor: '',
  draftNote: '',
  draftShare: false,
  saved: {},
  savedAs: {},
  savedIds: {},
  closed: [],
};

const listeners = new Set<() => void>();

export function setStats(change: Partial<StatsState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function getStats(): StatsState {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStats(): StatsState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

/**
 * Test-only stand-in: a test build can start with a workout finished today, without going through
 * the Workout screen. ?finished=some leaves two sets unchecked, ?finished=all has every set checked.
 * Add &from=finish to open Stats the way Finish does.
 */
const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

function standInFinished(allDone: boolean): FinishedWorkout {
  const now = Date.now();
  const row = (weight: number, reps: number, done = true, half = false) => ({ weight, reps, done, ...(half ? { half: true } : {}) });
  return {
    name: '',
    groups: ['Chest', 'Arms'],
    finishedAt: now,
    exercises: [
      { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [row(155, 8), row(160, 8), row(165, 6), row(165, 6), row(135, 10, true, true)] },
      { id: 'push-up', name: 'Push-up', sets: [row(0, 15), row(0, 15), row(0, 12)] },
      { id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', sets: [row(55, 10), row(55, 10, allDone), row(55, 10, allDone)] },
    ],
  };
}

if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
  const finished = new URLSearchParams(window.location.search).get('finished');
  if ((finished === 'some' || finished === 'all') && getTodayWorkout().finished.length === 0) {
    setTodayWorkout({ finished: [standInFinished(finished === 'all')] });
  }
}

// ---- server build: numbers from the server ------------------------------------------------------------------

const answers = new Map<string, unknown>();
const asking = new Set<string>();
const answerListeners = new Set<() => void>();

function subscribeAnswers(listener: () => void) {
  answerListeners.add(listener);
  return () => {
    answerListeners.delete(listener);
  };
}

/**
 * One server answer per key, asked once and kept while the app is open. Null until it comes (or with no key).
 * The key carries the signed-in user id, so after a sign out another person on the same device never sees the
 * first person's numbers.
 */
function useAnswer<T>(rawKey: string | null, ask: () => Promise<T | null>): T | null {
  const key = rawKey ? `${currentUserId() ?? ''}/${rawKey}` : null;
  useEffect(() => {
    if (!key || answers.has(key) || asking.has(key)) return;
    asking.add(key);
    ask()
      .then((value) => {
        if (value === null) return;
        answers.set(key, value);
        answerListeners.forEach((listener) => listener());
      })
      .catch((error: unknown) => console.warn('Stats could not be read from the server', error))
      .finally(() => asking.delete(key));
    // ask is made fresh each render; the key says everything it asks for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return useSyncExternalStore(
    subscribeAnswers,
    () => (key ? ((answers.get(key) as T | undefined) ?? null) : null),
    () => null
  );
}

/** The range shown: its day (counted back from), its length in days, the unit, and a mark that changes after a Finish. */
export type LiveQuery = { today: string; days: number; unit: Units; version: string };

const nameOf = (id: string) => exerciseById(id)?.name ?? id;
const labelOf = (day: string) => shortDate(daysSince(new Date(`${day}T00:00:00`).getTime()));

/** Total workout numbers from the server, or null (switch off, signed out, not answered yet: add up on the device). */
export function useLiveTotal(query: LiveQuery | null): LiveTotal | null {
  const on = !!query && !!live?.isLive();
  const key = on && query ? `total/${query.today}/${query.days}/${query.unit}/${query.version}` : null;
  return useAnswer(key, () => (live && query ? live.total(query, nameOf) : Promise.resolve(null)));
}

/** One exercise's numbers from the server, or null (see useLiveTotal). */
export function useLiveExercise(query: LiveQuery | null, exerciseId: string | undefined): LiveExercise | null {
  const on = !!query && !!exerciseId && !!live?.isLive();
  const key = on && query ? `exercise/${exerciseId}/${query.today}/${query.days}/${query.unit}/${query.version}` : null;
  return useAnswer(key, () => (live && query && exerciseId ? live.exercise({ ...query, exerciseId }, labelOf) : Promise.resolve(null)));
}

/** Each exercise's times in the range from the server, for the progress lines (GYM-359), or null (see useLiveTotal). */
export function useLiveTimes(query: LiveQuery | null, ids: string[]): Record<string, LinePoint[]> | null {
  const on = !!query && ids.length > 0 && !!live?.isLive();
  const key = on && query ? `times/${ids.join(',')}/${query.today}/${query.days}/${query.unit}/${query.version}` : null;
  return useAnswer(key, async () => {
    if (!live || !query) return null;
    const server = live;
    const answered = await Promise.all(ids.map((exerciseId) => server.exercise({ ...query, exerciseId }, labelOf)));
    const times: Record<string, LinePoint[]> = {};
    for (const [index, exercise] of answered.entries()) {
      if (!exercise) return null;
      times[ids[index]] = exercise.bars.map((bar) => ({ key: bar.key, daysAgo: daysSince(new Date(`${bar.day}T00:00:00`).getTime()), weight: bar.top, reps: bar.reps }));
    }
    return times;
  });
}

/**
 * The newest weigh-in from the server (body_weight_logs), for the Leaderboard's weight class: undefined while it is
 * read and always with the switch off, null when the person has none logged (or it could not be read).
 */
export function useLatestWeighIn(version = ''): { weight: number; unit: Units } | null | undefined {
  const on = !!live?.isLive();
  const answer = useAnswer(on ? `weigh-in/${version}` : null, () => (live ? live.bodyWeight().then((latest) => ({ latest })) : Promise.resolve(null)));
  return on && answer ? answer.latest : undefined;
}

/**
 * Body weight in `units` for best lift divided by body weight: the newest weigh-in from the server in a server
 * build, else the newest one logged on this phone. 0 when none is logged yet: never a made-up weight (GYM-474). The
 * check scripts keep the stand-in.
 */
export function useBodyWeight(units: Units, version = ''): number {
  const on = !!live?.isLive();
  const latest = useAnswer(on ? `body-weight/${version}` : null, () => (live ? live.bodyWeight() : Promise.resolve(null)));
  const { weighIns } = useProfile();
  if (!on) {
    if (process.env.EXPO_PUBLIC_TEST_BUILD === '1') return convert(standInBodyWeightKg, 'kg', units);
    const newest = weighIns.reduce<(typeof weighIns)[number] | null>((best, entry) => (!best || entry.day >= best.day ? entry : best), null);
    return newest ? convert(newest.weight.value, newest.weight.unit, units) : 0;
  }
  return latest ? convert(latest.weight, latest.unit, units) : 0;
}
