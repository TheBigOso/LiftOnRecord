/**
 * Other names for the same exercise (GYM-415): "Reverse Grip Pull-up" is our Chin-Up, "Back Squat" is our
 * Barbell Full Squat. Search finds the exercise by either name and always shows ours. Each name in the list was read by
 * hand; a name that could mean another movement stays out. The names of the newer exercises (GYM-417)
 * are in the same list.
 */

import { recoveryNames } from './recovery';

let names: Record<string, string[]> | null = null;

function load(): Record<string, string[]> {
  return (names ??= require('@/data/other-names.json') as Record<string, string[]>);
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function otherNames(id: string): readonly string[] {
  return load()[id] ?? recoveryNames(id);
}

/** Whether the typed text is exactly another name of this exercise, apart from case and punctuation. */
export function isOtherName(id: string, typed: string): boolean {
  const wanted = plain(typed);
  return otherNames(id).some((name) => plain(name) === wanted);
}
