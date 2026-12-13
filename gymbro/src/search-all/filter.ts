/**
 * The list on Search all exercises (GYM-70, GYM-129, GYM-131): the whole library, narrowed by the
 * checked muscle groups and the search words, in three parts: Starred, then Recent, then A to Z.
 * Names and nicknames come from the stand-in index (src/data/exercise-index.json); the server
 * library search (GYM-70.1) replaces this.
 */

import { muscleGroups } from '@/home/groups';
import type { HistoryEntry } from '@/home/history';
import { everyExerciseIn, exercisesIn, type Exercise } from '@/pick/library';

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
        ` ${words([exercise.name, ...(aliases.get(exercise.id) ?? []), muscleWords[exercise.group] ?? exercise.group].join(' ')).join(' ')}`,
      ])
    );
  }
  return index;
}

/** Every exercise in the library, A to Z (My gym hides some from the list, never from the count or the search index). */
export function libraryAll(): Exercise[] {
  return everyExerciseIn(muscleGroups);
}

/** The real number of exercises in the library. It never changes with the search or the filter. */
export function libraryCount(): number {
  return libraryAll().length;
}

export type SheetList = { starred: Exercise[]; recent: Exercise[]; rest: Exercise[] };

/** How many days back Recent reaches (GYM-129). */
export const recentDays = 30;

export function sheetList(text: string, groups: readonly string[], starredIds: readonly string[], history: readonly HistoryEntry[]): SheetList {
  const typed = words(text);
  const lookup = searchText();
  const matching = exercisesIn(groups).filter((exercise) => {
    if (typed.length === 0) return true;
    const haystack = lookup.get(exercise.id) ?? '';
    // Every typed word must start a word of the name, a nickname or a muscle word.
    return typed.every((word) => haystack.includes(` ${word}`));
  });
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
