/**
 * The lines on Stats' Total workout chart (GYM-359): one line for each exercise of the workout shown, one point for
 * each time it was done in the range, oldest first. Pure functions, tested in lines.test.ts.
 */

import type { StatsWorkout } from './data';

/** One time an exercise was done: how long ago, and its heaviest checked set. */
export type LinePoint = { key: string; daysAgo: number; weight: number; reps: number; minutes?: number };

export type ExerciseLine = {
  id: string;
  name: string;
  color: string;
  /** Oldest first. Times with no weight (bodyweight) are left out: there is nothing to plot. */
  points: LinePoint[];
  /** Done in the range, but always with bodyweight. */
  bodyweight: boolean;
  /** Logged by time (GYM-471): the minutes in the range, in place of a line. */
  minutes?: number;
};

/**
 * Eight colors told apart by color-blind readers on the dark card, always given out in this order. The names beside
 * the colors in the legend say the same, so color is never the only cue. A ninth exercise and later are grey.
 */
export const lineColors = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'] as const;
const laterColor = '#A6A6A6';

/** What was done in the range, by exercise id: the workouts must already be inside it, oldest first (inRange in data.ts). */
export function timesDone(workouts: StatsWorkout[], ids: string[]): Record<string, LinePoint[]> {
  const times: Record<string, LinePoint[]> = {};
  for (const id of ids) {
    times[id] = workouts.flatMap((workout) => {
      const done = workout.exercises.filter((exercise) => exercise.id === id).flatMap((exercise) => exercise.sets.filter((set) => set.done));
      if (done.length === 0) return [];
      const best = done.reduce((top, set) => (set.weight > top.weight || (set.weight === top.weight && set.reps > top.reps) ? set : top));
      return [{ key: workout.key, daysAgo: workout.daysAgo, weight: best.weight, reps: best.reps, ...(done.some((set) => set.minutes !== undefined) ? { minutes: done.reduce((sum, set) => sum + (set.minutes ?? 0), 0) } : {}) }];
    });
  }
  return times;
}

/** One line per exercise of the workout shown, in its order, so an exercise keeps its color when the range changes. */
export function exerciseLines(exercises: { id: string; name: string }[], times: Record<string, LinePoint[]>): ExerciseLine[] {
  const once = exercises.filter((exercise, index) => exercises.findIndex((other) => other.id === exercise.id) === index);
  return once.map((exercise, index) => {
    const done = times[exercise.id] ?? [];
    const points = done.filter((point) => point.weight > 0);
    const minutes = done.reduce((sum, point) => sum + (point.minutes ?? 0), 0);
    return { ...(minutes > 0 ? { minutes } : {}), id: exercise.id, name: exercise.name, color: lineColors[index] ?? laterColor, points, bodyweight: done.length > 0 && points.length === 0 };
  });
}

export type LinesFrame = {
  /** The oldest and newest day with a point: the left and right edge of the chart. */
  from: number;
  to: number;
  /** The weights at the bottom and top edge. */
  low: number;
  high: number;
};

/** The edges of the chart, fitted to what was logged, so ten times in 90 days fill the width. Null with no points. */
export function linesFrame(lines: ExerciseLine[]): LinesFrame | null {
  const points = lines.flatMap((line) => line.points);
  if (points.length === 0) return null;
  const days = points.map((point) => point.daysAgo);
  const weights = points.map((point) => point.weight);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  // A little air above and below, on round numbers. One weight only still gets a band to sit in.
  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((size) => (max - min) / size <= 10) ?? 500;
  return { from: Math.max(...days), to: Math.min(...days), low: Math.max(0, Math.floor(min / step - 0.5) * step), high: Math.ceil(max / step + 0.5) * step };
}

/** Where each point sits, from 0 to 1, left to right and bottom to top. Two times on one day sit a little apart. */
export function place(points: LinePoint[], frame: LinesFrame): { x: number; y: number }[] {
  const span = frame.from - frame.to;
  return points.map((point) => {
    const sameDay = points.filter((other) => other.daysAgo === point.daysAgo);
    const nudge = sameDay.length > 1 ? (sameDay.indexOf(point) / (sameDay.length - 1) - 0.5) * 0.04 : 0;
    const x = span === 0 ? 0.5 : (frame.from - point.daysAgo) / span;
    return { x: Math.max(0, Math.min(1, x + nudge)), y: (point.weight - frame.low) / (frame.high - frame.low) };
  });
}
