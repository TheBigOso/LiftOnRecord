/**
 * The exercise library as Pick exercises sees it (GYM-06, GYM-83): every exercise with its muscle group and equipment.
 * Names come from the stand-in index (the top 250 list's reviewed name where GYM-242 changed it), groups from a file
 * made by scripts/make-exercise-groups.py, and the equipment type and kit (GYM-910) from scripts/make-exercise-kit.py.
 * The server catalog (GYM-18, GYM-54) replaces them.
 *
 * My gym (GYM-910): exercisesIn leaves out the exercises that need kit the person turned off, so every list built
 * from it hides them. everyExerciseIn and exerciseById still know every exercise (logs, history, shared workouts).
 */

import { nextDisplayName } from '@/exercises/top250';
import { muscleGroups } from '@/home/groups';

import { hiddenBy, needsOf, typeOf, type KitData } from './kit';
import { missingKit } from './my-gym';

type Entry = [id: string, name: string, aliases: string[]];
export type Exercise = { id: string; name: string; group: string; equipment: number };

/**
 * Equipment types (GYM-910): 0 to 4 are Barbell, Dumbbell, Cable, Machine and Bodyweight as before; "Other" is split
 * into real types (Kettlebell, Resistance band, Smith machine and so on). `Exercise.equipment` indexes this list.
 * Same order as "types" in src/data/exercise-kit.json (the unit test checks).
 */
export const equipmentNames: readonly string[] = [
  'Barbell',
  'Dumbbell',
  'Cable',
  'Machine',
  'Bodyweight',
  'Smith machine',
  'Landmine',
  'Kettlebell',
  'Resistance band',
  'Suspension trainer',
  'Medicine ball',
  'Stability ball',
  'Weight plate',
  'EZ curl bar',
  'Specialty bar',
  'Sled',
  'Sandbag',
  'Ab wheel',
  'Balance trainer',
  'Strongman',
  'Bench',
  'Box or step',
  'Back extension or GHD',
  'Other',
];

/** The kit the My gym list can turn off. Same order as "kit" in src/data/exercise-kit.json (the unit test checks). */
export const kitNames: readonly string[] = [
  'Barbell',
  'Dumbbells',
  'Cable machine',
  'Weight machines',
  'Smith machine',
  'Landmine',
  'Kettlebells',
  'Resistance bands',
  'Suspension trainer or rings',
  'Medicine ball',
  'Stability ball',
  'Weight plates',
  'EZ curl bar',
  'Specialty bars (trap, safety squat, axle)',
  'Bench',
  'Squat rack',
  'Pull-up bar',
  'Dip station',
  'Box or step',
  'Back extension or GHD',
  'Sled',
  'Ab wheel',
  'BOSU or balance pad',
  'Sandbag',
  'Strongman gear (stone, mace)',
];

let kitFile: KitData | null = null;
function kitData(): KitData {
  if (!kitFile) kitFile = require('@/data/exercise-kit.json') as KitData;
  return kitFile;
}

/** Cardio and Stretching have no exercise lists yet (GYM-123). */
export const comingSoonNames: readonly string[] = ['Cardio', 'Stretching'];

let all: Exercise[] | null = null;
let byId: Map<string, Exercise> | null = null;
/** Library names that the top 250 list shows differently, lower case, to the exercise (a shared workout may use either). */
let oldNames: Map<string, Exercise> | null = null;

function load(): Exercise[] {
  if (!all) {
    const names = require('@/data/exercise-index.json') as Entry[];
    const sorted = require('@/data/exercise-groups.json') as Record<string, [number, number]>;
    all = names
      .filter(([id]) => sorted[id])
      .map(([id, name]) => ({ id, name: nextDisplayName(id) ?? name, group: muscleGroups[sorted[id][0]], equipment: typeOf(kitData(), id, sorted[id][1]) }))
      .sort((a, b) => a.name.localeCompare(b.name));
    byId = new Map(all.map((exercise) => [exercise.id, exercise]));
    oldNames = new Map(names.filter(([id, name]) => byId!.get(id) && byId!.get(id)!.name !== name).map(([id, name]) => [name.toLowerCase(), byId!.get(id)!]));
  }
  return all;
}

export function exerciseById(id: string): Exercise | undefined {
  load();
  return byId!.get(id);
}

/** Every exercise in the given muscle groups, A to Z, whatever My gym says. */
export function everyExerciseIn(groups: readonly string[]): Exercise[] {
  return load().filter((exercise) => groups.includes(exercise.group));
}

/** True when My gym hides the exercise: it needs kit the person turned off (GYM-910). */
export function hiddenByMyGym(id: string): boolean {
  return hiddenBy(needsOf(kitData(), id), missingKit());
}

/** How many exercises in the given muscle groups My gym hides right now. */
export function hiddenCountIn(groups: readonly string[]): number {
  const missing = missingKit();
  if (missing.size === 0) return 0;
  return load().filter((exercise) => groups.includes(exercise.group) && hiddenBy(needsOf(kitData(), exercise.id), missing)).length;
}

/** Every exercise in the given muscle groups that the person can do with their gym's kit (My gym), A to Z. */
export function exercisesIn(groups: readonly string[]): Exercise[] {
  const missing = missingKit();
  return load().filter((exercise) => groups.includes(exercise.group) && !hiddenBy(needsOf(kitData(), exercise.id), missing));
}

/** The exercise with this exact name, case ignored (a friend's shared workout names its exercises). */
export function exerciseByName(name: string): Exercise | undefined {
  const wanted = name.trim().toLowerCase();
  return load().find((exercise) => exercise.name.toLowerCase() === wanted) ?? oldNames!.get(wanted);
}
