/**
 * Home's layout rules (GYM-254), kept free of React so a node unit test can check them (home-layout.test.ts).
 * Which sections a person sees, how wide screens use the width, and what the Saved workouts rows on Home say.
 */

import type { ScreenSize } from '@/hooks/use-screen-size';
import type { SavedStore, SavedWorkout } from '@/pick/saved/saved-store';

/** From this content width the Today card lays out in a row, the tiles take five a row and the lists two columns. */
export const twoColumnsFrom = 640;
/** From this content width (the computer) the Today card sits beside the calendar, tiles and picked day. */
export const besideTilesFrom = 1100;
/** How many saved workouts Home lists; See all opens the full list. */
export const savedOnHomeLimit = 3;

export type HomeLayout = { twoColumns: boolean; besideTiles: boolean };

/** How Home uses the width: `size` from useScreenSize, `width` the measured content width (0 before layout). */
export function homeLayout(size: ScreenSize, width: number): HomeLayout {
  const wide = size !== 'phone';
  const twoColumns = wide && width >= twoColumnsFrom;
  const besideTiles = wide && width >= besideTilesFrom;
  return { twoColumns, besideTiles };
}

export type HomeSections = { isNew: boolean; showFavorites: boolean; showSaved: boolean };

/**
 * A brand new person (no history) gets the first workout card in place of Recent workouts, Favorites and Last
 * session. Favorites and Saved workouts still show for them once they have starred or saved something.
 */
export function homeSections(historyCount: number, starredCount: number, hasSaved: boolean): HomeSections {
  const isNew = historyCount === 0;
  return { isNew, showFavorites: !isNew || starredCount > 0, showSaved: !isNew || hasSaved };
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
