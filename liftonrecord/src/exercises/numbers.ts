/**
 * Every exercise has its own number (Ryan, 2027-01-01, GYM-483): #1, #2, up to #12047. It is the place in
 * src/data/exercise-numbers.json, which scripts/make-exercise-numbers.py only ever adds to at the end, so a number stays
 * the same when exercises are added, renamed or hidden. Never sort or edit that file by hand.
 */

import { hiddenCopies } from './spelling';

let numbers: Map<string, number> | null = null;

/** The exercise's number. A hidden copy has the number of the exercise shown in its place. */
export function numberOf(id: string): number | undefined {
  if (!numbers) numbers = new Map((require('@/data/exercise-numbers.json') as string[]).map((each, index) => [each, index + 1]));
  return numbers.get(hiddenCopies[id] ?? id);
}
