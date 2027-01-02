/**
 * Changing the times of a finished workout (GYM-484, GYM-485, GYM-487). Plain functions with no app imports, so the node
 * unit test (edit-times.test.ts) can run them. A time stays as typed text until Save, and one left alone keeps its exact
 * seconds. Changing one time changes no other.
 */

type Row = { done: boolean; minutes?: number; betweenMs?: number };
type Exercise = { id: string; name: string; sets: Row[]; tookMs?: number };
type Finished = { finishedAt: number; startedAt?: number; timeEdited?: boolean; exercises: Exercise[] };

/** Two boxes: hours and minutes for the whole workout, minutes and seconds for the rest. */
export type Pair = { big: string; small: string };
export type TimesDraft = {
  total: Pair;
  /** `at` and `set` are places in the workout as it is saved. Only what can have a time is here. */
  exercises: { at: number; took: Pair; sets: { set: number; between: Pair }[] }[];
};
/** Which time cannot be read: the total, an exercise, or one of its sets. */
export type TimesProblem = { at?: number; set?: number; text: string };

const empty: Pair = { big: '', small: '' };
const day = 24 * 60;

function pairOf(small: number | undefined): Pair {
  return small === undefined ? empty : { big: String(Math.floor(small / 60)), small: String(small % 60).padStart(2, '0') };
}
const seconds = (ms: number | undefined) => pairOf(ms === undefined ? undefined : Math.round(ms / 1000));

/** The times in boxes. `minutes` is the workout's time as the app shows it, or undefined when it was never timed. */
export function timesDraft(workout: Finished, minutes: number | undefined): TimesDraft {
  const exercises = workout.exercises.flatMap((exercise, at) => {
    const done = exercise.sets.flatMap((row, set) => (row.done ? [{ row, set }] : []));
    if (done.length === 0 && exercise.tookMs === undefined) return [];
    // The first set has no set before it, and an exercise logged by time has no sets.
    const sets = done.filter(({ row }, index) => row.minutes === undefined && (index > 0 || row.betweenMs !== undefined));
    return [{ at, took: seconds(exercise.tookMs), sets: sets.map(({ row, set }) => ({ set, between: seconds(row.betweenMs) })) }];
  });
  return { total: pairOf(minutes), exercises };
}

/** What was typed, in the small unit. Null when both boxes are empty. */
function read(pair: Pair, unit: 'Minutes' | 'Seconds', most: number): { value: number } | { error: string } | null {
  const [big, small] = [pair.big.trim(), pair.small.trim()];
  if (!big && !small) return null;
  if (!/^\d{0,4}$/.test(big) || !/^\d{0,4}$/.test(small)) return { error: 'Type whole numbers only.' };
  if (Number(small) > 59) return { error: `${unit} go up to 59.` };
  const value = Number(big) * 60 + Number(small);
  if (value > most) return { error: 'The most is 24 hours.' };
  return { value };
}

const sameText = (a: Pair, b: Pair) => a.big === b.big && a.small === b.small;

/** The workout with the typed times, the same one when nothing changed, or the first time that cannot be read. */
export function withTimes<W extends Finished>(workout: W, first: TimesDraft, draft: TimesDraft): { workout: W } | { problem: TimesProblem } {
  let next = workout;
  if (!sameText(first.total, draft.total)) {
    const typed = read(draft.total, 'Minutes', day);
    if (!typed || ('value' in typed && typed.value === 0)) return { problem: { text: 'Type how long the workout was.' } };
    if ('error' in typed) return { problem: { text: typed.error } };
    // The finish stays, so the workout stays on its day.
    next = { ...next, startedAt: workout.finishedAt - typed.value * 60_000, timeEdited: true };
  }
  const exercises = [...workout.exercises];
  let changed = false;
  for (const [index, item] of draft.exercises.entries()) {
    const { at } = item;
    const was = first.exercises[index];
    /** Undefined takes the time away. */
    const time = (pair: Pair): number | undefined | { error: string } => {
      const typed = read(pair, 'Seconds', day * 60);
      if (!typed) return undefined;
      if ('error' in typed) return typed;
      return typed.value > 0 ? typed.value * 1000 : { error: 'Type a time, or empty both boxes for none.' };
    };
    if (!sameText(was.took, item.took)) {
      const took = time(item.took);
      if (typeof took === 'object') return { problem: { at, text: took.error } };
      const { tookMs: _was, ...rest } = exercises[at];
      exercises[at] = took === undefined ? rest : { ...rest, tookMs: took };
      changed = true;
    }
    for (const [place, { set, between }] of item.sets.entries()) {
      if (sameText(was.sets[place].between, between)) continue;
      const value = time(between);
      if (typeof value === 'object') return { problem: { at, set, text: value.error } };
      exercises[at] = {
        ...exercises[at],
        sets: exercises[at].sets.map((row, i) => {
          if (i !== set) return row;
          const { betweenMs: _was, ...rest } = row;
          return value === undefined ? rest : { ...rest, betweenMs: value };
        }),
      };
      changed = true;
    }
  }
  return { workout: changed ? { ...next, exercises } : next };
}
