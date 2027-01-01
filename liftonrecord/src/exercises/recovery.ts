/**
 * Sauna, Steam Room, Hot Tub and Cold Plunge (Ryan, 2026-12-31, GYM-472): logged in minutes (timed.ts), in a category of
 * their own, Recovery, so they never count as muscle work or cardio. They have a drawn picture (recovery-pictures.ts) and
 * no 3D model, steps or muscles. They are written here, beside the data files that scripts make for the other exercises.
 * No imports, so the node unit tests can load it.
 */
export const recoveryGroup = 'Recovery';

/** A to Z, each with the other names people type. */
export const recoveryExercises: readonly { id: string; name: string; others: readonly string[] }[] = [
  { id: 'cold-plunge', name: 'Cold Plunge', others: ['Ice Bath', 'Cold Tub', 'Cold Water Immersion'] },
  { id: 'hot-tub', name: 'Hot Tub', others: ['Jacuzzi', 'Spa', 'Whirlpool'] },
  { id: 'sauna', name: 'Sauna', others: ['Dry Sauna', 'Infrared Sauna'] },
  { id: 'steam-room', name: 'Steam Room', others: ['Steam Bath', 'Steam Sauna'] },
];

const byId = new Map(recoveryExercises.map((exercise) => [exercise.id, exercise]));

export function isRecovery(id: string | undefined): boolean {
  return id !== undefined && byId.has(id);
}

export function recoveryNames(id: string): readonly string[] {
  return byId.get(id)?.others ?? [];
}
