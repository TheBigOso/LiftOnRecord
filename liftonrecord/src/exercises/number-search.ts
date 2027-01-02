/**
 * Searching by an exercise's number (GYM-483). Only words that start with # look for one, since 423 names hold a digit
 * ("10 Meter Fly"): "#2" finds exercise 2 first, then the numbers that start with 2. No imports, so the unit test can load it.
 */

/** The digits typed after #, without zeros in front, or null when the words are not a number search. "#" alone is not one yet. */
export function numberTyped(text: string): string | null {
  const digits = /^\s*#\s*(\d+)\s*$/.exec(text)?.[1];
  return digits === undefined ? null : digits.replace(/^0+(?=\d)/, '');
}

/** 0 for the exercise with exactly this number, 1 for one whose number starts with it, -1 for the others. */
export function numberMatch(number: number | undefined, typed: string): 0 | 1 | -1 {
  if (number === undefined) return -1;
  if (String(number) === typed) return 0;
  return String(number).startsWith(typed) ? 1 : -1;
}
