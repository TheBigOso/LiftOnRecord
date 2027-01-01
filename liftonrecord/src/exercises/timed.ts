/**
 * Exercises logged by time only: how many minutes, with no sets, weight or reps (Ryan, 2026-12-31, GYM-471).
 * Plain ids, so more can be added: nothing here needs the exercise to be in the Cardio group or to have a 3D model.
 * No app imports, so the node unit tests can load it.
 */

import { normalizeDecimal } from '../numbers/trusted';

const timed: ReadonlySet<string> = new Set([
  // Swimming. "swimming" and "swimming-all-fours" are floor exercises and keep their sets.
  'swimming-backstroke', 'swimming-breaststroke', 'swimming-butterfly', 'swimming-crawl-style', 'swim-kick-drill', 'swim-pull-drill',
  // Running
  'run', 'run-on-treadmill', 'jogging-forward', 'short-stride-run', 'place-jog', 'assault-run', 'wheel-run', 'weighted-backpack-running',
  // Walking
  'walking', 'briskly-walking', 'walking-on-treadmill', 'walking-on-incline-treadmill', 'walking-backward-on-a-treadmill', 'hiking',
  'weighted-backpack-walking', 'hydrotherapy-walking-on-spot', 'machine-outdoor-air-walking',
  // Bikes
  'stationary-bike-walk', 'stationary-bike-run', 'indoor-cycling-spin-bike', 'bicycle-recline-walk', 'assault-bike-run', 'aquabike',
  'hands-bike', 'riding-outdoor-bicycle',
  // Rowing
  'rowing-machine', 'arms-only-rowing', 'legs-only-rowing', 'arms-and-body-rowing',
  // Elliptical
  'elliptical-machine-walk', 'elliptical-machine-skiing', 'walking-on-elliptical-machine', 'arc-trainer', 'cycle-cross-trainer', 'walk-wave-machine',
  // Stairs and climbing
  'walking-on-stepmill', 'lever-stepper', 'climbing-stairs', 'climbing-machine', 'versaclimber',
  // Ski machines
  'ski-ergometer', 'kneeling-skierg', 'seated-position-skierg-technique', 'hip-dominant-skierg',
  // Outdoors
  'skiing', 'double-poling', 'inline-skating', 'stand-up-paddleboarding',
  // Recovery (recovery.ts, GYM-472)
  'sauna', 'steam-room', 'hot-tub', 'cold-plunge',
]);

export function isTimed(id: string): boolean {
  return timed.has(id);
}

export const timedIds: readonly string[] = [...timed];

/** What a time starts at when there is no last time, and how far plus and minus go. */
export const startMinutes = 30;
/** Nobody starts with half an hour in ice water (GYM-472). */
const shorter: Readonly<Record<string, number>> = { sauna: 15, 'steam-room': 15, 'hot-tub': 15, 'cold-plunge': 5 };
export const startFor = (id: string): number => shorter[id] ?? startMinutes;
export const maxMinutes = 1440;
const step = 5;

type Row = { weight: number; reps: number; done: boolean; minutes?: number };

/** True when these sets are times: one or more, and each with its minutes. */
export function areTimes(rows: readonly { minutes?: number }[]): boolean {
  return rows.length > 0 && rows.every((row) => row.minutes !== undefined);
}

/** The minutes of these sets added up. */
export function minutesIn(rows: readonly { minutes?: number }[]): number {
  return rows.reduce((sum, row) => sum + (row.minutes ?? 0), 0);
}

/**
 * The rows of an exercise logged by time. Times stay as they are. Sets checked off before times came (or moved here
 * from another exercise) stay as sets, so nothing logged is lost. Anything else becomes one time, last time's or `start`.
 */
export function timedRows<T extends Row>(rows: T[] | undefined, last?: readonly { minutes?: number }[], start = startMinutes): (T | Row)[] {
  if (rows && (areTimes(rows) || rows.some((row) => row.done))) return rows;
  return [{ weight: 0, reps: 0, minutes: minutesIn(last ?? []) || start, done: false }];
}

/** Plus and minus go to the next 5 minutes, and never under 1. */
export function stepMinutes(minutes: number, direction: 1 | -1): number {
  const next = direction === 1 ? Math.floor(minutes / step + 1) * step : Math.ceil(minutes / step - 1) * step;
  return Math.min(maxMinutes, Math.max(1, next));
}

/** Typed minutes: one decimal digit, above 0, a day at most. An empty box or a lone point keeps the old number. */
export function parseMinutes(typed: string): { value: number } | { error: string } | null {
  const clean = normalizeDecimal(typed);
  if (clean === '' || clean === '.') return null;
  if (!/^\d*(\.\d)?$/.test(clean)) return { error: 'Minutes can have one decimal digit.' };
  const value = Number(clean);
  if (value > maxMinutes) return { error: `The most is ${maxMinutes.toLocaleString('en-US')} minutes` };
  if (value <= 0) return { error: 'Type how many minutes' };
  return { value };
}

/** "45 min", "1 h 30 min", "22.5 min". */
export function timeText(minutes: number): string {
  const whole = Math.round(minutes * 10) / 10;
  const hours = Math.floor(whole / 60);
  const rest = Math.round((whole - hours * 60) * 10) / 10;
  if (hours === 0) return `${rest} min`;
  return rest > 0 ? `${hours} h ${rest} min` : `${hours} h`;
}
