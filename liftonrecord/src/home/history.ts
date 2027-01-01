/**
 * Stand-in for the workout history behind Favorites and Recent workouts (GYM-86, GYM-14, GYM-87, GYM-143).
 * In a server build with someone signed in, src/home/server.ts replaces it with the person's finished workouts. A test can set it in the address:
 * ?history=0 is a brand new person with no history and no favorites.
 */

import { convert, weightText, type Units } from '@/stats/data';

export type HistoryEntry = {
  /** The exercise id, the same ids as the exercise names in the search index. */
  id: string;
  name: string;
  /** How many days ago it was last done. 0 is today. */
  daysAgo: number;
  sets: number;
  reps: number;
  /** Weight in kilograms; 0 is bodyweight. */
  kg: number;
  /** From the server only: the heaviest set's weight exactly as typed, with its unit (GYM-202). */
  weight?: number;
  unit?: 'lb' | 'kg';
};

/** A whole finished workout read from the server, with every checked set (GYM-344). */
export type PastWorkout = {
  id: string;
  /** The name the person gave it, or empty. */
  name: string;
  groups: string[];
  daysAgo: number;
  /** Date.getTime() numbers, 0 when not known. */
  startedAt: number;
  finishedAt: number;
  exercises: { id: string; name: string; sets: { weight: number; unit: Units; reps: number; half: boolean }[] }[];
};

/**
 * Last time's weight in the person's unit: exactly as typed when the server gave it in that unit, else from kg
 * on the plates (5 lb or 2.5 kg), as the stand-in always did.
 */
export function entryWeight(entry: HistoryEntry, units: 'lb' | 'kg'): number {
  if (entry.weight !== undefined && entry.unit === units) return entry.weight;
  if (units === 'kg') return Math.round(Math.round(entry.kg / 2.5) * 2.5 * 10) / 10;
  return Math.round((entry.kg * 2.20462) / 5) * 5;
}

/** Sample workouts for the check scripts, never in a normal build (GYM-474). Most recent first. */
export const standInHistory: HistoryEntry[] = [
  { id: 'barbell-bench-press', name: 'Barbell Bench Press', daysAgo: 1, sets: 4, reps: 8, kg: 70 },
  { id: 'push-up', name: 'Push-up', daysAgo: 1, sets: 3, reps: 15, kg: 0 },
  { id: 'barbell-deadlift', name: 'Barbell Deadlift', daysAgo: 3, sets: 3, reps: 5, kg: 110 },
  { id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', daysAgo: 5, sets: 3, reps: 10, kg: 26 },
  { id: 'pull-up', name: 'Pull-up', daysAgo: 9, sets: 3, reps: 8, kg: 0 },
  { id: 'barbell-full-squat', name: 'Barbell Full Squat', daysAgo: 12, sets: 4, reps: 6, kg: 90 },
];

/** Starred exercises a person starts with in the stand-in. One has never been done. */
export const standInFavorites = ['barbell-bench-press', 'pull-up', 'dumbbell-lateral-raise'];

export const standInNames: Record<string, string> = { 'dumbbell-lateral-raise': 'Dumbbell Lateral Raise' };

/** "Today", "Yesterday" or "3 days ago". */
export function whenDone(daysAgo: number): string {
  if (daysAgo <= 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return `${daysAgo} days ago`;
}

/**
 * "4 sets of 8 at 154.3 lb" or "3 sets of 15, bodyweight", in the person's own unit. Home used to say kg here
 * while the day's card above it said lb for the same lift (GYM-280 fix); the same conversion as the day's card is
 * used, so the two numbers match.
 */
export function setsText(entry: HistoryEntry, units: Units): string {
  const sets = `${entry.sets} ${entry.sets === 1 ? 'set' : 'sets'} of ${entry.reps}`;
  return entry.kg > 0 ? `${sets} at ${weightText(convert(entry.kg, 'kg', units), units)}` : `${sets}, bodyweight`;
}

/**
 * The small line under a favorite: the last session when it was in the last 7 days,
 * "Not done in N days" when it was longer ago, "Not done yet" when never (GYM-143).
 */
export function favoriteLine(history: HistoryEntry[], id: string, units: Units): string {
  const entry = history.find((item) => item.id === id);
  if (!entry) return 'Not done yet';
  if (entry.daysAgo > 7) return `Not done in ${entry.daysAgo} days`;
  return `${whenDone(entry.daysAgo)}: ${setsText(entry, units)}`;
}
