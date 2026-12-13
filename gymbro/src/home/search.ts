/**
 * Search on Home (GYM-13, GYM-96, GYM-120, GYM-911): muscle groups first, then exercises.
 * The exercise names come from a stand-in index made from the exercise animation files (the top 250 list's reviewed
 * name where GYM-242 changed it; the library name still matches).
 * The server catalog (GYM-18, GYM-54) replaces it.
 */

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
 */
export function search(raw: string): SearchResults {
  const found = library()(raw, maxExerciseResults);
  return { groups: found.groups, exercises: found.exercises, moreExercises: Math.max(0, found.total - found.exercises.length) };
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
