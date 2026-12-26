/**
 * Growing waits between retries (GYM-18.6): 2 s, 4 s, 8 s ... up to 5 minutes, each with a little random spread
 * so many phones coming back online together do not all hit the server in the same second.
 */

export const FIRST_WAIT_MS = 2_000;
export const LONGEST_WAIT_MS = 5 * 60_000;

/** The wait after `attempts` failures (1 or more). `spread` is 0 to 1 (Math.random() by default). */
export function waitAfter(attempts: number, spread: number = Math.random()): number {
  const base = Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** Math.max(0, attempts - 1));
  // Up to 20 percent either way, never past the longest wait.
  const jitter = base * 0.2 * (spread * 2 - 1);
  return Math.round(Math.min(LONGEST_WAIT_MS, Math.max(FIRST_WAIT_MS / 2, base + jitter)));
}
