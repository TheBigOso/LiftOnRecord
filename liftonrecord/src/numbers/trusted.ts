/**
 * Catching wrong numbers as they are typed (GYM-917, issue 917): a decimal comma, and a weight far off the last one.
 * Plain functions with no app imports, so the node unit test (trusted.test.ts) can run them.
 */

/** A typed weight more than this far off the last one is asked about (15 percent). */
export const oddJumpLimit = 0.15;

/**
 * A typed number with a decimal comma read as a point: many keyboards type "62,5". One comma with one or two digits
 * after it, and no point, is the decimal. Commas that group thousands ("1,000") are dropped. Anything else is left
 * for the box to refuse.
 */
export function normalizeDecimal(typed: string): string {
  const clean = typed.trim();
  if (/^\d*,\d{1,2}$/.test(clean)) return clean.replace(',', '.');
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(clean)) return clean.replace(/,/g, '');
  // Still being typed: "62," is 62 so far.
  if (/^\d*,$/.test(clean)) return clean.slice(0, -1);
  return clean;
}

/** Whether `next` is more than 15 percent off `previous`. Never with bodyweight or nothing to compare with. */
export function isOdd(previous: number | null | undefined, next: number): boolean {
  if (!previous || previous <= 0 || !(next > 0)) return false;
  // A hair of rounding is not a jump: exactly 15 percent is fine.
  return Math.abs(next - previous) / previous > oddJumpLimit + 1e-9;
}

const number = (value: number) => (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });

function off(previous: number, next: number): string {
  return `${number(Math.round((Math.abs(next - previous) / previous) * 100))}% ${next > previous ? 'more' : 'less'}`;
}

/**
 * The question before a typed set weight counts, or null when there is nothing to ask. `today` are the weights of the
 * sets already done today: a weight close to one of them is a new level for the day, not a slip, so it is not asked again.
 */
export function setWeightQuestion(lastTime: number | null | undefined, next: number, units: string, today: readonly number[] = []): string | null {
  if (!lastTime || !isOdd(lastTime, next)) return null;
  if (today.some((weight) => weight > 0 && !isOdd(weight, next))) return null;
  return `${number(next)} ${units} is ${off(lastTime, next)} than last time, ${number(lastTime)} ${units}. Keep it?`;
}

/** The question before a weigh-in far off the last one is saved, or null. */
export function weighInQuestion(previous: number | null | undefined, next: number, units: string): string | null {
  if (!previous || !isOdd(previous, next)) return null;
  return `${number(next)} ${units} is ${off(previous, next)} than your last weigh-in, ${number(previous)} ${units}. Save it?`;
}
