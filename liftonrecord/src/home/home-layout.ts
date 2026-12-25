/**
 * Home's layout rules (GYM-254, GYM-302 to GYM-306), kept free of React so a node unit test can check them
 * (home-layout.test.ts). How wide screens use the width, how many rows each list shows, what the Saved workouts
 * rows say, and what the small Leaderboards block lists.
 */

import type { ScreenSize } from '@/hooks/use-screen-size';
import type { SavedStore, SavedWorkout } from '@/pick/saved/saved-store';

/** From this content width Stats sits beside Leaderboards and Saved workouts beside Recent workouts. */
export const twoColumnsFrom = 640;
/** How many rows Saved workouts, Recent workouts and Favorites (on Stats) each list on Home before See all (GYM-305). */
export const homeListLimit = 3;
/** How many saved workouts Home lists; See all opens the full list. */
export const savedOnHomeLimit = homeListLimit;

export type HomeLayout = { twoColumns: boolean };

/** How Home uses the width: `size` from useScreenSize, `width` the measured content width (0 before layout). */
export function homeLayout(size: ScreenSize, width: number): HomeLayout {
  const wide = size !== 'phone';
  return { twoColumns: wide && width >= twoColumnsFrom };
}

/** The rows a Home list shows: the first `limit`, or all of them once See all is tapped. */
export function shownRows<T>(rows: T[], all: boolean, limit: number = homeListLimit): T[] {
  return all ? rows : rows.slice(0, limit);
}

/** Whether a Home list needs See all: only when it holds more than it shows. */
export function hasMore(count: number, limit: number = homeListLimit): boolean {
  return count > limit;
}

/** Whether the person has anything saved, the AI coach workout included. */
export function hasSavedWorkouts(store: Pick<SavedStore, 'saved' | 'coachWorkout'>): boolean {
  return store.saved.length > 0 || store.coachWorkout !== null;
}

/** The saved workouts Home lists: the AI coach workout first, then the saved ones, at most `limit`. */
export function savedOnHomeRows(
  store: Pick<SavedStore, 'saved' | 'coachWorkout'>,
  limit: number = savedOnHomeLimit
): SavedWorkout[] {
  return [...(store.coachWorkout ? [store.coachWorkout] : []), ...store.saved].slice(0, limit);
}

/** The second line of a saved workout row: its exercise count and groups, such as "3 exercises: Back, Legs". */
export function savedLine(workout: Pick<SavedWorkout, 'exercises' | 'groups'>): string {
  const count = workout.exercises.length;
  return `${count} ${count === 1 ? 'exercise' : 'exercises'}: ${workout.groups.join(', ')}`;
}

/**
 * The second line of a recent workout (GYM-344): "Yesterday · Chest, Shoulders · 5 exercises". Without a typed name the
 * title already lists the muscle groups, so they are not said twice. Only exercises with a checked set count.
 */
export function recentLine(when: string, workout: { typedName?: string; groups: string[]; exercises: { sets: { done: boolean }[] }[] }): string {
  const count = workout.exercises.filter((exercise) => exercise.sets.some((set) => set.done)).length;
  const groups = workout.typedName && workout.groups.length > 0 ? [workout.groups.join(', ')] : [];
  return [when, ...groups, `${count} ${count === 1 ? 'exercise' : 'exercises'}`].join(' · ');
}

// ---- The small Stats and Leaderboards blocks (GYM-304) ----

/** The small Stats block adds up the last 7 days. */
export const statsGlanceDays = 7;
/** The small Leaderboards block lists the top three. */
export const leaderGlanceTop = 3;

type GlanceRow = { rank: number; isMe: boolean };

/** The person's own row (null when they are not ranked), the top rows, and how many are ranked. */
export function leaderGlance<T extends GlanceRow>(rows: T[], top: number = leaderGlanceTop): { mine: T | null; top: T[]; count: number } {
  const ordered = [...rows].sort((a, b) => a.rank - b.rank);
  return { mine: ordered.find((row) => row.isMe) ?? null, top: ordered.slice(0, top), count: ordered.length };
}

/** Leaderboard weight moved is kept in lb; this gives it in the person's unit, rounded as the Leaderboard screen does. */
export function movedForUnits(lb: number, units: 'lb' | 'kg'): number {
  return units === 'kg' ? Math.round(lb / 2.20462) : lb;
}
