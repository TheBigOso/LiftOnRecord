/**
 * The rules for the pinned set logger on a phone (GYM-250). Pure functions only, so they can be unit tested
 * (src/workout/log-bar-rules.test.ts, run by scripts/check-stats-server.py).
 */

import type { PlannedSet } from '@/state/today-workout';

import { timeText } from '../exercises/timed';

import { formatNumber, upNextIndex } from './sets';

/** The pinned logger shows once less than this much of the Sets and reps card is in view. */
export const logBarShowBelow = 240;

/** The set that is up next, as the bar shows it: "Set 2 of 4" and "135 lb × 8". Null when every set is done. */
export function upNextLine(rows: PlannedSet[], units: 'lb' | 'kg'): { index: number; setName: string; numbers: string } | null {
  const index = upNextIndex(rows);
  if (index === -1) return null;
  const row = rows[index];
  const weight = row.weight > 0 ? `${formatNumber(row.weight)} ${units}` : 'Bodyweight';
  const setName = `Set ${index + 1} of ${rows.length}${row.half ? ', half set' : ''}`;
  return { index, setName, numbers: row.minutes !== undefined ? timeText(row.minutes) : `${weight} × ${formatNumber(row.reps)}` };
}

/** The rows with the up next set checked off, or the same rows when every set is done. */
export function logUpNext(rows: PlannedSet[]): PlannedSet[] {
  const index = upNextIndex(rows);
  if (index === -1) return rows;
  return rows.map((item, i) => (i === index ? { ...item, done: true } : item));
}

/** Where the Sets and reps card sits in the page's scroll, in pixels. */
export type SetsPlace = {
  /** How far the page is scrolled. */
  scrollY: number;
  /** The height of the scroll view. */
  view: number;
  /** The top of the page body in the scroll content. */
  contentY: number;
  /** The height of the pinned chips bar at the top of the scroll view. */
  chips: number;
  /** The top of the Sets and reps card inside the page body. */
  setsY: number;
  setsHeight: number;
};

/** True while the Sets and reps card is mostly out of view (less than logBarShowBelow pixels, or less than all of a short card). */
export function setsMostlyOut(g: SetsPlace): boolean {
  if (g.setsHeight <= 0 || g.view <= 0) return false;
  const top = g.contentY + g.setsY;
  const seen = Math.min(top + g.setsHeight, g.scrollY + g.view) - Math.max(top, g.scrollY + g.chips);
  return seen < Math.min(logBarShowBelow, g.setsHeight);
}
