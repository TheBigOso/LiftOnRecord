/**
 * What the phone remembers with the server switch off (GYM-257): the shapes as they are saved, the checks that
 * make saved data safe to use again, and the version number that lets a later change convert old data instead of
 * wiping it.
 *
 * Pure functions with no React Native imports, so the node unit test (remember.test.ts) can run them.
 *
 * Reading rule: repair what we know, keep what we do not. A saved value of the wrong kind is dropped on its own
 * (that field, that set or that workout), never the whole record, and fields this version does not know are kept
 * as they were, so data written by a newer screen is not lost by an older reader.
 */

import type { SavedWorkout, RemovedSaved } from '../../pick/saved/saved-store';
import type { FinishedWorkout, PlannedSet, TodayWorkout } from '../../state/today-workout';

/**
 * The version of everything below. Raise it by one whenever a saved shape changes in a way old data does not
 * fit, and add a step to MIGRATIONS that turns the version before into the new one.
 */
export const REMEMBER_VERSION = 1;

/** Local store table of the small records (one row each, by the keys of SLICES). */
export const STATE_TABLE = 'phone_state';
/** Local store table of finished and stopped workouts, one row per workout. */
export const FINISHED_TABLE = 'phone_finished';
/** Local store meta key holding the version the data was written with. */
export const VERSION_KEY = 'phone.version';

export type Units = 'lb' | 'kg';

/** The small records, each saved as one row. */
export const SLICES = ['session', 'today', 'workout_screen', 'settings', 'stats', 'saved_workouts'] as const;
export type SliceKey = (typeof SLICES)[number];

/** From the session (src/state/session.ts): what the person picked and starred. */
export type RememberedSession = {
  selectedGroups: string[];
  starredGroups: string[];
  starredExercises: string[];
  pickedExercises: string[];
  workoutInProgress: boolean;
  unfinishedEarlier: boolean;
  /** The local day (YYYY-MM-DD) the workout in progress was started or last resumed on. Empty when none. */
  workoutDay: string;
  /**
   * The local day (YYYY-MM-DD) today's picks were last made or used on. Empty when unknown. On a later day they are
   * cleared (picksExpired, Ryan 2026-12-12).
   */
  picksDay: string;
  showPplTags: boolean;
  plannedDays: Record<string, string[]>;
  coachOpened: boolean;
};

/** Today's workout (src/state/today-workout.ts) without its finished list, which has its own table. */
export type RememberedToday = Partial<Omit<TodayWorkout, 'finished'>>;

/** The Workout screen's own state (src/workout/store.ts). */
export type RememberedWorkoutScreen = { removed: Record<string, PlannedSet[]>; swappedOut: string[] };

/** Workout settings (src/workout-settings/store.ts): the saved goal and style, by key. */
export type RememberedSettings = { goal: string; style: string };

/** Stats (src/stats/store.ts): the notes, the Save as a workout marks and the closed finish-ups. */
export type RememberedStats = {
  saved: Record<string, { note: string; share: boolean }>;
  savedAs: Record<string, string>;
  closed: string[];
};

/** Saved workouts (src/pick/saved/saved-store.ts). */
export type RememberedSavedWorkouts = {
  saved: SavedWorkout[];
  coachWorkout: SavedWorkout | null;
  removed: RemovedSaved[];
  lastDone: Record<string, string>;
};

/** A finished workout with the unit its weights were typed in. */
export type RememberedFinished = FinishedWorkout & { unit?: Units };

export type Remembered = {
  session?: RememberedSession;
  today?: RememberedToday;
  workoutScreen?: RememberedWorkoutScreen;
  settings?: RememberedSettings;
  stats?: RememberedStats;
  savedWorkouts?: RememberedSavedWorkouts;
  /** Newest first. */
  finished: RememberedFinished[];
};

// ---- small readers ------------------------------------------------------------------------------------------------

type Loose = Record<string, unknown>;

export function isObject(value: unknown): value is Loose {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === 'string' && item !== ''))];
}

function finite(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** One set: a weight of 0 or more and reps of 0 or more, both real numbers. Anything else is not a set. */
export function readSet(raw: unknown): PlannedSet | null {
  if (!isObject(raw)) return null;
  const weight = finite(raw.weight);
  const reps = finite(raw.reps);
  if (weight === undefined || reps === undefined || weight < 0 || reps < 0) return null;
  const { half, ...rest } = raw;
  return { ...rest, weight, reps, done: raw.done === true, ...(half === true ? { half: true } : {}) };
}

function readSets(raw: unknown): PlannedSet[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(readSet).filter((set): set is PlannedSet => set !== null);
}

/** Sets by exercise id. An exercise whose sets are not a list is left out, so it starts from its starting sets. */
export function readSetsById(raw: unknown): Record<string, PlannedSet[]> {
  const out: Record<string, PlannedSet[]> = {};
  if (!isObject(raw)) return out;
  for (const [id, rows] of Object.entries(raw)) {
    if (id && Array.isArray(rows)) out[id] = readSets(rows);
  }
  return out;
}

function readStringLists(raw: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!isObject(raw)) return out;
  for (const [key, list] of Object.entries(raw)) {
    const items = strings(list);
    if (key && items.length > 0) out[key] = items;
  }
  return out;
}

function readTexts(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!isObject(raw)) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (key && typeof value === 'string') out[key] = value;
  }
  return out;
}

// ---- the records --------------------------------------------------------------------------------------------------

export function readSession(raw: unknown): RememberedSession | undefined {
  if (!isObject(raw)) return undefined;
  return {
    selectedGroups: strings(raw.selectedGroups),
    starredGroups: strings(raw.starredGroups),
    starredExercises: strings(raw.starredExercises),
    pickedExercises: strings(raw.pickedExercises),
    workoutInProgress: raw.workoutInProgress === true,
    unfinishedEarlier: raw.unfinishedEarlier === true,
    workoutDay: typeof raw.workoutDay === 'string' && DAY.test(raw.workoutDay) ? raw.workoutDay : '',
    picksDay: typeof raw.picksDay === 'string' && DAY.test(raw.picksDay) ? raw.picksDay : '',
    showPplTags: raw.showPplTags === true,
    plannedDays: Object.fromEntries(Object.entries(readStringLists(raw.plannedDays)).filter(([day]) => DAY.test(day))),
    coachOpened: raw.coachOpened === true,
  };
}

/**
 * Today's workout. Only the fields that read well are returned: a missing or broken field keeps the app's own
 * starting value (4 sets of 10, pounds, and so on).
 */
export function readToday(raw: unknown): RememberedToday | undefined {
  if (!isObject(raw)) return undefined;
  const out: RememberedToday = {};
  if (typeof raw.name === 'string') out.name = raw.name;
  if (isObject(raw.sets)) out.sets = readSetsById(raw.sets);
  if (typeof raw.currentExercise === 'string') out.currentExercise = raw.currentExercise;
  const startedAt = finite(raw.startedAt);
  if (startedAt !== undefined && startedAt >= 0) out.startedAt = startedAt;
  const standardSets = finite(raw.standardSets);
  if (standardSets !== undefined && standardSets > 0 && standardSets <= 99) out.standardSets = standardSets;
  const standardReps = finite(raw.standardReps);
  if (standardReps !== undefined && standardReps > 0 && standardReps <= 999) out.standardReps = standardReps;
  if (Array.isArray(raw.standardRepsPerSet)) {
    const perSet = raw.standardRepsPerSet.map(finite);
    if (perSet.length > 0 && perSet.every((reps): reps is number => reps !== undefined && reps > 0)) out.standardRepsPerSet = perSet;
  }
  if (typeof raw.useLastTime === 'boolean') out.useLastTime = raw.useLastTime;
  if (typeof raw.useStandard === 'boolean') out.useStandard = raw.useStandard;
  if (raw.units === 'lb' || raw.units === 'kg') out.units = raw.units;
  return out;
}

export function readWorkoutScreen(raw: unknown): RememberedWorkoutScreen | undefined {
  if (!isObject(raw)) return undefined;
  return { removed: readSetsById(raw.removed), swappedOut: strings(raw.swappedOut) };
}

export function readSettings(raw: unknown): RememberedSettings | undefined {
  if (!isObject(raw) || typeof raw.goal !== 'string' || typeof raw.style !== 'string') return undefined;
  return { goal: raw.goal, style: raw.style };
}

export function readStats(raw: unknown): RememberedStats | undefined {
  if (!isObject(raw)) return undefined;
  const saved: RememberedStats['saved'] = {};
  if (isObject(raw.saved)) {
    for (const [key, value] of Object.entries(raw.saved)) {
      if (key && isObject(value)) saved[key] = { note: typeof value.note === 'string' ? value.note : '', share: value.share === true };
    }
  }
  return { saved, savedAs: readTexts(raw.savedAs), closed: strings(raw.closed) };
}

function readSavedWorkout(raw: unknown): SavedWorkout | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || raw.id === '' || !Array.isArray(raw.exercises)) return null;
  const exercises = raw.exercises
    .filter((item): item is Loose => isObject(item) && typeof item.id === 'string' && item.id !== '')
    .map((item) => ({ ...item, id: item.id as string, sets: readSets(item.sets) }));
  return {
    ...raw,
    id: raw.id,
    name: typeof raw.name === 'string' ? raw.name : '',
    groups: strings(raw.groups),
    savedOn: typeof raw.savedOn === 'string' ? raw.savedOn : '',
    units: raw.units === 'kg' ? 'kg' : 'lb',
    exercises,
  };
}

export function readSavedWorkouts(raw: unknown): RememberedSavedWorkouts | undefined {
  if (!isObject(raw) || !Array.isArray(raw.saved)) return undefined;
  const removed: RemovedSaved[] = [];
  for (const item of Array.isArray(raw.removed) ? raw.removed : []) {
    if (!isObject(item)) continue;
    const workout = readSavedWorkout(item.workout);
    const removedAt = finite(item.removedAt);
    if (workout && removedAt !== undefined) removed.push({ ...item, workout, removedAt });
  }
  return {
    saved: raw.saved.map(readSavedWorkout).filter((workout): workout is SavedWorkout => workout !== null),
    coachWorkout: readSavedWorkout(raw.coachWorkout),
    removed,
    lastDone: readTexts(raw.lastDone),
  };
}

/** One finished workout. It needs the moment it was finished and a list of exercises; anything less is left out. */
export function readFinished(raw: unknown): FinishedWorkout | null {
  if (!isObject(raw) || !Array.isArray(raw.exercises)) return null;
  const finishedAt = finite(raw.finishedAt);
  if (finishedAt === undefined || finishedAt <= 0) return null;
  const startedAt = finite(raw.startedAt);
  const { startedAt: _startedAt, stopped: _stopped, ...rest } = raw;
  const exercises: FinishedWorkout['exercises'] = raw.exercises
    .filter((item): item is Loose => isObject(item) && typeof item.id === 'string' && item.id !== '')
    .map((item) => {
      const { swappedOut, ...kept } = item;
      const id = item.id as string;
      return { ...kept, id, name: typeof item.name === 'string' && item.name ? item.name : id, sets: readSets(item.sets), ...(swappedOut === true ? { swappedOut: true } : {}) };
    });
  return {
    ...rest,
    name: typeof raw.name === 'string' ? raw.name : '',
    groups: strings(raw.groups),
    finishedAt,
    ...(startedAt !== undefined && startedAt > 0 ? { startedAt } : {}),
    exercises,
    ...(raw.stopped === true ? { stopped: true } : {}),
  };
}

// ---- versions -----------------------------------------------------------------------------------------------------

/** Everything saved, as plain rows, before it is checked: the small records by key and the finished workout rows. */
export type Stored = { version: number; state: Record<string, unknown>; finished: unknown[] };

/** Turns data of version n into version n + 1. */
export type Migration = (data: Stored) => Stored;

/** The steps, by the version they start from. Empty: version 1 is the first. */
export const MIGRATIONS: Record<number, Migration> = {};

/**
 * Brings saved data up to `target`, one step at a time. Null when a step is missing or fails: the caller then
 * leaves the saved data alone (it is not wiped) and the app runs without reading it.
 */
export function migrate(data: Stored, steps: Record<number, Migration> = MIGRATIONS, target: number = REMEMBER_VERSION): Stored | null {
  let current = data;
  while (current.version < target) {
    const step = steps[current.version];
    if (!step) return null;
    try {
      const next = step(current);
      current = { ...next, version: current.version + 1 };
    } catch {
      return null;
    }
  }
  return current;
}

// ---- coming back --------------------------------------------------------------------------------------------------

export type ReopenPlan = {
  /** The workout in progress as the app should show it now. */
  workoutInProgress: boolean;
  unfinishedEarlier: boolean;
  /** The saved workout in progress was already finished (see below): its sets and start are cleared. */
  clearWorkout: boolean;
  /** Open the Workout screen straight away (GYM-258): a workout from today is in progress. */
  returnToWorkout: boolean;
};

/**
 * What to do with a saved workout in progress when the app opens (GYM-258, GYM-93).
 * - Started today: it is still in progress and the app goes straight back to it.
 * - Started on an earlier day: Home shows the Unfinished workout card (Resume workout, Finish it now).
 * - Already in the finished list with the same start time: the app closed between saving the finished workout
 *   and clearing the one in progress. Finish wins, so the workout is never saved twice.
 */
export function reopenPlan(input: {
  workoutInProgress: boolean;
  unfinishedEarlier: boolean;
  workoutDay: string;
  startedAt: number;
  finishedStarts: (number | undefined)[];
  /** Today as YYYY-MM-DD in the person's own time zone. */
  today: string;
  /** The local day of a time (domain.localDay). */
  dayOf: (time: number) => string;
}): ReopenPlan {
  const open = input.workoutInProgress || input.unfinishedEarlier;
  if (!open) return { workoutInProgress: false, unfinishedEarlier: false, clearWorkout: false, returnToWorkout: false };
  if (input.startedAt > 0 && input.finishedStarts.includes(input.startedAt)) {
    return { workoutInProgress: false, unfinishedEarlier: false, clearWorkout: true, returnToWorkout: false };
  }
  const day = input.workoutDay || (input.startedAt > 0 ? input.dayOf(input.startedAt) : '');
  const earlier = input.unfinishedEarlier || (day !== '' && day < input.today);
  return { workoutInProgress: !earlier, unfinishedEarlier: earlier, clearWorkout: false, returnToWorkout: !earlier };
}

// ---- a new day ----------------------------------------------------------------------------------------------------

/**
 * Ryan, 2026-12-12: "Clear picks each new day." True when today's picks (the ticked muscle groups, the picked
 * exercises and their planned sets) were made on an earlier local day and should be cleared, so he picks again.
 * History, last time's numbers, stars and settings are not picks and always stay.
 *
 * A workout that is still open (in progress, or from an earlier day and never finished) keeps its picks: Home's
 * Unfinished workout card (Resume workout, Finish it now) decides what happens to it, never a silent wipe.
 * An unknown day (empty: data saved before this rule) counts as an earlier day.
 */
export function picksExpired(input: { picksDay: string; today: string; workoutOpen: boolean }): boolean {
  return !input.workoutOpen && input.picksDay < input.today;
}
