/**
 * Give me a workout (GYM-905, #905; Ryan, 2026-12-11: "Pick the muscles that I didn't use previously").
 * Rule-based, on the phone, with no server or AI call:
 * - The muscle groups trained least recently come first (a group never trained counts as least recent); ties keep
 *   the order of the Home tiles.
 * - Each group is filled with exercises not done in the last 30 days (or never done) first, the common ones (the top
 *   250, which have pictures) before the rest, and never two from the same movement family (bench press, row...).
 * - The same day, groups and roll give the same list; Shuffle (a new roll) gives another. Swap changes one exercise.
 * Relative imports only: the unit test compiles this file on its own.
 */

import { daysFrom } from '../home/calendar';

/** The seven everyday groups Give me a workout can pick, in the order of the Home tiles. */
export const workoutGroups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core'] as const;

/** One finished workout from the person's own log. */
export type DoneWorkout = { day: string; groups: string[]; exerciseIds: string[] };
/** A library exercise. `popular` is true for the top 250 (they have a picture and are the common ones). */
export type Candidate = { id: string; name: string; group: string; popular: boolean };

/** Exercises done within this many days are left out while enough others exist. */
export const freshDays = 30;

export type Length = 20 | 40 | 60;
/** How many groups and exercises each length gets: 20 min one group of 3, 40 min two groups of 2, 60 min three of 2. */
export function planFor(minutes: Length): { groups: number; perGroup: number } {
  if (minutes === 20) return { groups: 1, perGroup: 3 };
  if (minutes === 60) return { groups: 3, perGroup: 2 };
  return { groups: 2, perGroup: 2 };
}

/** Days since each group was last trained (null when never), up to today. Workouts after today are ignored. */
export function daysSinceTrained(history: DoneWorkout[], today: string, groups: readonly string[] = workoutGroups): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const group of groups) out[group] = null;
  for (const workout of history) {
    const ago = daysFrom(workout.day, today);
    if (ago < 0) continue;
    for (const group of workout.groups) {
      if (!(group in out)) continue;
      const seen = out[group];
      if (seen === null || ago < seen) out[group] = ago;
    }
  }
  return out;
}

/** The `count` groups trained least recently, never-trained first, ties in tile order. */
export function leastRecentGroups(history: DoneWorkout[], today: string, count: number, groups: readonly string[] = workoutGroups): string[] {
  const since = daysSinceTrained(history, today, groups);
  const score = (group: string) => (since[group] === null ? Number.POSITIVE_INFINITY : (since[group] as number));
  return groups
    .map((group, index) => ({ group, index }))
    .sort((a, b) => score(b.group) - score(a.group) || a.index - b.index)
    .slice(0, Math.max(0, count))
    .map((item) => item.group);
}

/** Days since each exercise was last done (missing when never). */
export function daysSinceDone(history: DoneWorkout[], today: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const workout of history) {
    const ago = daysFrom(workout.day, today);
    if (ago < 0) continue;
    for (const id of workout.exerciseIds) {
      const seen = out.get(id);
      if (seen === undefined || ago < seen) out.set(id, ago);
    }
  }
  return out;
}

const equipmentWords = new Set([
  'barbell', 'dumbbell', 'dumbbells', 'cable', 'lever', 'smith', 'sled', 'ez', 'kettlebell', 'band', 'resistance',
  'weighted', 'machine', 'plate', 'trap', 'bar', 'bodyweight', 'assisted', 'landmine', 'suspension', 'stability', 'ball',
]);
const modifierWords = new Set([
  'incline', 'decline', 'flat', 'seated', 'standing', 'lying', 'kneeling', 'one', 'single', 'arm', 'leg', 'alternate',
  'alternating', 'close', 'wide', 'narrow', 'reverse', 'grip', 'neutral', 'pronated', 'supinated', 'underhand', 'overhand',
  'high', 'low', 'bent', 'over', 'on', 'with', 'a', 'the', 'and', 'of', 'to', 'in', 'from', 'chair', 'floor', 'stool',
]);

/** The movement an exercise belongs to ("incline-dumbbell-bench-press" and "barbell-bench-press" are both "bench-press"). */
export function family(id: string): string {
  const words = id.toLowerCase().split('-').filter((word) => word && !equipmentWords.has(word) && !modifierWords.has(word) && !/^\d+$/.test(word));
  if (words.length === 0) return id;
  return words.slice(-2).join('-');
}

/** A small seeded random number source (mulberry32), so the same seed gives the same list. */
export function randomFrom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The seed for a day, its groups and a roll number (Shuffle adds one to the roll). */
export function seedFor(today: string, groups: readonly string[], roll: number): number {
  const text = `${today}|${groups.join(',')}|${roll}`;
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Candidates of one group in the order they are tried: fresh and common first, then fresh, then done lately. */
function ordered(candidates: Candidate[], group: string, done: Map<string, number>, random: () => number): Candidate[] {
  const inGroup = shuffled(candidates.filter((item) => item.group === group), random);
  const fresh = (item: Candidate) => (done.get(item.id) ?? Number.POSITIVE_INFINITY) >= freshDays;
  const tier = (item: Candidate) => (fresh(item) ? (item.popular ? 0 : 1) : 2);
  return inGroup
    .map((item, index) => ({ item, index }))
    .sort((a, b) => tier(a.item) - tier(b.item) || a.index - b.index)
    .map((entry) => entry.item);
}

export type GivenWorkout = {
  groups: string[];
  exercises: Candidate[];
  /** Groups that had fewer matching exercises than asked for (the screen says so). */
  short: string[];
};

/** Fills the groups with `perGroup` exercises each, one per movement family. */
export function giveWorkout(options: {
  candidates: Candidate[];
  groups: readonly string[];
  perGroup: number;
  history: DoneWorkout[];
  today: string;
  roll: number;
}): GivenWorkout {
  const { candidates, groups, perGroup, history, today, roll } = options;
  const random = randomFrom(seedFor(today, groups, roll));
  const done = daysSinceDone(history, today);
  const exercises: Candidate[] = [];
  const families = new Set<string>();
  const short: string[] = [];
  for (const group of groups) {
    let got = 0;
    for (const item of ordered(candidates, group, done, random)) {
      if (got >= perGroup) break;
      const key = `${group}:${family(item.id)}`;
      if (families.has(key)) continue;
      families.add(key);
      exercises.push(item);
      got += 1;
    }
    if (got < perGroup) short.push(group);
  }
  return { groups: [...groups], exercises, short };
}

/** Swaps the exercise at `index` for another of its group that isn't in the list and isn't the same movement. */
export function swapOne(options: {
  current: Candidate[];
  index: number;
  candidates: Candidate[];
  history: DoneWorkout[];
  today: string;
  roll: number;
}): Candidate[] {
  const { current, index, candidates, history, today, roll } = options;
  const old = current[index];
  if (!old) return current;
  const random = randomFrom(seedFor(today, [old.group, old.id], roll));
  const done = daysSinceDone(history, today);
  const taken = new Set(current.map((item) => item.id));
  const others = new Set(current.filter((_, at) => at !== index && current[at].group === old.group).map((item) => family(item.id)));
  const next = ordered(candidates, old.group, done, random).find((item) => !taken.has(item.id) && !others.has(family(item.id)) && family(item.id) !== family(old.id))
    ?? ordered(candidates, old.group, done, random).find((item) => !taken.has(item.id));
  if (!next) return current;
  return current.map((item, at) => (at === index ? next : item));
}
