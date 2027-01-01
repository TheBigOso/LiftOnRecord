/** The library exercise a file means (GYM-430): by id, by name, or by another name the app knows. Never a guess. */

import { otherNames } from '@/exercises/other-names';
import { allCategories } from '@/home/groups';
import { exerciseById, exerciseByName, exercisesIn } from '@/pick/library';

import type { LibraryExercise } from './layout';

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Names without their punctuation, and other names, to the one exercise that has each. Null when two do. */
let byPlain: Map<string, LibraryExercise | null> | null = null;

function load(): Map<string, LibraryExercise | null> {
  if (byPlain) return byPlain;
  const all = exercisesIn(allCategories);
  const add = (into: Map<string, LibraryExercise | null>, name: string, exercise: LibraryExercise) => {
    const key = plain(name);
    if (key) into.set(key, into.has(key) && into.get(key)?.id !== exercise.id ? null : exercise);
  };
  const names = new Map<string, LibraryExercise | null>();
  const others = new Map<string, LibraryExercise | null>();
  for (const exercise of all) {
    add(names, exercise.name, exercise);
    for (const other of otherNames(exercise.id)) add(others, other, exercise);
  }
  byPlain = new Map([...others, ...names]);
  return byPlain;
}

export function findExercise(id: string, name: string): LibraryExercise | undefined {
  const known = id ? exerciseById(id) : undefined;
  const wanted = name.trim().replace(/\s+/g, ' ');
  if (known && (!wanted || known.name.toLowerCase() === wanted.toLowerCase())) return known;
  // A name changed by hand in a file the app made wins over the id beside it.
  const named = wanted ? (exerciseByName(wanted) ?? load().get(plain(wanted)) ?? undefined) : undefined;
  return named ?? known;
}
