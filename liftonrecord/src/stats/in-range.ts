import type { StatsWorkout } from './data';

/** The workouts inside the range, counted back from the day of the workout shown (oldest first). */
export function inRange(workouts: StatsWorkout[], anchorDaysAgo: number, days: number): StatsWorkout[] {
  return workouts.filter((workout) => workout.daysAgo >= anchorDaysAgo && workout.daysAgo < anchorDaysAgo + days).sort((a, b) => b.daysAgo - a.daysAgo);
}

/**
 * The workouts the numbers add up. Right after Finish the first stop is the workout just finished and nothing else: with
 * another workout the same day, its time and weight used to be added (GYM-488, GYM-489). Every other stop is the range.
 */
export function countedWorkouts(workouts: StatsWorkout[], shown: StatsWorkout, days: number, onlyShown: boolean): StatsWorkout[] {
  return onlyShown ? [shown] : inRange(workouts, shown.daysAgo, days);
}
