/**
 * The list on Search all exercises (GYM-70, GYM-129, GYM-131): the whole library, narrowed by the
 * checked muscle groups and the search words, in three parts: Starred, then Recent, then A to Z.
 * Names and nicknames come from the stand-in index (src/data/exercise-index.json); the server
 * library search (GYM-70.1) replaces this.
 */

import { otherNames } from '@/exercises/other-names';
import { oldSpellings } from '@/exercises/spelling';
import { allCategories, extraCategoryWords } from '@/home/groups';
import type { HistoryEntry } from '@/home/history';
import { exercisesIn, extrasOf, type Exercise } from '@/pick/library';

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

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

let index: Map<string, string> | null = null;

function searchText(): Map<string, string> {
  if (!index) {
    const aliases = new Map((require('@/data/exercise-index.json') as Entry[]).map(([id, , names]) => [id, names]));
    index = new Map(
      libraryAll().map((exercise) => [
        exercise.id,
        ` ${words([exercise.name, ...(aliases.get(exercise.id) ?? []), ...otherNames(exercise.id), oldSpellings[exercise.id] ?? '', muscleWords[exercise.group] ?? exercise.group, ...extrasOf(exercise.id).map((category) => extraCategoryWords[category as keyof typeof extraCategoryWords])].join(' ')).join(' ')}`,
      ])
    );
  }
  return index;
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

/** Tests an exercise against typed words: every word must start a word of the name, a nickname or a muscle word. */
export function matcher(text: string): (exercise: Exercise) => boolean {
  const typed = words(text);
  if (typed.length === 0) return () => true;
  const lookup = searchText();
  return (exercise) => {
    const haystack = lookup.get(exercise.id) ?? '';
    return typed.every((word) => haystack.includes(` ${word}`));
  };
}

/** Whether every typed word starts a word of the name itself, not only of a nickname or muscle word. */
export function nameMatches(exercise: Exercise, text: string): boolean {
  const name = ` ${words(exercise.name).join(' ')}`;
  return words(text).every((word) => name.includes(` ${word}`));
}

export function sheetList(text: string, groups: readonly string[], starredIds: readonly string[], history: readonly HistoryEntry[]): SheetList {
  const matching = exercisesIn(groups).filter(matcher(text));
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
