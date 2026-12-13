/**
 * Numbers you can trust (GYM-917): a decimal comma, the odd-jump question, local days for Stats and workout length.
 * Pure functions with no imports, so they run under node in every time zone (scripts/check-trusted-numbers.py).
 *
 * The odd-jump question only catches typos as they are typed (7.8 after 78). It never decides what a leaderboard
 * shows: a lift more than 20 lb over the person's best is still held for review by the server (GYM-21), whatever
 * the person answered here.
 */

/** A typed weight more than this far off the last one is asked about before it is saved (15 percent). */
export const oddJumpLimit = 0.15;

/** A gap of more than this many minutes with nothing logged is a break, and is not counted as time training. */
export const longBreakMinutes = 30;

/**
 * A typed number with a decimal comma read as a point (iPhone keypads in many countries type "62,5").
 * One comma followed by one or two digits, with no point, is the decimal: "62,5" is "62.5".
 * Commas that group thousands ("1,000" or "1,234.5") are dropped. Anything else is left for the caller to refuse.
 */
export function normalizeDecimal(typed: string): string {
  const clean = typed.trim();
  if (/^\d*,\d{1,2}$/.test(clean)) return clean.replace(',', '.');
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(clean)) return clean.replace(/,/g, '');
  return clean;
}

export type OddJump = { percent: number; direction: 'more' | 'less' };

/**
 * How far a new weight is off the last one, when that is more than 15 percent. Null when it is close enough,
 * or when either is 0 or missing (bodyweight, or nothing to compare with).
 */
export function oddJump(previous: number | null | undefined, next: number, limit: number = oddJumpLimit): OddJump | null {
  if (!previous || previous <= 0 || !(next > 0)) return null;
  const change = (next - previous) / previous;
  // A hair of rounding is not a jump: exactly 15 percent is fine.
  if (Math.abs(change) <= limit + 1e-9) return null;
  return { percent: Math.round(Math.abs(change) * 100), direction: change > 0 ? 'more' : 'less' };
}

/** A weight as a short text: "62.5 kg", "78 kg", "1,250 lb". */
function amount(value: number, units: string): string {
  return `${(Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 })} ${units}`;
}

/** The question before saving a weigh-in that is far off the last one, or null when there is nothing to ask. */
export function weighInQuestion(previous: number | null | undefined, next: number, units: string): string | null {
  const jump = oddJump(previous, next);
  if (!jump || !previous) return null;
  return `${amount(next, units)} is ${jump.percent}% ${jump.direction} than your last weigh-in, ${amount(previous, units)}. Save it anyway?`;
}

/** The question before keeping a typed set weight that is far off last time, or null when there is nothing to ask. */
export function setWeightQuestion(lastTime: number | null | undefined, next: number, units: string): string | null {
  const jump = oddJump(lastTime, next);
  if (!jump || !lastTime) return null;
  return `${amount(next, units)} is ${jump.percent}% ${jump.direction} than last time, ${amount(lastTime, units)}. Keep it?`;
}

/** Whole days between two times, counted on the phone's own calendar (local midnights), never less than 0. */
export function localDaysBetween(then: number, now: number): number {
  const a = new Date(then);
  const b = new Date(now);
  // Calendar dates as UTC numbers, so a daylight saving day (23 or 25 hours long) still counts as one day.
  const dayA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const dayB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.max(0, Math.round((dayB - dayA) / 86400000));
}

/**
 * Minutes training from the start to the finish (GYM-917). Each checked set is a moment of activity; a gap of more
 * than 30 minutes between two moments (a long break, or a workout left open overnight) is not counted.
 * A workout with no set times (logged before GYM-917) keeps the plain start-to-finish time.
 * Returns null when the start or finish is missing or the finish is not after the start.
 */
export function workoutMinutes(startedAt: number | undefined, finishedAt: number, activity: (number | undefined)[] = [], breakMinutes: number = longBreakMinutes): number | null {
  if (!startedAt || !(finishedAt > startedAt)) return null;
  const times = activity.filter((at): at is number => typeof at === 'number' && at > startedAt && at < finishedAt).sort((x, y) => x - y);
  if (times.length === 0) return Math.round((finishedAt - startedAt) / 60000);
  const limit = breakMinutes * 60000;
  const moments = [startedAt, ...times, finishedAt];
  let total = 0;
  for (let i = 1; i < moments.length; i += 1) {
    const gap = moments[i] - moments[i - 1];
    if (gap <= limit) total += gap;
  }
  return Math.round(total / 60000);
}
