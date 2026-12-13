/**
 * Past workouts (GYM-912): the list of every finished workout, editing one, and logging a missed day, including
 * typing it as text ("Bench 60x8, 60x8, 62.5x6"). Pure functions, no React, relative imports only, so the node unit
 * test (logic.test.ts, run by scripts/check-past-workouts.py) can load it.
 *
 * How it fits the rest of the app: Stats, the week strip, the history calendar and Your stats all read one list of
 * workouts (allWorkouts in src/stats/data.ts). The person's corrections live in a small log on the device (store.ts):
 * workouts logged for a missed day, edited workouts by their key, and removed keys. applyPastLog() puts that log on
 * top of the list, so every total, chart and best set is worked out again from the corrected workouts after an
 * edit. In a server build the same changes are also written through the sync engine (src/sync/domain-past.ts).
 */

import { addDays, daysFrom, isDayKey, rangeText, shortDay, weekStart, weekTitle } from '../home/calendar';

export type Unit = 'lb' | 'kg';

/** One set of a past workout. Every set of a past workout counts as done. */
export type PastSet = { weight: number; reps: number; half?: boolean };
export type PastExercise = { id: string; name: string; sets: PastSet[] };

/** A past workout as the person edits it. Weights are in `unit`, exactly as typed. */
export type PastWorkout = {
  /** The workout's key in the list ("history-3", "today-<time>"), or "logged-<id>" for one logged for a missed day. */
  key: string;
  /** The person's own day, YYYY-MM-DD. */
  day: string;
  /** Typed name; empty means it is listed by its muscle groups and date. */
  name: string;
  groups: string[];
  unit: Unit;
  exercises: PastExercise[];
  /** Minutes training when known (kept from the workout it came from). */
  minutes?: number;
};

/** The person's corrections, kept on the device. */
export type PastLog = {
  /** Workouts logged for a missed day, oldest logged first. */
  added: PastWorkout[];
  /** Edited workouts of the list, by key. */
  edited: Record<string, PastWorkout>;
  /** Keys of removed workouts (logged or not). */
  removed: string[];
};

export const emptyLog: PastLog = { added: [], edited: {}, removed: [] };

/** The shape of a workout in the shared list (StatsWorkout in src/stats/data.ts has these fields and more). */
export type ListSet = { weight: number; reps: number; done: boolean; half?: boolean };
export type ListWorkout = {
  key: string;
  name: string;
  groups: string[];
  daysAgo: number;
  minutes: number;
  exercises: { id: string; name: string; sets: ListSet[] }[];
  today?: unknown;
};

/** The most sets one exercise can have: 20, the same as the Workout screen (GYM-915; set_logs.set_number is 1 to 20). */
export const maxSets = 20;
/** Heaviest weight the server takes (set_logs check): 9999 lb or 4500 kg. */
export const maxWeight: Record<Unit, number> = { lb: 9999, kg: 4500 };

const KG_TO_LB = 2.20462;
const round1 = (value: number) => Math.round(value * 10) / 10;

export function convertWeight(weight: number, from: Unit, to: Unit): number {
  if (from === to) return weight;
  return round1(from === 'kg' ? weight * KG_TO_LB : weight / KG_TO_LB);
}

function joinGroups(groups: string[]): string {
  if (groups.length <= 1) return groups[0] ?? 'Workout';
  return `${groups.slice(0, -1).join(', ')} and ${groups[groups.length - 1]}`;
}

/** The name a past workout is listed by: its typed name, or "Chest and Back, Dec 7". */
export function pastTitle(workout: Pick<PastWorkout, 'name' | 'groups' | 'day'>): string {
  return workout.name.trim() || `${joinGroups(workout.groups)}, ${shortDay(workout.day)}`;
}

/** How many sets: a half set counts as half. */
export function setCount(sets: PastSet[]): number {
  return sets.reduce((sum, set) => sum + (set.half ? 0.5 : 1), 0);
}

/** Weight moved by a past workout: weight times reps of every set, added up. */
export function pastMoved(workout: Pick<PastWorkout, 'exercises'>): number {
  return round1(workout.exercises.reduce((sum, exercise) => sum + exercise.sets.reduce((s, set) => s + set.weight * set.reps, 0), 0));
}

/** The muscle groups of the exercises, in order, each once. Exercises with no known group are skipped. */
export function groupsOf(exercises: PastExercise[], groupFor: (id: string) => string | undefined): string[] {
  const groups: string[] = [];
  for (const exercise of exercises) {
    const group = groupFor(exercise.id);
    if (group && !groups.includes(group)) groups.push(group);
  }
  return groups;
}

// ---- the list and the log -------------------------------------------------------------------------------------

/**
 * A list workout as a past workout the person can edit, in the person's unit, on its day. `name` is the typed name
 * (the list only has the name it shows, which may be made from the groups and date).
 */
export function toPast(workout: ListWorkout, day: string, unit: Unit, name = ''): PastWorkout {
  return {
    key: workout.key,
    day,
    name,
    groups: [...workout.groups],
    unit,
    minutes: workout.minutes,
    exercises: workout.exercises
      .map((exercise) => ({
        id: exercise.id,
        name: exercise.name,
        sets: exercise.sets.filter((set) => set.done).map((set) => ({ weight: set.weight, reps: set.reps, ...(set.half ? { half: true } : {}) })),
      }))
      .filter((exercise) => exercise.sets.length > 0),
  };
}

/** A past workout as a list workout: weights in `units`, days ago counted from `today`. */
export function toListWorkout(workout: PastWorkout, units: Unit, today: string): ListWorkout {
  const sets = workout.exercises.reduce((sum, exercise) => sum + setCount(exercise.sets), 0);
  return {
    key: workout.key,
    name: pastTitle(workout),
    groups: [...workout.groups],
    daysAgo: Math.max(0, daysFrom(workout.day, today)),
    minutes: workout.minutes && workout.minutes > 0 ? workout.minutes : Math.round(sets * 2.5),
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      sets: exercise.sets.map((set) => ({ weight: convertWeight(set.weight, workout.unit, units), reps: set.reps, done: true, ...(set.half ? { half: true } : {}) })),
    })),
  };
}

/**
 * The list with the person's corrections on top, newest first: removed workouts left out, edited ones replaced
 * (keeping their key), and logged ones added on their own day. A logged workout that the server's history later
 * reads back (same day, same exercises) is listed once, as the logged one.
 */
export function applyPastLog<W extends ListWorkout>(all: W[], log: PastLog, units: Unit, today: string): W[] {
  const removed = new Set(log.removed);
  const logged = log.added.filter((workout) => !removed.has(workout.key)).map((workout) => log.edited[workout.key] ?? workout);
  const loggedOn = new Map<number, Set<string>[]>();
  for (const workout of logged) {
    const ago = Math.max(0, daysFrom(workout.day, today));
    const list = loggedOn.get(ago) ?? [];
    list.push(new Set(workout.exercises.map((exercise) => exercise.id)));
    loggedOn.set(ago, list);
  }
  const readBack = (item: W) =>
    !item.today &&
    item.exercises.length > 0 &&
    (loggedOn.get(item.daysAgo) ?? []).some((ids) => item.exercises.every((exercise) => ids.has(exercise.id)));

  const out: W[] = [];
  for (const item of all) {
    if (removed.has(item.key)) continue;
    const edit = log.edited[item.key];
    if (edit) {
      out.push(toListWorkout(edit, units, today) as W);
      continue;
    }
    if (readBack(item)) continue;
    out.push(item);
  }
  for (const workout of logged) out.push(toListWorkout(workout, units, today) as W);
  // Newest first; a stable sort keeps the list's own order inside a day.
  return out.map((item, index) => ({ item, index })).sort((a, b) => a.item.daysAgo - b.item.daysAgo || a.index - b.index).map(({ item }) => item);
}

/** The log after saving a workout: a logged one is replaced in place, any other is kept as an edit. Un-removes it. */
export function saveToLog(log: PastLog, workout: PastWorkout): PastLog {
  const removed = log.removed.filter((key) => key !== workout.key);
  if (log.added.some((item) => item.key === workout.key)) {
    return { ...log, removed, added: log.added.map((item) => (item.key === workout.key ? workout : item)) };
  }
  if (workout.key.startsWith('logged-')) return { ...log, removed, added: [...log.added, workout] };
  return { ...log, removed, edited: { ...log.edited, [workout.key]: workout } };
}

export function removeFromLog(log: PastLog, key: string): PastLog {
  return log.removed.includes(key) ? log : { ...log, removed: [...log.removed, key] };
}

/** Undo for a remove: the workout comes back exactly as it was. */
export function undoRemove(log: PastLog, key: string): PastLog {
  return { ...log, removed: log.removed.filter((item) => item !== key) };
}

// ---- grouping by week -----------------------------------------------------------------------------------------

export type WeekGroup<T> = { start: string; title: string; range: string; items: T[] };

/** Workouts grouped by week, Monday to Sunday (GYM-272), newest week first and newest day first inside a week. */
export function byWeek<T extends { day: string }>(items: T[], today: string): WeekGroup<T>[] {
  const weeks = new Map<string, T[]>();
  const sorted = items.map((item, index) => ({ item, index })).sort((a, b) => b.item.day.localeCompare(a.item.day) || a.index - b.index);
  for (const { item } of sorted) {
    const start = weekStart(item.day);
    const list = weeks.get(start) ?? [];
    list.push(item);
    weeks.set(start, list);
  }
  const thisWeek = weekStart(today);
  return [...weeks.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([start, list]) => {
      const offset = Math.round(daysFrom(thisWeek, start) / 7);
      return { start, title: weekTitle(today, offset), range: rangeText(start, addDays(start, 6)), items: list };
    });
}

// ---- the day of a logged workout ------------------------------------------------------------------------------

/** Why a day cannot be used, or null when it can: a real date, not after today. */
export function dayProblem(day: string, today: string): string | null {
  if (!isDayKey(day)) return 'Type the date as year-month-day, like 2026-12-09.';
  if (daysFrom(day, today) < 0) return 'That day has not happened yet. Pick today or an earlier day.';
  return null;
}

// ---- best sets (records) --------------------------------------------------------------------------------------

export type Best = { weight: number; reps: number; oneRepMax: number; moved: number; sessions: number };

/**
 * The person's best for one exercise over the list: the heaviest set (more reps breaks a tie), the best estimated
 * one-rep max (weight times 1 + reps / 30), total weight moved and how many workouts had it. Null when never done.
 */
export function bestFor(workouts: ListWorkout[], id: string): Best | null {
  let best: Best | null = null;
  for (const workout of workouts) {
    const exercise = workout.exercises.find((item) => item.id === id);
    if (!exercise) continue;
    const done = exercise.sets.filter((set) => set.done);
    if (done.length === 0) continue;
    best ??= { weight: 0, reps: 0, oneRepMax: 0, moved: 0, sessions: 0 };
    best.sessions += 1;
    for (const set of done) {
      if (set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps)) {
        best.weight = set.weight;
        best.reps = set.reps;
      }
      best.oneRepMax = Math.max(best.oneRepMax, round1(set.weight * (1 + set.reps / 30)));
      best.moved = round1(best.moved + set.weight * set.reps);
    }
  }
  return best;
}

/** Weight moved by every workout in the list. */
export function listMoved(workouts: ListWorkout[]): number {
  return round1(workouts.reduce((sum, workout) => sum + workout.exercises.reduce((s, e) => s + e.sets.filter((x) => x.done).reduce((t, x) => t + x.weight * x.reps, 0), 0), 0));
}

// ---- editing a draft ------------------------------------------------------------------------------------------

export function changeSet(workout: PastWorkout, exercise: number, set: number, change: Partial<PastSet>): PastWorkout {
  return {
    ...workout,
    exercises: workout.exercises.map((item, i) => (i !== exercise ? item : { ...item, sets: item.sets.map((s, j) => (j === set ? { ...s, ...change } : s)) })),
  };
}

/** Adds a set like the last one (or 10 reps at no weight). At most 20 sets (maxSets). */
export function addSet(workout: PastWorkout, exercise: number): PastWorkout {
  return {
    ...workout,
    exercises: workout.exercises.map((item, i) => {
      if (i !== exercise || item.sets.length >= maxSets) return item;
      const last = item.sets[item.sets.length - 1];
      return { ...item, sets: [...item.sets.map((s) => ({ weight: s.weight, reps: s.reps })), { weight: last?.weight ?? 0, reps: last?.reps ?? 10 }] };
    }),
  };
}

export function removeSet(workout: PastWorkout, exercise: number, set: number): PastWorkout {
  return { ...workout, exercises: workout.exercises.map((item, i) => (i !== exercise ? item : { ...item, sets: item.sets.filter((_, j) => j !== set) })) };
}

export function removeExercise(workout: PastWorkout, exercise: number): PastWorkout {
  return { ...workout, exercises: workout.exercises.filter((_, i) => i !== exercise) };
}

/** Adds an exercise with one set (10 reps at no weight), or more sets onto it when it is already there. */
export function addExercise(workout: PastWorkout, id: string, name: string, sets: PastSet[] = [{ weight: 0, reps: 10 }]): PastWorkout {
  const at = workout.exercises.findIndex((item) => item.id === id);
  if (at < 0) return { ...workout, exercises: [...workout.exercises, { id, name, sets: sets.slice(0, maxSets) }] };
  return {
    ...workout,
    exercises: workout.exercises.map((item, i) => (i === at ? { ...item, sets: [...item.sets, ...sets].slice(0, maxSets) } : item)),
  };
}

/**
 * Reads a typed number. A decimal comma is taken as a point ("62,5" is 62.5). Empty or not a number gives NaN.
 */
export function readNumber(text: string): number {
  const clean = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(clean)) return NaN;
  return Number(clean);
}

/** What is wrong with a draft before saving, or null. Weight 0 to the server's limit, reps 1 to 999, 1 to 20 sets. */
export function draftProblem(workout: PastWorkout, today: string): string | null {
  const day = dayProblem(workout.day, today);
  if (day) return day;
  if (workout.exercises.length === 0) return 'Add at least one exercise, or remove the whole workout.';
  for (const exercise of workout.exercises) {
    if (exercise.sets.length === 0) return `${exercise.name} has no sets. Add a set or take the exercise off.`;
    if (exercise.sets.length > maxSets) return `${exercise.name} has more than ${maxSets} sets.`;
    for (const set of exercise.sets) {
      if (!Number.isFinite(set.weight) || set.weight < 0 || set.weight > maxWeight[workout.unit]) return `Check the weights of ${exercise.name}.`;
      if (!Number.isFinite(set.reps) || set.reps < 1 || set.reps > 999) return `Check the reps of ${exercise.name}: 1 to 999.`;
    }
  }
  return null;
}

/** Rounds every number to one decimal, as the server keeps it. */
export function cleanDraft(workout: PastWorkout): PastWorkout {
  return { ...workout, name: workout.name.trim(), exercises: workout.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s, weight: round1(s.weight), reps: round1(s.reps) })) })) };
}

// ---- typing a workout as text ---------------------------------------------------------------------------------

export type Match = { id: string; name: string };

/** One typed line, read: the exercise name, the sets, the exercises it could be (best first) and any problem. */
export type ParsedLine = {
  /** Line number from 1. */
  line: number;
  text: string;
  name: string;
  sets: PastSet[];
  matches: Match[];
  problem?: string;
};

/**
 * One set: a weight (or "bw" for bodyweight) with an optional unit, an x, the reps, and optionally another x and how
 * many sets ("60x8x3" is three sets of 8 at 60). A comma inside the weight is a decimal comma ("62,5x6"); a comma
 * after the reps starts the next set. Reps may have one decimal with a point.
 */
const SET = /(bw|bodyweight|\d+(?:[.,]\d+)?)\s*(kgs?|lbs?)?\s*[x×*]\s*(\d+(?:\.\d)?)(?!\d)(?:\s*[x×*]\s*(\d+)(?!\d))?/gi;

/**
 * Reads typed text, one exercise a line ("Bench 60x8, 60x8, 62.5x6"). Lines can also be split with ";". Weights
 * with no unit are in `unit`; "kg" or "lb" after a weight converts it. `find` returns the library exercises a name
 * could be, best first (the screen puts the person's own recent exercises first).
 */
export function parseWorkoutText(text: string, unit: Unit, find: (name: string) => Match[]): ParsedLine[] {
  const lines = text.split(/\r?\n|;/);
  const out: ParsedLine[] = [];
  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line) return;
    const parsed: ParsedLine = { line: index + 1, text: line, name: '', sets: [], matches: [] };
    SET.lastIndex = 0;
    const first = SET.exec(line);
    parsed.name = (first ? line.slice(0, first.index) : line).replace(/[:\-–,]+\s*$/, '').trim();
    let match = first;
    let tooMany = false;
    let tooHeavy = false;
    while (match) {
      const weightText = match[1].toLowerCase();
      const bodyweight = weightText === 'bw' || weightText === 'bodyweight';
      const typedUnit: Unit | null = match[2] ? (match[2].toLowerCase().startsWith('kg') ? 'kg' : 'lb') : null;
      const weight = bodyweight ? 0 : convertWeight(readNumber(weightText), typedUnit ?? unit, unit);
      const reps = readNumber(match[3]);
      const times = match[4] ? Number(match[4]) : 1;
      if (weight > maxWeight[unit]) tooHeavy = true;
      for (let i = 0; i < times; i++) {
        if (parsed.sets.length >= maxSets) {
          tooMany = true;
          break;
        }
        parsed.sets.push({ weight: round1(weight), reps: round1(reps) });
      }
      match = SET.exec(line);
    }
    if (!parsed.name) parsed.problem = 'Type the exercise name before the sets, like "Bench 60x8".';
    else if (parsed.sets.length === 0) parsed.problem = 'No sets found. Write each set as weight x reps, like 60x8.';
    else if (parsed.sets.some((set) => set.reps < 1 || set.reps > 999)) parsed.problem = 'Reps must be 1 to 999.';
    else if (tooHeavy) parsed.problem = `That weight is more than ${maxWeight[unit]} ${unit}.`;
    if (!parsed.problem) {
      parsed.matches = find(parsed.name);
      if (parsed.matches.length === 0) parsed.problem = `No exercise called "${parsed.name}". Try its full name, like Barbell Bench Press.`;
      else if (tooMany) parsed.problem = `Only the first ${maxSets} sets are kept.`;
    }
    out.push(parsed);
  });
  return out;
}

/** True when a read line can be added (a too-many-sets note still keeps the first twenty). */
export function lineUsable(line: ParsedLine): boolean {
  return line.matches.length > 0 && line.sets.length > 0 && (!line.problem || line.problem.startsWith('Only the first'));
}

/**
 * The exercises of the usable lines, each as the exercise picked for it (`picked[line]`, else the best match).
 * The same exercise on two lines is one exercise with both lines' sets (at most 20).
 */
export function exercisesFromLines(lines: ParsedLine[], picked: Record<number, string> = {}): PastExercise[] {
  let draft: PastWorkout = { key: '', day: '', name: '', groups: [], unit: 'lb', exercises: [] };
  for (const line of lines) {
    if (!lineUsable(line)) continue;
    const match = line.matches.find((item) => item.id === picked[line.line]) ?? line.matches[0];
    draft = addExercise(draft, match.id, match.name, line.sets);
  }
  return draft.exercises;
}

/** "3 sets: 60 x 8, 60 x 8, 62.5 x 6" for the check before saving. */
export function setsPreview(sets: PastSet[], unit: Unit): string {
  const each = sets.map((set) => (set.weight > 0 ? `${round1(set.weight)} ${unit} x ${round1(set.reps)}` : `bodyweight x ${round1(set.reps)}`));
  return `${sets.length} ${sets.length === 1 ? 'set' : 'sets'}: ${each.join(', ')}`;
}
