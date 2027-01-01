/**
 * Search on Home (GYM-13, GYM-96, GYM-120): muscle groups first, then exercises.
 * The exercise names come from a stand-in index made from the exercise animation files (the top 250 list's reviewed
 * name where GYM-242 changed it; the library name still matches).
 * The server catalog (GYM-18, GYM-54) replaces it.
 */

import { isOtherName, otherNames } from '@/exercises/other-names';
import { hiddenCopies, oldSpellings } from '@/exercises/spelling';
import { nextDisplayName } from '@/exercises/top250';

import { recoveryExercises } from '@/exercises/recovery';

import { allCategories, extraCategoryWords } from './groups';

type Entry = [id: string, name: string, aliases: string[]];

export type ExerciseResult = { id: string; name: string };
export type SearchResults = { groups: string[]; exercises: ExerciseResult[]; moreExercises: number };

/** The most exercises listed under the box; the rest are counted, not listed. */
export const maxExerciseResults = 8;

let index: { entry: Entry; text: string }[] | null = null;

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

function load() {
  if (!index) {
    const entries = require('@/data/exercise-index.json') as Entry[];
    const recovery = recoveryExercises.map(({ id, name, others }): Entry => [id, name, [...others]]);
    index = [...entries, ...recovery].filter(([id]) => !hiddenCopies[id]).map(([id, name, aliases]) => {
      const shown = nextDisplayName(id) ?? name;
      const entry: Entry = [id, shown, shown === name ? aliases : [name, ...aliases]];
      return { entry, text: ` ${words([entry[1], ...entry[2], ...otherNames(id), oldSpellings[id] ?? ''].join(' ')).join(' ')}` };
    });
  }
  return index;
}

/** Everyday muscle nicknames so typing "pecs", "lats" or "abs" finds the muscle group (GYM-13, GYM-120). */
const groupWords: Record<string, string> = {
  Chest: ' chest pecs pec pectorals',
  Back: ' back lats lat traps rhomboids',
  Shoulders: ' shoulders shoulder delts delt deltoids',
  Arms: ' arms arm biceps bicep bis triceps tricep tris forearms',
  Legs: ' legs leg quads quadriceps hamstrings hams calves',
  Glutes: ' glutes glute butt booty hips',
  Core: ' core abs ab obliques',
  Cardio: ' cardio',
  Stretching: ' stretching stretch',
  ...Object.fromEntries(Object.entries(extraCategoryWords).map(([group, text]) => [group, ` ${text}`])),
};

export function search(raw: string): SearchResults {
  const typed = words(raw);
  if (typed.length === 0) return { groups: [], exercises: [], moreExercises: 0 };
  const joined = typed.join(' ');

  const groups = allCategories.filter((group) => {
    if (group.toLowerCase().includes(joined)) return true;
    const text = groupWords[group] ?? ` ${group.toLowerCase()}`;
    return typed.every((word) => text.includes(` ${word}`));
  });

  // An exercise matches when every typed word starts a word of its name or an alias.
  const found = load().filter(({ text }) => typed.every((word) => text.includes(` ${word}`)));
  // Best first: the name starts with what was typed, or it is exactly another name of the exercise (GYM-415), then the name has every word,
  // then only an alias matches. Shorter names come before longer ones.
  const rank = ({ entry }: { entry: Entry }) => {
    const name = ` ${words(entry[1]).join(' ')}`;
    if (name.startsWith(` ${joined}`) || isOtherName(entry[0], raw)) return 0;
    return typed.every((word) => name.includes(` ${word}`)) ? 1 : 2;
  };
  found.sort((a, b) => rank(a) - rank(b) || a.entry[1].length - b.entry[1].length);
  const exercises = found.slice(0, maxExerciseResults).map(({ entry }) => ({ id: entry[0], name: entry[1] }));
  return { groups, exercises, moreExercises: Math.max(0, found.length - exercises.length) };
}
