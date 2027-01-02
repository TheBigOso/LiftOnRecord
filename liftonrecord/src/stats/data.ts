/**
 * The numbers on Stats (screen 6; GYM-10, GYM-65, GYM-144, GYM-138, GYM-202).
 * Pure functions only: they turn today's finished workouts and the stand-in history into
 * one list of workouts, and add them up for the time range and the "Show stats for" choice.
 * The server (GYM-10.1, GYM-65.2) replaces this with real queries on workout_sessions and set_logs.
 */

import type { HistoryEntry, PastWorkout } from '@/home/history';
import { areTimes, minutesIn, timeText } from '@/exercises/timed';
import { exerciseById } from '@/pick/library';
import type { FinishedWorkout, PlannedSet } from '@/state/today-workout';

export { inRange } from './in-range';

export type Units = 'lb' | 'kg';

/** `minutes` is there for an exercise logged by time (GYM-471); its weight and reps are 0. */
export type StatsSet = { weight: number; reps: number; done: boolean; half?: boolean; minutes?: number };
export type StatsExercise = { id: string; name: string; sets: StatsSet[] };

export type StatsWorkout = {
  /** Unique within the list: "today-<finishedAt>" or "history-<daysAgo>". */
  key: string;
  /** The typed name, or the muscle groups and the date when it was left blank (GYM-141, GYM-192). */
  name: string;
  /** Only the typed name, when there is one (GYM-344). */
  typedName?: string;
  groups: string[];
  daysAgo: number;
  /** Minutes training. Stand-in: today's workouts measure it when the start is known, else 2.5 minutes a set. */
  minutes: number;
  exercises: StatsExercise[];
  /** The finished workout of today it came from, if any. Back to the workout reopens it. */
  today?: FinishedWorkout;
};

/** The eleven stops of the shared time slider (GYM-65), the same on the Exercise page and the Leaderboard. */
export const rangeStops = [
  { short: '1d', days: 1, spoken: 'Today' },
  { short: '7d', days: 7, spoken: 'Last 7 days' },
  { short: '30d', days: 30, spoken: 'Last 30 days' },
  { short: '90d', days: 90, spoken: 'Last 90 days' },
  { short: '180d', days: 180, spoken: 'Last 180 days' },
  { short: '275d', days: 275, spoken: 'Last 275 days' },
  { short: '1y', days: 365, spoken: 'Last year' },
  { short: '2y', days: 730, spoken: 'Last 2 years' },
  { short: '3y', days: 1095, spoken: 'Last 3 years' },
  { short: '4y', days: 1460, spoken: 'Last 4 years' },
  { short: '5y', days: 1825, spoken: 'Last 5 years' },
] as const;

/** Stand-in body weight in kilograms until Profile logs it (GYM-12, GYM-33). */
export const standInBodyWeightKg = 90;

const KG_TO_LB = 2.20462;

/** Weights keep their own unit and are converted only for showing, to one decimal (GYM-202). */
export function convert(weight: number, from: Units, to: Units): number {
  if (from === to) return weight;
  const value = from === 'kg' ? weight * KG_TO_LB : weight / KG_TO_LB;
  return Math.round(value * 10) / 10;
}

/** "1,234.5 lb". Never more than one decimal. */
export function weightText(weight: number, units: Units): string {
  const rounded = Math.round(weight * 10) / 10;
  return `${rounded.toLocaleString('en-US', { maximumFractionDigits: 1 })} ${units}`;
}

/** A number with at most one decimal, like 4.5 sets. */
export function numberText(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function dateFor(daysAgo: number, now = new Date()): Date {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  date.setDate(date.getDate() - daysAgo);
  return date;
}

/** "Tuesday Dec 1" (GYM-144). */
export function longDate(daysAgo: number, now = new Date()): string {
  const date = dateFor(daysAgo, now);
  return `${weekdays[date.getDay()]} ${months[date.getMonth()]} ${date.getDate()}`;
}

/** "Dec 1". */
export function shortDate(daysAgo: number, now = new Date()): string {
  const date = dateFor(daysAgo, now);
  return `${months[date.getMonth()]} ${date.getDate()}`;
}

/** Whole local days between a time and now. */
export function daysSince(time: number, now = new Date()): number {
  const then = new Date(time);
  const a = new Date(then.getFullYear(), then.getMonth(), then.getDate()).getTime();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

function joinGroups(groups: string[]): string {
  if (groups.length <= 1) return groups[0] ?? 'Workout';
  return `${groups.slice(0, -1).join(', ')} and ${groups[groups.length - 1]}`;
}

/** The name a workout is listed by: its typed name, or "Chest and Back, Dec 7" (GYM-141). */
export function workoutName(name: string, groups: string[], daysAgo: number, now = new Date()): string {
  return name.trim() || `${joinGroups(groups)}, ${shortDate(daysAgo, now)}`;
}

/** A time is not a set (GYM-471). */
function setCount(sets: StatsSet[]): number {
  return sets.reduce((sum, set) => sum + (set.minutes !== undefined ? 0 : set.half ? 0.5 : 1), 0);
}

/** An exercise goes by the library's name today, also in a workout saved under an older name (GYM-367). */
function shownName(id: string, saved: string): string {
  return exerciseById(id)?.name ?? saved;
}

/** The finished workouts of today and the stand-in history as one list, newest first. Weights are in `units`. */
export function allWorkouts(finished: FinishedWorkout[], history: HistoryEntry[], units: Units, now = new Date()): StatsWorkout[] {
  const today: StatsWorkout[] = finished.map((workout) => {
    const daysAgo = daysSince(workout.finishedAt, now);
    const exercises = workout.exercises.map((exercise) => ({
      id: exercise.id,
      name: shownName(exercise.id, exercise.name),
      sets: exercise.sets.map((set: PlannedSet) => ({ weight: convert(set.weight, workout.units ?? units, units), reps: set.reps, done: set.done, half: set.half, ...(set.minutes === undefined ? {} : { minutes: set.minutes }) })),
    }));
    // Measured from the start when the finished workout has it (set at Finish), else 2.5 minutes a checked set. Never
    // less than the times logged in it: a swim is often typed in afterwards (GYM-471).
    const started = workout.startedAt;
    const allSets = exercises.flatMap((exercise) => exercise.sets);
    const checked = allSets.filter((set) => set.done);
    const timed = minutesIn(checked);
    const measured = started && started < workout.finishedAt ? (workout.finishedAt - started) / 60000 : setCount(checked) * 2.5 + timed;
    // A total typed in by hand is shown as typed (GYM-485).
    const minutes = Math.round(workout.timeEdited ? measured : Math.max(measured, timed));
    return {
      key: `today-${workout.finishedAt}`,
      name: workoutName(workout.name, workout.groups, daysAgo, now),
      typedName: workout.name.trim() || undefined,
      groups: workout.groups,
      daysAgo,
      minutes,
      exercises,
      today: workout,
    };
  });

  const days = [...new Set(history.map((entry) => entry.daysAgo))].sort((a, b) => a - b);
  const past: StatsWorkout[] = days.map((daysAgo) => {
    const entries = history.filter((entry) => entry.daysAgo === daysAgo);
    const groups = [...new Set(entries.map((entry) => exerciseById(entry.id)?.group).filter((group): group is string => !!group))];
    const exercises = entries.map((entry) => ({
      id: entry.id,
      name: shownName(entry.id, entry.name),
      sets: Array.from({ length: entry.sets }, () => ({ weight: convert(entry.kg, 'kg', units), reps: entry.reps, done: true })),
    }));
    return {
      key: `history-${daysAgo}`,
      name: workoutName('', groups, daysAgo, now),
      groups,
      daysAgo,
      minutes: Math.round(entries.reduce((sum, entry) => sum + entry.sets, 0) * 2.5),
      exercises,
    };
  });

  return [...today, ...past].sort((a, b) => a.daysAgo - b.daysAgo);
}

/**
 * The same list with the whole workouts read from the server in place of the days put together from the history
 * lines, which only know each exercise's latest workout (GYM-344). One finished on this device is kept once, by the
 * moment it was finished. Newest first.
 */
export function withPastWorkouts(all: StatsWorkout[], past: PastWorkout[], units: Units, now = new Date()): StatsWorkout[] {
  if (past.length === 0) return all;
  const onDevice = new Set(all.flatMap((item) => (item.today ? [item.today.finishedAt] : [])));
  const pastDays = new Set(past.map((workout) => workout.daysAgo));
  const whole: (StatsWorkout & { at: number })[] = past
    .filter((workout) => !onDevice.has(workout.finishedAt))
    .map((workout) => {
      const exercises = workout.exercises.map((exercise) => ({
        id: exercise.id,
        name: shownName(exercise.id, exercise.name),
        sets: exercise.sets.map((set) => ({ weight: convert(set.weight, set.unit, units), reps: set.reps, done: true, half: set.half })),
      }));
      const measured = workout.startedAt > 0 && workout.finishedAt > workout.startedAt;
      return {
        key: `past-${workout.id}`,
        name: workoutName(workout.name, workout.groups, workout.daysAgo, now),
        typedName: workout.name.trim() || undefined,
        groups: workout.groups,
        daysAgo: workout.daysAgo,
        minutes: Math.round(measured ? (workout.finishedAt - workout.startedAt) / 60000 : setCount(exercises.flatMap((exercise) => exercise.sets)) * 2.5),
        exercises,
        at: workout.finishedAt,
      };
    });
  const kept = all.filter((item) => item.today || !pastDays.has(item.daysAgo)).map((item) => ({ ...item, at: item.today?.finishedAt ?? 0 }));
  return [...kept, ...whole].sort((a, b) => a.daysAgo - b.daysAgo || b.at - a.at).map(({ at: _at, ...item }) => item);
}

/** Total workout and the exercises of one workout, for the "Show stats for" drop-down. */
export function showForOptions(workout: StatsWorkout): { key: string; label: string }[] {
  return [{ key: 'total', label: 'Total workout' }, ...workout.exercises.map((exercise) => ({ key: exercise.id, label: exercise.name }))];
}

function doneSets(exercise: StatsExercise): StatsSet[] {
  return exercise.sets.filter((set) => set.done);
}

/** Weight times reps of each checked set. A half set adds exactly what is typed in it (GYM-138). */
export function moved(sets: StatsSet[]): number {
  return sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
}

export function topSet(sets: StatsSet[]): StatsSet | null {
  return sets.reduce<StatsSet | null>((best, set) => (!best || set.weight > best.weight || (set.weight === best.weight && (set.reps > best.reps || (set.reps === best.reps && (set.minutes ?? 0) > (best.minutes ?? 0)))) ? set : best), null);
}

/** Estimated one-rep max (Epley): weight times (1 + reps / 30). Stand-in until GYM-61 picks the formula. */
export function oneRepMax(sets: StatsSet[]): number {
  return sets.reduce((best, set) => Math.max(best, set.weight * (1 + set.reps / 30)), 0);
}

export function setText(set: StatsSet | null, units: Units): string {
  if (!set) return 'None';
  if (set.minutes !== undefined) return timeText(set.minutes);
  return set.weight > 0 ? `${weightText(set.weight, units)} × ${numberText(set.reps)}` : `Bodyweight × ${numberText(set.reps)}`;
}

export type TotalStats = {
  moved: number;
  workouts: number;
  sets: number;
  minutes: number;
  /** One bar per exercise: weight moved and reps done in the range. */
  bars: { id: string; name: string; moved: number; reps: number }[];
  bestLift: number;
};

export function totalStats(workouts: StatsWorkout[]): TotalStats {
  const bars = new Map<string, { id: string; name: string; moved: number; reps: number }>();
  let sets = 0;
  let total = 0;
  let bestLift = 0;
  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      const done = doneSets(exercise);
      const bar = bars.get(exercise.id) ?? { id: exercise.id, name: exercise.name, moved: 0, reps: 0 };
      bar.moved += moved(done);
      bar.reps += done.reduce((sum, set) => sum + set.reps, 0);
      bars.set(exercise.id, bar);
      sets += setCount(done);
      total += moved(done);
      bestLift = Math.max(bestLift, ...done.map((set) => set.weight));
    }
  }
  return {
    moved: total,
    workouts: workouts.length,
    sets,
    minutes: workouts.reduce((sum, workout) => sum + workout.minutes, 0),
    bars: [...bars.values()],
    bestLift,
  };
}

export type ExerciseStats = {
  top: number;
  /** Top weight of the newest session minus the oldest in the range; null with one session. */
  change: number | null;
  sessions: number;
  oneRepMax: number;
  moved: number;
  /** One bar per session in the range, oldest first: its top weight. */
  bars: { key: string; label: string; top: number; reps: number }[];
};

export function exerciseStats(workouts: StatsWorkout[], id: string, now = new Date()): ExerciseStats {
  const sessions = workouts
    .map((workout) => ({ workout, exercise: workout.exercises.find((exercise) => exercise.id === id) }))
    .filter((item): item is { workout: StatsWorkout; exercise: StatsExercise } => !!item.exercise);
  const bars = sessions.map(({ workout, exercise }) => {
    const best = topSet(doneSets(exercise));
    return { key: workout.key, label: shortDate(workout.daysAgo, now), top: best?.weight ?? 0, reps: best?.reps ?? 0 };
  });
  const all = sessions.flatMap(({ exercise }) => doneSets(exercise));
  return {
    top: all.reduce((best, set) => Math.max(best, set.weight), 0),
    change: bars.length > 1 ? bars[bars.length - 1].top - bars[0].top : null,
    sessions: sessions.length,
    oneRepMax: oneRepMax(all),
    moved: moved(all),
    bars,
  };
}

/** The same exercise in the newest earlier workout than the one shown, for "how it compares with last time". */
export function lastTime(workouts: StatsWorkout[], shown: StatsWorkout, id: string): StatsExercise | undefined {
  const earlier = workouts.filter((workout) => workout.key !== shown.key && workout.daysAgo >= shown.daysAgo).sort((a, b) => a.daysAgo - b.daysAgo);
  for (const workout of earlier) {
    if (workout.daysAgo === shown.daysAgo && workout.today && shown.today && workout.today.finishedAt > shown.today.finishedAt) continue;
    const found = workout.exercises.find((exercise) => exercise.id === id);
    if (found) return found;
  }
  return undefined;
}

/** "+120 lb vs last time", "Same as last time" or "First time". */
export function compareText(now: StatsExercise, before: StatsExercise | undefined, units: Units): string {
  if (!before) return 'First time';
  if (timedExercise(now)) {
    if (!timedExercise(before)) return 'First time';
    const longer = minutesIn(doneSets(now)) - minutesIn(doneSets(before));
    return Math.abs(longer) < 0.05 ? 'Same as last time' : `${longer > 0 ? '+' : '-'}${timeText(Math.abs(longer))} vs last time`;
  }
  const a = moved(doneSets(now));
  const b = moved(doneSets(before));
  if (a === 0 && b === 0) {
    const reps = doneSets(now).reduce((s, x) => s + x.reps, 0) - doneSets(before).reduce((s, x) => s + x.reps, 0);
    if (reps === 0) return 'Same as last time';
    return `${reps > 0 ? '+' : '-'}${numberText(Math.abs(reps))} reps vs last time`;
  }
  const change = a - b;
  if (Math.abs(change) < 0.05) return 'Same as last time';
  return `${change > 0 ? '+' : '-'}${weightText(Math.abs(change), units)} vs last time`;
}

/** True for an exercise logged by time (GYM-471). */
export function timedExercise(exercise: StatsExercise): boolean {
  return areTimes(exercise.sets);
}

/** The minutes logged in one exercise. */
export function timeDone(exercise: StatsExercise): number {
  return minutesIn(doneSets(exercise));
}

/** The time of one exercise in each workout of the range, oldest first, like exerciseStats (GYM-471). */
export function timeStats(workouts: StatsWorkout[], id: string, now = new Date()): { total: number; longest: number; sessions: number; bars: { key: string; label: string; minutes: number }[] } {
  const bars = workouts.flatMap((workout) => {
    const minutes = minutesIn(workout.exercises.filter((exercise) => exercise.id === id).flatMap(doneSets));
    return minutes > 0 ? [{ key: workout.key, label: shortDate(workout.daysAgo, now), minutes }] : [];
  });
  return { total: bars.reduce((sum, bar) => sum + bar.minutes, 0), longest: Math.max(0, ...bars.map((bar) => bar.minutes)), sessions: bars.length, bars };
}

export function doneCount(exercise: StatsExercise): number {
  return setCount(doneSets(exercise));
}

/** Where you left off (GYM-142): only when the workout has a set not checked off. */
export type LeftOff = {
  /** The last set checked off, in workout order. Null when none was checked. */
  last: { exercise: StatsExercise; set: number; weight: number; reps: number; minutes?: number } | null;
  /** The first set not checked off: where Pick up where you left off lands. */
  next: { exercise: StatsExercise; set: number };
};

export function leftOff(workout: StatsWorkout): LeftOff | null {
  let next: LeftOff['next'] | null = null;
  let last: LeftOff['last'] = null;
  for (const exercise of workout.exercises) {
    for (let index = 0; index < exercise.sets.length; index += 1) {
      const set = exercise.sets[index];
      if (set.done) last = { exercise, set: index + 1, weight: set.weight, reps: set.reps, minutes: set.minutes };
      else if (!next) next = { exercise, set: index + 1 };
    }
  }
  return next ? { last, next } : null;
}

export function minutesText(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
