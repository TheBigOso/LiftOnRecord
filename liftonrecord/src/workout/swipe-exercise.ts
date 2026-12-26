/**
 * The rules for swiping between today's exercises on the Workout page (Ryan, 2026-12-23, GYM-349). Pure functions only,
 * so they can be unit tested (swipe-exercise.test.ts, run by scripts/check-model-turn.py).
 * Right to left opens the next exercise, left to right the one before. There is no going around: at either end the
 * page only gives a small tug.
 */

/** The drag has to go this far sideways, and clearly more sideways than up or down, before the page follows it. */
const START = 12;
/** The furthest the page moves at the first and last exercise, where there is nothing further. */
const TUG = 36;

export function swipeStarts(dx: number, dy: number): boolean {
  return Math.abs(dx) >= START && Math.abs(dx) > Math.abs(dy) * 1.5;
}

/** 1 for the next exercise, -1 for the one before, by the direction of the drag. */
function direction(dx: number): 1 | -1 {
  return dx < 0 ? 1 : -1;
}

function exists(index: number, count: number, step: 1 | -1): boolean {
  return index >= 0 && index + step >= 0 && index + step < count;
}

/** How far the page moves for a drag of `dx`: with the finger, or a small tug where there is no exercise that way. */
export function swipeOffset(dx: number, index: number, count: number): number {
  if (dx === 0 || exists(index, count, direction(dx))) return dx;
  return Math.sign(dx) * Math.min(TUG, Math.abs(dx) * 0.3);
}

/**
 * Where letting go lands: 1 next, -1 before, 0 stay. A drag counts when it is long enough, or a quick flick.
 * `speed` is in pixels per millisecond, negative toward the left.
 */
export function swipeStep(dx: number, speed: number, width: number, index: number, count: number): 1 | -1 | 0 {
  const step = direction(dx);
  if (dx === 0 || !exists(index, count, step)) return 0;
  const far = Math.abs(dx) >= Math.min(90, width * 0.22);
  const flick = Math.abs(dx) >= 30 && Math.abs(speed) > 0.4 && Math.sign(speed) === Math.sign(dx);
  return far || flick ? step : 0;
}
