/**
 * Search on Home (GYM-13, GYM-96, GYM-120, GYM-911): muscle groups first, then exercises.
 * The exercise names come from a stand-in index made from the exercise animation files (the top 250 list's reviewed
 * name where GYM-242 changed it; the library name still matches).
 * The server catalog (GYM-18, GYM-54) replaces it.
 */

import { hiddenByMyGym } from '@/pick/library';
import { missingKit } from '@/pick/my-gym';

import { muscleGroups } from './groups';
import { groupNicknames, libraryRows, makeSearcher, warm, type Searcher } from './smart-search';

type Entry = [id: string, name: string, aliases: string[]];

export type ExerciseResult = { id: string; name: string };
export type SearchResults = { groups: string[]; exercises: ExerciseResult[]; moreExercises: number };

/** The most exercises listed under the box; the rest are counted, not listed. */
export const maxExerciseResults = 8;

let searcher: Searcher | null = null;

/**
 * Muscle groups first (by name or nickname), then exercises (GYM-911): typo tolerant, gym shorthand (db, rdl, ohp),
 * common lifts first and stretches last. The rules live in smart-search.ts.
 * `myGym: true` leaves out exercises that need kit turned off in My gym, as every other list does (the Home box
 * passes it). Past workouts and saved workouts keep the whole library: a past workout may have been done at another gym.
 */
export function search(raw: string, options: { myGym?: boolean } = {}): SearchResults {
  const found = library()(raw, maxExerciseResults, options.myGym ? visibleInMyGym() : undefined);
  return { groups: found.groups, exercises: found.exercises, moreExercises: Math.max(0, found.total - found.exercises.length) };
}

let lastMissing: ReadonlySet<number> | null = null;
let lastAllow: ((id: string) => boolean) | undefined;

/**
 * The My gym filter (GYM-910, validation F2): says no to an exercise that needs kit the person turned off. Undefined
 * while nothing is turned off. The same function is returned until My gym changes, so the search can reuse its answer.
 */
function visibleInMyGym(): ((id: string) => boolean) | undefined {
  const missing = missingKit();
  if (missing !== lastMissing) {
    lastMissing = missing;
    lastAllow = missing.size === 0 ? undefined : (id) => !hiddenByMyGym(id);
  }
  return lastAllow;
}

/** Builds the search index before the first letter is typed (the box calls this when it gets focus), so typing never waits. */
export function warmSearch(): void {
  warm(library());
}

function library(): Searcher {
  if (!searcher) {
    const rows = libraryRows(
      require('@/data/exercise-index.json') as Entry[],
      require('@/data/exercise-groups.json') as Record<string, [number, number]>,
      muscleGroups,
      require('@/data/top50.json') as { slug: string }[],
      require('@/data/top250-next.json') as { slug: string; name: string }[]
    );
    searcher = makeSearcher(rows, muscleGroups, groupNicknames);
  }
  return searcher;
}
