/**
 * Fresh ideas and Never tried (Ryan, 2027-01-01, GYM-908), worked out on the phone from the person's own logs, so nothing extra
 * is read from the server. Fresh ideas on Home lists exercises from the muscle groups the person trains that they
 * have never done, or not done in 30 days or more, with a Shuffle button. The exercise list on Pick exercises gets a
 * Never tried filter.
 *
 * Days are counted between local day keys ("2026-12-11"), so they follow the person's own time zone. An exercise
 * counts as done when at least one of its sets was checked. Relative imports: unit tests compile this.
 */

import { daysFrom } from './calendar';

/** An exercise not done in this many days or more comes back as a fresh idea. */
export const freshAfterDays = 30;
/** How many fresh ideas Home shows at a time. */
export const freshRowSize = 5;
/** The equipment filter's value that lets every exercise through. */
export const anyEquipment = 'all';

/** A finished workout, as the week strip and Stats see it (only the parts this needs). */
export type LoggedWorkout = { exercises: { id: string; sets: { done: boolean }[] }[] };
/** An exercise that could be suggested, with its place in the usual list order (lower comes first). */
export type Candidate = { id: string; group: string; uses: readonly number[]; rank: number };
/** A fresh idea: the exercise and the days since it was last done (null when never). */
export type FreshIdea = { id: string; days: number | null };

/** Each exercise ever done, by id, with the days since it was last done up to today. Days still to come are ignored. */
export function lastDone(days: Map<string, LoggedWorkout[]>, today: string): Map<string, number> {
  const last = new Map<string, number>();
  for (const [key, workouts] of days) {
    const ago = daysFrom(key, today);
    if (ago < 0) continue;
    for (const workout of workouts) {
      for (const exercise of workout.exercises) {
        if (!exercise.sets.some((set) => set.done)) continue;
        const seen = last.get(exercise.id);
        if (seen === undefined || ago < seen) last.set(exercise.id, ago);
      }
    }
  }
  return last;
}

/**
 * The muscle groups the person trains: those of every exercise done up to today, in the order of `allowed` (groups
 * not in it, such as Cardio, are left out).
 */
export function trainedGroups(
  days: Map<string, LoggedWorkout[]>,
  today: string,
  groupOf: (id: string) => string | undefined,
  allowed: readonly string[]
): string[] {
  const seen = new Set<string>();
  for (const [key, workouts] of days) {
    if (daysFrom(key, today) < 0) continue;
    for (const workout of workouts) {
      for (const exercise of workout.exercises) {
        if (!exercise.sets.some((set) => set.done)) continue;
        const group = groupOf(exercise.id);
        if (group) seen.add(group);
      }
    }
  }
  return allowed.filter((group) => seen.has(group));
}

/** Whether an exercise uses the equipment of the filter ("all" or an index in the equipment names). */
export function matchesEquipment(uses: readonly number[], filter: string): boolean {
  return filter === anyEquipment || uses.includes(Number(filter));
}

/** Only the exercises never done. */
export function neverTried<T extends { id: string }>(list: readonly T[], last: Map<string, number>): T[] {
  return list.filter((item) => !last.has(item.id));
}

/** The same list in a shuffled order that depends only on the seed, so a test can repeat it. */
export function seededShuffle<T>(list: readonly T[], seed: number): T[] {
  // mulberry32: a small, well-mixed number generator.
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Every exercise that can be a fresh idea, best first: from the trained groups, passing the equipment filter, never
 * done or not done in `freshAfterDays` days. Dropped exercises (done before, longest gap first) lead, then the never
 * tried ones in the usual list order (the most common exercises first). When there are enough, the never tried ones
 * come only from the common exercises (rank below `commonBelow`), so the ideas stay ones most gyms can do.
 */
export function freshPool(
  candidates: readonly Candidate[],
  last: Map<string, number>,
  groups: readonly string[],
  equipment: string,
  size: number = freshRowSize,
  commonBelow: number = 250
): FreshIdea[] {
  const wanted = new Set(groups);
  const dropped: (FreshIdea & { rank: number })[] = [];
  const never: (FreshIdea & { rank: number })[] = [];
  for (const item of candidates) {
    if (!wanted.has(item.group) || !matchesEquipment(item.uses, equipment)) continue;
    const days = last.get(item.id);
    if (days === undefined) never.push({ id: item.id, days: null, rank: item.rank });
    else if (days >= freshAfterDays) dropped.push({ id: item.id, days, rank: item.rank });
  }
  dropped.sort((a, b) => (b.days as number) - (a.days as number) || a.rank - b.rank);
  // Most of the library is not common, so the long list is only put in order when it is needed.
  const common = never.filter((item) => item.rank < commonBelow);
  const tried = dropped.length + common.length >= size ? common : never;
  tried.sort((a, b) => a.rank - b.rank);
  return [...dropped, ...tried].map(({ id, days }) => ({ id, days }));
}

/** The fresh ideas Home shows: the first `size` of the pool, or a shuffled pick of it after Shuffle (seed above 0). */
export function freshIdeas(pool: readonly FreshIdea[], seed: number, size: number = freshRowSize): FreshIdea[] {
  return (seed > 0 ? seededShuffle(pool, seed) : pool).slice(0, size);
}

/** "Never tried" or "Not done in 45 days". */
export function ideaLine(days: number | null): string {
  return days === null ? 'Never tried' : `Not done in ${days} days`;
}
