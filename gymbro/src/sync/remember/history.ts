/**
 * "Last time" from the phone's own finished workouts (GYM-257). With the server switch off there is no server
 * history, so the lines Home, Your workout and the Workout screen read (session.history) are worked out from the
 * workouts finished on this phone, with the same code the server build uses for its history
 * (historyFromSessions in ../domain): one line per exercise from its newest workout, counting checked sets only.
 *
 * Pure functions, no React Native imports (remember.test.ts runs them).
 */

import type { HistoryEntry } from '../../home/history';
import type { FinishedWorkout } from '../../state/today-workout';
import { daysBetween, historyFromSessions, localDay, type HistorySession } from '../domain';

import type { Units } from './shape';

/**
 * A history line made from a workout on this phone. `perSet` is every checked set in order, each weight as typed
 * with its unit: the shape GYM-916 (last time's numbers per set) reads, so each set opens at that same set's
 * numbers once that change is merged. Until then the heaviest set's numbers are used for every set, as before.
 */
export type PhoneHistoryLine = HistoryEntry & {
  onPhone: true;
  perSet: { weight: number; unit: Units; reps: number; half?: boolean }[];
};

/**
 * One line per exercise, most recent first. `unitOf` gives the unit a workout's weights were typed in.
 * `today` is the person's own day as YYYY-MM-DD.
 */
export function phoneHistory(finished: readonly FinishedWorkout[], unitOf: (workout: FinishedWorkout) => Units, today: string): PhoneHistoryLine[] {
  const newestFirst = [...finished].sort((a, b) => b.finishedAt - a.finishedAt);
  const byId = new Map<string, FinishedWorkout>();
  const sessions: HistorySession[] = newestFirst.map((workout) => {
    const id = String(workout.finishedAt);
    byId.set(id, workout);
    const unit = unitOf(workout);
    return {
      id,
      day: localDay(workout.finishedAt),
      set_logs: workout.exercises.flatMap((exercise) =>
        exercise.sets.map((set, index) => ({ exercise_id: exercise.id, set_number: index + 1, weight: set.weight, unit, reps: set.reps, half: set.half === true, done: set.done }))
      ),
    };
  });
  return historyFromSessions(sessions, today).map((item) => {
    const workout = byId.get(item.sessionId);
    const exercise = workout?.exercises.find((entry) => entry.id === item.exerciseId);
    const done = (exercise?.sets ?? []).filter((set) => set.done);
    return {
      id: item.exerciseId,
      name: exercise?.name || item.exerciseId,
      daysAgo: item.daysAgo,
      onPhone: true,
      sets: item.sets,
      reps: item.reps,
      kg: item.kg,
      weight: item.weight,
      unit: item.unit,
      perSet: done.map((set, index) => ({ weight: set.weight, unit: item.unit, reps: set.reps, ...(set.half && index === done.length - 1 ? { half: true } : {}) })),
    };
  });
}

/**
 * The history the screens read: this phone's lines, then the lines that were there before (the stand-in examples)
 * for exercises not yet done on this phone. Most recent first, and an exercise is listed once.
 */
export function mergeHistory(phone: readonly PhoneHistoryLine[], base: readonly HistoryEntry[]): HistoryEntry[] {
  const done = new Set(phone.map((line) => line.id));
  const rest = base.filter((line) => !line.onPhone && !done.has(line.id));
  return [...phone, ...rest].sort((a, b) => a.daysAgo - b.daysAgo);
}

/** A weight typed in one unit, in another (exact, not rounded to plates: weight moved is a total, not a plate). */
function convert(weight: number, from: Units, to: Units): number {
  if (from === to) return weight;
  return to === 'kg' ? weight * 0.45359237 : weight / 0.45359237;
}

export type LastSessionNumbers = {
  /** 0 is today. */
  daysAgo: number;
  /** Checked sets; a half set counts as half, as Stats counts it. */
  sets: number;
  /** Weight times reps of every checked set, in `units`, to one decimal. */
  moved: number;
  /** Moved minus the previous session's moved; null when there is no earlier session. */
  change: number | null;
};

/**
 * Home's Last session card from the workouts finished on this phone (validation of GYM-257.1, 2026-12-12: the card
 * used the per-exercise "last time" lines and compared with leftover example lines). A session is a local day:
 * every workout finished that day, checked sets only, the same numbers as the calendar and Stats. "From last time"
 * compares with the newest earlier day that has a finished workout. Null with no finished workout, so the caller
 * keeps the examples until real data arrives.
 */
export function phoneLastSession(
  finished: readonly FinishedWorkout[],
  unitOf: (workout: FinishedWorkout) => Units,
  units: Units,
  today: string
): LastSessionNumbers | null {
  const byDay = new Map<string, { sets: number; moved: number }>();
  for (const workout of finished) {
    const day = localDay(workout.finishedAt);
    const from = unitOf(workout);
    const total = byDay.get(day) ?? { sets: 0, moved: 0 };
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) {
        if (!set.done) continue;
        total.sets += set.half ? 0.5 : 1;
        total.moved += convert(set.weight, from, units) * set.reps;
      }
    }
    byDay.set(day, total);
  }
  const days = [...byDay.keys()].filter((day) => (byDay.get(day)?.sets ?? 0) > 0).sort().reverse();
  if (days.length === 0) return null;
  const round = (value: number) => Math.round(value * 10) / 10;
  const last = byDay.get(days[0])!;
  const before = days.length > 1 ? byDay.get(days[1])! : null;
  return {
    daysAgo: Math.max(0, daysBetween(days[0], today)),
    sets: last.sets,
    moved: round(last.moved),
    change: before ? round(last.moved - before.moved) : null,
  };
}
