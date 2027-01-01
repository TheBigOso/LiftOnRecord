/**
 * Workout history as a file (GYM-429 export, GYM-430 import): the facts a file holds, the same in JSON, XML and Excel,
 * and how a file is checked before anything is saved. Pure TypeScript, so node can test it.
 *
 * A file holds workouts, a workout its exercises, an exercise its rows. A row is "this many sets of this many reps at
 * this weight", or one time in minutes for an exercise logged by time (GYM-471): a run of sets that are the same is one row, and a new row starts when anything changes.
 *
 * TWO KINDS OF FILE come in. One the app made carries the exact moments ("Exact start", "Exact finish", with the
 * phone's distance from UTC), so a workout comes back to the millisecond and on its own day. One a person made only has
 * a date and two times, read on this phone's clock. If someone changes the date or a time in a file the app made, what
 * they typed wins over the exact moment.
 */

import { maxMinutes } from '../../exercises/timed';
import type { FinishedWorkout, PlannedSet } from '@/state/today-workout';

export const layoutVersion = 1;

export type Units = 'lb' | 'kg';

/** One row, as read. Values are what the file held: numbers, text or nothing. `where` says where it is, like "Row 12". */
export type FileSet = { where: string; sets: unknown; weight: unknown; unit: unknown; reps: unknown; minutes?: unknown; half: unknown; done: unknown };
export type FileExercise = { where: string; id: unknown; name: unknown; swappedOut: unknown; sets: FileSet[] };
export type FileWorkout = {
  where: string;
  name: unknown;
  date: unknown;
  start: unknown;
  finish: unknown;
  exactStart: unknown;
  exactFinish: unknown;
  stoppedEarly: unknown;
  exercises: FileExercise[];
};

/** The rows of the file for one exercise, ready to write. */
export type OutSet = { sets: number; weight: number; unit: Units; reps: number; minutes?: number; half: boolean; done: boolean };
export type OutExercise = { id: string; name: string; swappedOut: boolean; sets: OutSet[] };
export type OutWorkout = {
  name: string;
  date: string;
  /** Empty when the app never knew when the workout started. */
  start: string;
  finish: string;
  exactStart: string;
  exactFinish: string;
  stoppedEarly: boolean;
  exercises: OutExercise[];
};

const two = (value: number) => String(value).padStart(2, '0');

export function dateText(date: Date): string {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function timeText(date: Date): string {
  return `${two(date.getHours())}:${two(date.getMinutes())}:${two(date.getSeconds())}`;
}

/** "2026-12-30T16:58:40.123-08:00": the exact moment, with the clock on the wall where it was written. */
export function exactText(date: Date): string {
  const away = -date.getTimezoneOffset();
  const size = Math.abs(away);
  return `${dateText(date)}T${timeText(date)}.${String(date.getMilliseconds()).padStart(3, '0')}${away < 0 ? '-' : '+'}${two(Math.floor(size / 60))}:${two(size % 60)}`;
}

/**
 * The file's name: username, year-month-day, then the time (Ryan, 2026-12-30), like
 * TheBigOso-7777_2026-12-30_16-49-07.json. A character a file name can't hold becomes a dash.
 */
export function fileName(username: string, now: Date, ending: string): string {
   
  const who = username.trim().replace(/[\s\\/:*?"<>|#%&{}$!'@+`=,;()[\]~^\u0000-\u001f]+/g, '-').replace(/^[-._]+|[-._]+$/g, '').slice(0, 60);
  return `${who || 'LiftOnRecord'}_${dateText(now)}_${timeText(now).replace(/:/g, '-')}.${ending}`;
}

function rowsOf(sets: PlannedSet[], unit: Units): OutSet[] {
  const rows: OutSet[] = [];
  for (const set of sets) {
    const last = rows[rows.length - 1];
    const half = !!set.half;
    if (set.minutes !== undefined) {
      rows.push({ sets: 1, weight: 0, unit, reps: 0, minutes: set.minutes, half: false, done: set.done });
      continue;
    }
    if (last && last.minutes === undefined && last.weight === set.weight && last.reps === set.reps && last.half === half && last.done === set.done) last.sets += 1;
    else rows.push({ sets: 1, weight: set.weight, unit, reps: set.reps, half, done: set.done });
  }
  return rows;
}

/** Every finished workout as the file holds it, oldest first. `units` is the app's setting, for a workout that kept no unit of its own. */
export function toFile(finished: readonly FinishedWorkout[], units: Units): OutWorkout[] {
  return [...finished]
    .sort((a, b) => a.finishedAt - b.finishedAt)
    .map((workout) => {
      const finish = new Date(workout.finishedAt);
      const start = workout.startedAt ? new Date(workout.startedAt) : null;
      return {
        name: workout.name,
        date: dateText(start ?? finish),
        start: start ? timeText(start) : '',
        finish: timeText(finish),
        exactStart: start ? exactText(start) : '',
        exactFinish: exactText(finish),
        stoppedEarly: !!workout.stopped,
        exercises: workout.exercises.map((exercise) => ({
          id: exercise.id,
          name: exercise.name,
          swappedOut: !!exercise.swappedOut,
          sets: rowsOf(exercise.sets, workout.units ?? units),
        })),
      };
    });
}

// ---- reading ------------------------------------------------------------------------------------------------------

export type Problem = { where: string; why: string };
export type ReadExercise = { id: string; name: string; swappedOut: boolean; sets: (PlannedSet & { unit: Units })[] };
export type ReadWorkout = { name: string; startedAt?: number; finishedAt: number; stopped: boolean; exercises: ReadExercise[] };
export type Checked = { workouts: ReadWorkout[]; problems: Problem[]; /** Workouts left out whole because of a problem. */ heldBack: number };

const day = 86_400_000;
/** More than anyone logs, and few enough that a wrong file can't fill the phone. */
const mostSets = 100;

const isBlank = (value: unknown) => value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
const textOf = (value: unknown) => (isBlank(value) ? '' : String(value).trim());

/** 155, "155", "1,055" and "62,5". Null when it is anything else. */
export function numberOf(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  let text = textOf(value);
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) text = text.replace(/,/g, '');
  else if (/^\d+,\d{1,2}$/.test(text)) text = text.replace(',', '.');
  return /^\d+(\.\d+)?$|^\.\d+$/.test(text) ? Number(text) : null;
}

/** yes or no. Null when it is neither; `blank` when nothing is there. */
function yesNo(value: unknown, blank: boolean): boolean | null {
  if (typeof value === 'boolean') return value;
  const text = textOf(value).toLowerCase();
  if (text === '') return blank;
  if (['yes', 'y', 'true', '1'].includes(text)) return true;
  if (['no', 'n', 'false', '0'].includes(text)) return false;
  return null;
}

/** Pounds unless the file says kilos (Ryan, 2026-12-30). Null when it says something else. */
export function unitOf(value: unknown): Units | null {
  const text = textOf(value).toLowerCase().replace(/\.$/, '');
  if (['', 'lb', 'lbs', 'pound', 'pounds'].includes(text)) return 'lb';
  if (['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms'].includes(text)) return 'kg';
  return null;
}

type Day = { year: number; month: number; date: number };

/** Year-month-day as text, or the day number Excel keeps for a date. */
export function dayOf(value: unknown): Day | null {
  if (typeof value === 'number') {
    if (!(value >= 1 && value < 2_958_466)) return null;
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * day);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, date: date.getUTCDate() };
  }
  const found = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(textOf(value));
  if (!found) return null;
  const [year, month, date] = [Number(found[1]), Number(found[2]), Number(found[3])];
  const real = new Date(Date.UTC(year, month - 1, date));
  return year >= 1900 && real.getUTCMonth() === month - 1 && real.getUTCDate() === date ? { year, month, date } : null;
}

/** Seconds into the day: "16:05", "16:05:12", "4:05 PM", or the part of a day Excel keeps for a time. */
export function secondsOf(value: unknown): number | null {
  if (typeof value === 'number') return value >= 0 && Number.isFinite(value) ? Math.round((value - Math.floor(value)) * 86_400) % 86_400 : null;
  const found = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap])?\.?(?:m\.?)?$/i.exec(textOf(value));
  if (!found) return null;
  let hour = Number(found[1]);
  const [minute, second] = [Number(found[2]), Number(found[3] ?? 0)];
  if (found[4]) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (found[4].toLowerCase() === 'p' ? 12 : 0);
  }
  return hour < 24 && minute < 60 && second < 60 ? hour * 3600 + minute * 60 + second : null;
}

type Exact = { at: number; day: Day; seconds: number };

function exactOf(value: unknown): Exact | null {
  const text = textOf(value);
  const found = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})\.\d{3}[+-]\d{2}:\d{2}$/.exec(text);
  if (!found) return null;
  const at = Date.parse(text);
  const wall = dayOf(found[1]);
  const seconds = secondsOf(found[2]);
  return Number.isNaN(at) || !wall || seconds === null ? null : { at, day: wall, seconds };
}

const sameDay = (a: Day, b: Day) => a.year === b.year && a.month === b.month && a.date === b.date;
const onClock = (on: Day, seconds: number, later = 0) => new Date(on.year, on.month - 1, on.date + later, 0, 0, seconds).getTime();

type Times = { startedAt?: number; finishedAt: number; own: boolean } | { missing: string[] } | { why: string };

/** When a workout started and finished, or what is wrong with it. */
function timesOf(workout: FileWorkout, now: number): Times {
  const exactFinish = exactOf(workout.exactFinish);
  const exactStart = exactOf(workout.exactStart);
  const missing: string[] = [];
  if (isBlank(workout.date)) missing.push('Date');
  // The app doesn't know when some of its own older workouts started; those still come back.
  if (isBlank(workout.start) && !(exactFinish && isBlank(workout.exactStart))) missing.push('Start time');
  if (isBlank(workout.finish)) missing.push('Finish time');
  if (missing.length > 0) return { missing };
  const on = dayOf(workout.date);
  if (!on) return { why: 'The date can’t be read. Write it as year-month-day, like 2026-12-30.' };
  const start = isBlank(workout.start) ? null : secondsOf(workout.start);
  if (start === null && !isBlank(workout.start)) return { why: 'The start time can’t be read. Write it like 16:05 or 4:05 PM.' };
  const finish = secondsOf(workout.finish);
  if (finish === null) return { why: 'The finish time can’t be read. Write it like 16:58 or 4:58 PM.' };

  let startedAt: number | undefined;
  let finishedAt: number;
  let own = false;
  const untouched =
    exactFinish !== null &&
    exactFinish.seconds === finish &&
    (start === null ? sameDay(exactFinish.day, on) : exactStart !== null && exactStart.seconds === start && sameDay(exactStart.day, on));
  if (untouched) {
    own = true;
    finishedAt = exactFinish.at;
    if (start !== null) startedAt = exactStart!.at;
  } else if (start === null) {
    finishedAt = onClock(on, finish);
  } else {
    // A finish earlier on the clock than the start is after midnight; more than 12 hours of that is a typing mistake.
    const later = finish < start ? 1 : 0;
    if (later && finish + 86_400 - start > 43_200) return { why: 'The finish time is before the start time.' };
    startedAt = onClock(on, start);
    finishedAt = onClock(on, finish, later);
  }
  if (finishedAt > now + (own ? day : 300_000)) return { why: 'The workout is in the future.' };
  return { ...(startedAt === undefined ? {} : { startedAt }), finishedAt, own };
}

function setsOf(row: FileSet, own: boolean): { sets: (PlannedSet & { unit: Units })[] } | { missing: string[] } | { why: string } {
  // An exercise logged by time has minutes, and no sets, reps or weight (GYM-471).
  if (!isBlank(row.minutes)) {
    const minutes = numberOf(row.minutes);
    if (minutes === null || minutes <= 0 || minutes > maxMinutes) return { why: `The minutes have to be a number above 0, up to ${maxMinutes}.` };
    if (numberOf(row.reps) || numberOf(row.weight)) return { why: 'Write the minutes, or the sets, reps and weight, not both.' };
    const done = yesNo(row.done, true);
    if (done === null) return { why: 'Done has to be yes or no.' };
    return { sets: [{ weight: 0, reps: 0, minutes, done, unit: unitOf(row.unit) ?? 'lb' }] };
  }
  const missing = ([['Sets', row.sets], ['Reps', row.reps], ['Weight', row.weight]] as const).filter(([, value]) => isBlank(value)).map(([name]) => name);
  if (missing.length > 0) return { missing };
  const count = numberOf(row.sets);
  if (count === null || !Number.isInteger(count) || count < 1 || count > mostSets) return { why: `The number of sets has to be a whole number from 1 to ${mostSets}.` };
  const reps = numberOf(row.reps);
  if (reps === null || reps > 9999 || (reps <= 0 && !own)) return { why: 'The number of reps has to be a number above 0.' };
  const weight = /^(bw|body\s?weight)$/i.test(textOf(row.weight)) ? 0 : numberOf(row.weight);
  if (weight === null || weight > 99_999) return { why: 'The weight has to be a number. Write 0 for bodyweight.' };
  const unit = unitOf(row.unit);
  if (!unit) return { why: 'The unit has to be lb or kg.' };
  const half = yesNo(row.half, false);
  const done = yesNo(row.done, true);
  if (half === null || done === null) return { why: 'Half set and Done have to be yes or no.' };
  return { sets: Array.from({ length: count }, () => ({ weight, reps, done, ...(half ? { half: true } : {}), unit })) };
}

const missingText = (names: string[]) => `Missing: ${names.join(', ')}.`;

/**
 * Checks every workout in a file. A workout with anything wrong in it is left out whole, so none comes in half
 * complete, and each thing wrong is listed with where it is.
 */
export function checkFile(workouts: FileWorkout[], now: number): Checked {
  const good: ReadWorkout[] = [];
  const problems: Problem[] = [];
  let heldBack = 0;
  for (const workout of workouts) {
    const before = problems.length;
    const times = timesOf(workout, now);
    if ('missing' in times) problems.push({ where: workout.where, why: missingText(times.missing) });
    else if ('why' in times) problems.push({ where: workout.where, why: times.why });
    const own = 'own' in times && times.own;
    const stopped = yesNo(workout.stoppedEarly, false);
    if (stopped === null) problems.push({ where: workout.where, why: 'Stopped early has to be yes or no.' });
    const exercises: ReadExercise[] = [];
    if (workout.exercises.length === 0 && !own) problems.push({ where: workout.where, why: 'There are no exercises in this workout.' });
    for (const exercise of workout.exercises) {
      const id = textOf(exercise.id);
      const name = textOf(exercise.name);
      const swappedOut = yesNo(exercise.swappedOut, false);
      if (!name && !id) problems.push({ where: exercise.where, why: missingText(['Exercise']) });
      if (swappedOut === null) problems.push({ where: exercise.where, why: 'Swapped out has to be yes or no.' });
      if (exercise.sets.length === 0 && !own) problems.push({ where: exercise.where, why: missingText(['Sets', 'Reps', 'Weight']) });
      const sets: ReadExercise['sets'] = [];
      for (const row of exercise.sets) {
        const read = setsOf(row, own);
        if ('sets' in read) sets.push(...read.sets);
        else problems.push({ where: row.where, why: 'missing' in read ? missingText(read.missing) : read.why });
      }
      // The same exercise on two rows apart, like a superset, is one exercise.
      const already = exercises.find((item) => item.id === id && item.name.toLowerCase() === name.toLowerCase() && item.swappedOut === !!swappedOut);
      if (already) already.sets.push(...sets);
      else exercises.push({ id, name, swappedOut: !!swappedOut, sets });
    }
    if (problems.length > before || !('finishedAt' in times)) {
      heldBack += 1;
      continue;
    }
    good.push({
      name: textOf(workout.name).slice(0, 80),
      ...(times.startedAt === undefined ? {} : { startedAt: times.startedAt }),
      finishedAt: times.finishedAt,
      stopped: !!stopped,
      exercises,
    });
  }
  return { workouts: good, problems, heldBack };
}

// ---- names, and what is new -----------------------------------------------------------------------------------------

export type LibraryExercise = { id: string; name: string; group: string };

/** What an exercise is called in the file, to ask about each name once. */
export const askKey = (exercise: { id: string; name: string }) => (exercise.name || exercise.id).trim().replace(/\s+/g, ' ').toLowerCase();

export type Unknown = { key: string; name: string; sets: number };

export type Plan = {
  /** The workouts Import adds. */
  add: FinishedWorkout[];
  sets: number;
  /** Workouts already in the app, or twice in the file. */
  already: number;
  /** Times in the added workouts: exercises logged by time (GYM-471). `sets` leaves them out. */
  times: number;
  /** Workouts left with nothing in them, because none of their exercises were found. */
  empty: number;
  /** Names no exercise was found for, whether picked by now or not. */
  unknown: Unknown[];
  units: Units[];
};

/**
 * One workout is another when they finished within a minute of each other and hold the same exercises: a file typed by
 * hand has no seconds.
 */
function same(a: FinishedWorkout, b: FinishedWorkout): boolean {
  if (a.finishedAt === b.finishedAt) return true;
  if (Math.abs(a.finishedAt - b.finishedAt) >= 60_000) return false;
  const ids = (workout: FinishedWorkout) => [...new Set(workout.exercises.map((exercise) => exercise.id))].sort().join('|');
  return ids(a) === ids(b);
}

/**
 * What an import would add: workouts the app doesn't have yet, with the library's exercises. `picked` holds the
 * exercise a person chose for a name that wasn't found; an exercise without one is left out, never guessed.
 */
export function planImport(
  read: readonly ReadWorkout[],
  finished: readonly FinishedWorkout[],
  find: (id: string, name: string) => LibraryExercise | undefined,
  picked: Readonly<Record<string, LibraryExercise>> = {}
): Plan {
  const unknown = new Map<string, Unknown>();
  const units = new Set<Units>();
  const add: FinishedWorkout[] = [];
  // Looked up by minute, so a year of workouts against a year of workouts stays quick.
  const byMinute = new Map<number, FinishedWorkout[]>();
  const minuteOf = (at: number) => Math.floor(at / 60_000);
  const keep = (workout: FinishedWorkout) => {
    const minute = minuteOf(workout.finishedAt);
    byMinute.set(minute, [...(byMinute.get(minute) ?? []), workout]);
  };
  finished.forEach(keep);
  let already = 0;
  let empty = 0;
  let sets = 0;
  let times = 0;
  for (const workout of read) {
    const exercises: FinishedWorkout['exercises'] = [];
    const groups: string[] = [];
    // A workout has one unit. When a file mixes them, the first one is kept and the others are converted to it.
    const all = workout.exercises.flatMap((exercise) => exercise.sets);
    const unit = (all.find((set) => set.minutes === undefined) ?? all[0])?.unit ?? 'lb';
    for (const exercise of workout.exercises) {
      const key = askKey(exercise);
      const found = find(exercise.id, exercise.name);
      if (!found) {
        const asked = unknown.get(key) ?? { key, name: exercise.name || exercise.id, sets: 0 };
        asked.sets += exercise.sets.length;
        unknown.set(key, asked);
      }
      const known = found ?? picked[key];
      if (!known) continue;
      const rows = exercise.sets.map(({ unit: own, ...set }) => ({ ...set, weight: inUnit(set.weight, own, unit) }));
      exercise.sets.forEach((set) => set.minutes === undefined && units.add(set.unit));
      const before = exercises.find((item) => item.id === known.id && !!item.swappedOut === exercise.swappedOut);
      if (before) before.sets = [...before.sets, ...rows];
      else exercises.push({ id: known.id, name: known.name, sets: rows, ...(exercise.swappedOut ? { swappedOut: true } : {}) });
      if (!groups.includes(known.group)) groups.push(known.group);
    }
    const next: FinishedWorkout = {
      name: workout.name,
      groups,
      finishedAt: workout.finishedAt,
      ...(workout.startedAt === undefined ? {} : { startedAt: workout.startedAt }),
      exercises,
      ...(workout.stopped ? { stopped: true } : {}),
      units: unit,
    };
    const minute = minuteOf(next.finishedAt);
    if ([minute - 1, minute, minute + 1].some((at) => byMinute.get(at)?.some((item) => same(item, next)))) {
      already += 1;
      continue;
    }
    if (exercises.length === 0) {
      empty += 1;
      continue;
    }
    keep(next);
    add.push(next);
    const rows = exercises.flatMap((exercise) => exercise.sets);
    const timed = rows.filter((row) => row.minutes !== undefined).length;
    sets += rows.length - timed;
    times += timed;
  }
  return { add, sets, times, already, empty, unknown: [...unknown.values()], units: [...units] };
}

const kgToLb = 2.20462;

function inUnit(weight: number, from: Units, to: Units): number {
  if (from === to) return weight;
  return Math.round((from === 'kg' ? weight * kgToLb : weight / kgToLb) * 10) / 10;
}

/** The history with the new workouts in it, newest first. Nothing that was there is changed or left out. */
export function withImported(finished: readonly FinishedWorkout[], add: readonly FinishedWorkout[]): FinishedWorkout[] {
  return [...finished, ...add].sort((a, b) => b.finishedAt - a.finishedAt);
}
