/**
 * The goals and styles of Workout settings (screen 11), written once (GYM-38, GYM-180, GYM-183, GYM-195).
 * The numbers each style writes into the standard sets and reps live here only, so they change in one place.
 */

export type GoalKey = 'strength' | 'endurance' | 'hiit' | 'one-rep-max' | 'muscle-size';

export type Goal = {
  key: GoalKey;
  /** The card's name. */
  label: string;
  /** How the goal reads inside a sentence, such as the Home tag "Your goal: muscle size". */
  inline: string;
  /** Standard rest between sets, from Ryan (2026-12-07). Every goal has one. */
  rest: string;
  /**
   * How hard a set is meant to be: the share of the weight the person could lift for that set's reps
   * (GYM-282). The style decides the reps of each set, the goal decides the effort, so changing the goal
   * changes the suggested weight (workout/suggested.ts). Going for a one-rep max is the full estimate;
   * endurance is the lightest. The numbers are a first rule and an open point for Ryan.
   */
  effort: number;
};

/** The five goals, in the mockup's order. Default is Muscle size (GYM-195). */
export const goals: Goal[] = [
  { key: 'strength', label: 'Strength', inline: 'strength', rest: '2 to 5 minutes', effort: 0.95 },
  { key: 'endurance', label: 'Endurance', inline: 'endurance', rest: '30 to 60 seconds', effort: 0.7 },
  { key: 'hiit', label: 'HIIT', inline: 'HIIT', rest: '15 to 30 seconds', effort: 0.8 },
  { key: 'one-rep-max', label: 'One-rep max', inline: 'one-rep max', rest: '3 to 5 minutes', effort: 1 },
  { key: 'muscle-size', label: 'Muscle size', inline: 'muscle size', rest: '60 to 90 seconds', effort: 0.9 },
];

export const defaultGoal: GoalKey = 'muscle-size';

export type StyleKey = 'straight' | 'pyramid' | 'reverse-pyramid' | 'five-by-five' | 'drop' | 'super';

export type WorkoutStyle = {
  key: StyleKey;
  label: string;
  /** Reps for each set, in order. Its length is the number of sets. */
  repsPerSet: number[];
  /** The style's numbers in plain words, shown under the chips. */
  numbers: string;
};

/** The six styles, one pick, default Straight sets (GYM-180). The four day-type styles are gone. */
export const styles: WorkoutStyle[] = [
  { key: 'straight', label: 'Straight sets', repsPerSet: [10, 10, 10, 10], numbers: '4 sets of 10' },
  { key: 'pyramid', label: 'Pyramid 10-8-6-4-2', repsPerSet: [10, 8, 6, 4, 2], numbers: '5 sets of 10, 8, 6, 4, 2' },
  { key: 'reverse-pyramid', label: 'Reverse pyramid', repsPerSet: [2, 4, 6, 8, 10], numbers: '5 sets of 2, 4, 6, 8, 10' },
  { key: 'five-by-five', label: '5x5', repsPerSet: [5, 5, 5, 5, 5], numbers: '5 sets of 5' },
  { key: 'drop', label: 'Drop sets', repsPerSet: [10, 10, 10], numbers: '3 sets of 10 with the last set the drop set' },
  { key: 'super', label: 'Supersets', repsPerSet: [10, 10, 10], numbers: '3 sets of 10 with exercises paired two by two' },
];

export const defaultStyle: StyleKey = 'straight';

export function goalFor(key: GoalKey): Goal {
  return goals.find((goal) => goal.key === key) ?? goals[goals.length - 1];
}

export function styleFor(key: StyleKey): WorkoutStyle {
  return styles.find((style) => style.key === key) ?? styles[0];
}

/** The goal whose sentence word matches, for the stand-in session goal text. */
export function goalFromInline(text: string): GoalKey | undefined {
  return goals.find((goal) => goal.inline.toLowerCase() === text.trim().toLowerCase())?.key;
}

/**
 * How many sets and reps a style puts into today's standard (GYM-183).
 * Pyramid styles also pass repsPerSet so each set gets its own rep target (10, 8, 6, 4, 2 or 2, 4, 6, 8, 10).
 */
export function standardFor(key: StyleKey): { standardSets: number; standardReps: number; standardRepsPerSet?: number[] } {
  const reps = styleFor(key).repsPerSet;
  const varies = reps.some((r) => r !== reps[0]);
  return { standardSets: reps.length, standardReps: reps[0], standardRepsPerSet: varies ? [...reps] : undefined };
}
