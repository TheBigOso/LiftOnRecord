/**
 * The list on Search all exercises (GYM-70, GYM-129, GYM-131): the whole library, narrowed by the
 * checked muscle groups and the search words, in three parts: Starred, then Recent, then A to Z.
 * Names and nicknames come from the stand-in index (src/data/exercise-index.json); the server
 * library search (GYM-70.1) replaces this.
 */

import { numberMatch, numberTyped } from '@/exercises/number-search';
import { numberOf } from '@/exercises/numbers';
import { otherNames } from '@/exercises/other-names';
import { oldSpellings } from '@/exercises/spelling';
import { allCategories, extraCategoryWords } from '@/home/groups';
import type { HistoryEntry } from '@/home/history';
import { exercisesIn, extrasOf, type Exercise } from '@/pick/library';

import { makeSearch, searchText, words, type Found } from './forgiving';

type Entry = [id: string, name: string, aliases: string[]];

/** Everyday muscle words that point at a muscle group, so "pecs" finds Chest exercises. */
const muscleWords: Record<string, string> = {
  Chest: 'chest pecs pec pectorals',
  Back: 'back lats lat traps rhomboids',
  Shoulders: 'shoulders shoulder delts delt deltoids',
  Arms: 'arms arm biceps bicep triceps tricep forearms',
  Legs: 'legs leg quads quadriceps hamstrings hams calves',
  Glutes: 'glutes glute butt hips',
  Core: 'core abs ab obliques',
  Cardio: 'cardio',
  Stretching: 'stretching stretch',
};

type Texts = { name: string; all: string };
let index: Map<string, Texts> | null = null;
let search: ReturnType<typeof makeSearch> | null = null;

function texts(): Map<string, Texts> {
  if (!index) {
    const aliases = new Map((require('@/data/exercise-index.json') as Entry[]).map(([id, , names]) => [id, names]));
    index = new Map(
      libraryAll().map((exercise) => [
        exercise.id,
        {
          name: searchText([exercise.name]),
          all: searchText([exercise.name, ...(aliases.get(exercise.id) ?? []), ...otherNames(exercise.id), oldSpellings[exercise.id] ?? '', muscleWords[exercise.group] ?? exercise.group, ...extrasOf(exercise.id).map((category) => extraCategoryWords[category as keyof typeof extraCategoryWords])]),
        },
      ])
    );
  }
  return index;
}

/** The last words typed and what they found, since a list is first narrowed and then put in order by the same words. */
let last: { text: string; found: (exercise: Exercise) => Found } | null = null;

/** How well an exercise matches typed words: in its name, in another name or muscle word, or only with a typo (GYM-911). */
export function finder(text: string): (exercise: Exercise) => Found {
  if (last?.text === text) return last.found;
  // "#12001" looks for the exercise with that number, and nothing else (GYM-483).
  const number = numberTyped(text);
  if (number !== null) return (exercise) => numberMatch(numberOf(exercise.id), number);
  const all = texts();
  search ??= makeSearch([...all.values()].map((each) => each.all));
  const find = search(text);
  const seen = new Map<string, Found>();
  const found = (exercise: Exercise): Found => {
    let how = seen.get(exercise.id);
    if (how === undefined) {
      const own = all.get(exercise.id);
      how = own ? find(own.name, own.all) : -1;
      seen.set(exercise.id, how);
    }
    return how;
  };
  last = { text, found };
  return found;
}

/** Every exercise in the library, A to Z. */
export function libraryAll(): Exercise[] {
  return exercisesIn(allCategories);
}

/** The real number of exercises in the library. It never changes with the search or the filter. */
export function libraryCount(): number {
  return libraryAll().length;
}

export type SheetList = { starred: Exercise[]; recent: Exercise[]; rest: Exercise[] };

/** How many days back Recent reaches (GYM-129). */
export const recentDays = 30;

/** Tests an exercise against typed words: every word must be in the name, a nickname or a muscle word, a typo allowed. */
export function matcher(text: string): (exercise: Exercise) => boolean {
  if (words(text).length === 0) return () => true;
  const found = finder(text);
  return (exercise) => found(exercise) >= 0;
}

export function sheetList(text: string, groups: readonly string[], starredIds: readonly string[], history: readonly HistoryEntry[]): SheetList {
  const matching = exercisesIn(groups).filter(matcher(text));
  if (numberTyped(text) !== null) matching.sort((a, b) => numberOf(a.id)! - numberOf(b.id)!);
  const byId = new Map(matching.map((exercise) => [exercise.id, exercise]));
  const starred = matching.filter((exercise) => starredIds.includes(exercise.id));
  // Recent: each exercise done in the last 30 days once, newest first. A starred one shows under Starred only.
  const seen = new Set<string>();
  const recent: Exercise[] = [];
  for (const entry of [...history].sort((a, b) => a.daysAgo - b.daysAgo)) {
    if (entry.daysAgo > recentDays || seen.has(entry.id) || starredIds.includes(entry.id)) continue;
    const exercise = byId.get(entry.id);
    if (!exercise) continue;
    seen.add(entry.id);
    recent.push(exercise);
  }
  const rest = matching.filter((exercise) => !starredIds.includes(exercise.id) && !seen.has(exercise.id));
  return { starred, recent, rest };
}
