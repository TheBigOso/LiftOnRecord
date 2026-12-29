import type { StatsWorkout } from './data';

/** The workouts inside the range, counted back from the day of the workout shown (oldest first). */
export function inRange(workouts: StatsWorkout[], anchorDaysAgo: number, days: number): StatsWorkout[] {
  return workouts.filter((workout) => workout.daysAgo >= anchorDaysAgo && workout.daysAgo < anchorDaysAgo + days).sort((a, b) => b.daysAgo - a.daysAgo);
}
