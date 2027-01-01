/**
 * Fixing the sets of a finished workout, and adding one for a day that was missed (GYM-912, issue 912). Plain functions
 * with no app imports, so the node unit test (past-workout.test.ts) can run them. The numbers stay as typed text until
 * Save, so a number that cannot be read is asked about and never swapped for the old one without a word.
 */

type Row = { weight: number; reps: number; done: boolean; half?: boolean; minutes?: number };
type Exercise<T extends Row> = { id: string; name: string; sets: T[]; swappedOut?: boolean };
type Finished<T extends Row> = { groups: string[]; exercises: Exercise<T>[] };

/** One set in its boxes. `was` is the set as it was saved: its numbers stay exact while its text is left alone. */
export type DraftSet = { weight: string; reps: string; minutes?: string; half?: boolean; was?: Row };
/** One exercise: its checked sets in boxes, and the sets never checked off (`left`), which are kept as they are. */
export type DraftExercise = { id: string; name: string; sets: DraftSet[]; left: Row[]; from?: Exercise<Row> };

const shown = (value: number) => String(Math.round(value * 10) / 10);

function draftSet(row: Row): DraftSet {
  return { weight: shown(row.weight), reps: shown(row.reps), ...(row.minutes === undefined ? {} : { minutes: shown(row.minutes) }), ...(row.half ? { half: true } : {}), was: row };
}

/** A finished workout in boxes. */
export function draftOf(workout: Finished<Row>): DraftExercise[] {
  return workout.exercises.map((exercise) => ({
    id: exercise.id,
    name: exercise.name,
    sets: exercise.sets.filter((row) => row.done).map(draftSet),
    left: exercise.sets.filter((row) => !row.done),
    from: exercise,
  }));
}

/**
 * An exercise put in by hand, with the sets it starts with. `known` is false when it was never done before and needs a
 * weight: its weight boxes are then empty, so it is not saved as bodyweight by mistake.
 */
export function newDraft(id: string, name: string, rows: Row[], known: boolean): DraftExercise {
  const sets = rows.map((row) => {
    const { was: _was, ...set } = draftSet(row);
    return known || row.minutes !== undefined ? set : { ...set, weight: '' };
  });
  return { id, name, sets, left: [] };
}

/** One more set, like the last one. One never checked off comes first, with its own numbers. A half set stays last. */
export function withSet(exercise: DraftExercise): DraftExercise {
  const at = exercise.left.findIndex((row) => !row.half && row.minutes === undefined);
  const full = exercise.sets.filter((set) => !set.half);
  const like = full[full.length - 1] ?? exercise.sets[exercise.sets.length - 1];
  const added = at >= 0 ? draftSet(exercise.left[at]) : like ? { weight: like.weight, reps: like.reps } : { weight: '', reps: '10' };
  return { ...exercise, sets: [...full, added, ...exercise.sets.filter((set) => set.half)], left: exercise.left.filter((_, index) => index !== at) };
}

type Parse = (typed: string) => { value: number } | { error: string } | null;
export type Box = 'weight' | 'reps' | 'minutes';
export type Problem = { exercise: number; set: number; box: Box; text: string };
const empty: Record<Box, string> = { weight: 'Type a weight, or 0 for bodyweight.', reps: 'Type how many reps.', minutes: 'Type how many minutes.' };

/** The exercises with the boxes read, or the first box that cannot be. An exercise with no sets left is taken out. */
export function readDraft(draft: DraftExercise[], parse: Record<Box, Parse>): { exercises: Exercise<Row>[] } | { problem: Problem } {
  const exercises: Exercise<Row>[] = [];
  for (const [at, exercise] of draft.entries()) {
    const sets: Row[] = [];
    for (const [index, set] of exercise.sets.entries()) {
      const read = (box: Box): number | Problem => {
        const typed = set[box] ?? '';
        const was = set.was?.[box];
        if (was !== undefined && typed === shown(was)) return was;
        const parsed = parse[box](typed);
        if (parsed && 'value' in parsed) return parsed.value;
        return { exercise: at, set: index, box, text: parsed ? parsed.error : empty[box] };
      };
      const row: Row = { ...set.was, weight: 0, reps: 0, done: true, ...(set.half ? { half: true } : {}) };
      for (const box of set.minutes === undefined ? (['weight', 'reps'] as const) : (['minutes'] as const)) {
        const value = read(box);
        if (typeof value !== 'number') return { problem: value };
        row[box] = value;
      }
      sets.push(row);
    }
    const { from } = exercise;
    const before = from?.sets.filter((row) => row.done) ?? [];
    const same = from && before.length === sets.length && sets.every((row, index) => row.weight === before[index].weight && row.reps === before[index].reps && row.minutes === before[index].minutes && !!row.half === !!before[index].half);
    if (same) exercises.push(from);
    else if (sets.length > 0) {
      const all = [...sets, ...exercise.left];
      exercises.push({ ...(from ?? { id: exercise.id, name: exercise.name }), sets: [...all.filter((row) => !row.half), ...all.filter((row) => row.half)] });
    }
  }
  return { exercises };
}

/** Whether a set was done in any of them. A workout with none is not saved. */
export function anySet(exercises: Exercise<Row>[]): boolean {
  return exercises.some((exercise) => exercise.sets.some((row) => row.done));
}

/** The finished workout with these exercises, and its muscle groups following. The same workout back when nothing changed. */
export function fixedWorkout<W extends Finished<Row>>(workout: W, exercises: W['exercises'], groupOf: (id: string) => string | undefined): W {
  if (exercises.length === workout.exercises.length && exercises.every((exercise, index) => exercise === workout.exercises[index])) return workout;
  const now = groupsOf(exercises, groupOf);
  const was = new Set(groupsOf(workout.exercises, groupOf));
  const kept = workout.groups.filter((group) => now.includes(group) || !was.has(group));
  return { ...workout, exercises, groups: [...kept, ...now.filter((group) => !kept.includes(group))] };
}

export function groupsOf(exercises: { id: string }[], groupOf: (id: string) => string | undefined): string[] {
  return [...new Set(exercises.map((exercise) => groupOf(exercise.id)).filter((group): group is string => Boolean(group)))];
}

/** Noon on `day` ("YYYY-MM-DD"), a moment later when another workout has it: the time is what tells two workouts apart. */
export function noonOn(day: string, taken: number[]): number {
  const [year, month, date] = day.split('-').map(Number);
  let at = new Date(year, month - 1, date, 12).getTime();
  while (taken.includes(at)) at += 1;
  return at;
}
