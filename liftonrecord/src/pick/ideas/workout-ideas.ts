/**
 * The rules behind Workout ideas on Pick exercises (GYM-909, #909): the filters (muscle group, equipment, minutes),
 * each card's line, and the starting sets a workout loads with. Relative imports only: unit tests compile this file.
 */

import { joinGroups, muscleGroups } from '../../home/groups';

import type { IdeaExercise, WorkoutIdea } from './workout-ideas-data';

export const sevenGroups: readonly string[] = muscleGroups.filter((group) => group !== 'Cardio' && group !== 'Stretching');

export const equipmentFilters = ['Any equipment', 'Dumbbells', 'Barbell', 'Machines and cables', 'Little or none'] as const;
export type EquipmentFilter = (typeof equipmentFilters)[number];

export const minuteFilters = [0, 20, 30, 45] as const;
export type MinuteFilter = (typeof minuteFilters)[number];

export type IdeaFilters = { group: string; equipment: EquipmentFilter; minutes: MinuteFilter };
export const noFilters: IdeaFilters = { group: '', equipment: 'Any equipment', minutes: 0 };

/** "Any length", "20 min or less". */
export function minuteLabel(minutes: MinuteFilter): string {
  return minutes === 0 ? 'Any length' : `${minutes} min or less`;
}

/** Which equipment filters a workout fits, from what it needs. */
export function equipmentKinds(idea: WorkoutIdea): EquipmentFilter[] {
  const text = idea.equipment.toLowerCase();
  const kinds: EquipmentFilter[] = [];
  if (text.includes('dumbbell')) kinds.push('Dumbbells');
  if (['barbell', 'ez curl bar', 'trap bar'].some((word) => text.includes(word))) kinds.push('Barbell');
  if (text.includes('machine') || text.includes('cable')) kinds.push('Machines and cables');
  // Home kit counts as little: bands, a kettlebell, balls, a suspension trainer, rings (GYM-293.1).
  const little = ['none', 'floor', 'chair', 'door', 'pull-up bar', 'dip bars', 'band', 'kettlebell', 'ball', 'suspension', 'rings'];
  const heavy = ['dumbbell', 'barbell', 'machine', 'cable', 'rack'];
  if (little.some((word) => text.includes(word)) && !heavy.some((word) => text.includes(word))) kinds.push('Little or none');
  return kinds;
}

export function matches(idea: WorkoutIdea, filters: IdeaFilters): boolean {
  if (filters.group && !idea.groups.includes(filters.group)) return false;
  if (filters.equipment !== 'Any equipment' && !equipmentKinds(idea).includes(filters.equipment)) return false;
  if (filters.minutes > 0 && idea.minutes > filters.minutes) return false;
  return true;
}

export function filterIdeas(ideas: WorkoutIdea[], filters: IdeaFilters): WorkoutIdea[] {
  return ideas.filter((idea) => matches(idea, filters));
}

export function hasFilters(filters: IdeaFilters): boolean {
  return filters.group !== '' || filters.equipment !== 'Any equipment' || filters.minutes !== 0;
}

/** "All seven groups", "Chest, Back and Arms". */
export function groupsText(groups: string[]): string {
  return sevenGroups.every((group) => groups.includes(group)) ? 'All seven groups' : joinGroups(groups);
}

/** "45 min · Dumbbells, bench · All seven groups". */
export function ideaLine(idea: WorkoutIdea): string {
  return `${idea.minutes} min · ${idea.equipment} · ${groupsText(idea.groups)}`;
}

/** "6 exercises". */
export function exerciseCount(idea: WorkoutIdea): string {
  const count = idea.exercises.length;
  return `${count} ${count === 1 ? 'exercise' : 'exercises'}`;
}

export type StartingSet = { weight: number; reps: number; done: false };

/** The sets an exercise loads with: one row for each set, its reps, at `weight` (last time's, else 0). */
export function startingSets(exercise: IdeaExercise, weight = 0): StartingSet[] {
  return exercise.reps.map((reps) => ({ weight, reps, done: false }));
}
