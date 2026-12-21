/**
 * Loads a Workout idea (GYM-909, #909) into Pick exercises: its exercises become today's picks, each with the idea's
 * sets and reps, at last time's weight for that exercise (0 when never done). It goes to the Your workout step, where
 * everything can be changed before Start. Same rules as loading a saved workout: blocked during a workout, and asks
 * before replacing exercises already picked.
 */

import { setPicked } from '@/pick/picks';
import { setSession, type Session } from '@/state/session';
import { getTodayWorkout, setTodayWorkout, type PlannedSet } from '@/state/today-workout';
import { lastTime } from '@/workout/store';

import { startingSets } from './workout-ideas';
import type { WorkoutIdea } from './workout-ideas-data';

export type IdeaLoadResult = 'blocked' | 'ask' | 'loaded';

export function loadIdea(idea: WorkoutIdea, session: Session, replace = false): IdeaLoadResult {
  if (session.workoutInProgress) return 'blocked';
  if (session.pickedExercises.length > 0 && !replace) return 'ask';
  const units = getTodayWorkout().units;
  const sets: Record<string, PlannedSet[]> = {};
  for (const exercise of idea.exercises) {
    sets[exercise.id] = startingSets(exercise, lastTime(session, exercise.id, units)?.weight ?? 0);
  }
  setTodayWorkout({ name: idea.name, sets, currentExercise: '' });
  setPicked(idea.exercises.map((exercise) => exercise.id));
  setSession({ selectedGroups: [...idea.groups], pickStep: 'workout', searchText: '' });
  return 'loaded';
}
