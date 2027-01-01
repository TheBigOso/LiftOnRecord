/** The kinds of equipment an exercise can use, and the ones the Equipment filter offers (GYM-06, GYM-442). */

/** The numbers in the data file point here, so add new names at the end (and in scripts/make-exercise-groups.py). */
export const equipmentNames = [
  'Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other',
  'Kettlebell', 'Weight plate', 'EZ bar', 'Trap bar', 'Landmine', 'Smith machine', 'Pull-up bar', 'Resistance band', 'Chains',
  'Medicine ball', 'Exercise ball', 'Jump rope', 'Battle ropes', 'Rings and straps', 'Parallel bars', 'Sandbag', 'Sled', 'Foam roller',
] as const;

/** The Equipment filter in the order it is listed (GYM-442): weights, bars, machines, then the rest. Other is not offered. */
export const equipmentFilters: readonly (typeof equipmentNames)[number][] = [
  'Barbell', 'Dumbbell', 'Kettlebell', 'Weight plate', 'Cable', 'Machine', 'Smith machine', 'Bodyweight', 'Resistance band', 'Chains',
  'EZ bar', 'Trap bar', 'Landmine', 'Pull-up bar', 'Parallel bars', 'Rings and straps', 'Medicine ball', 'Exercise ball',
  'Jump rope', 'Battle ropes', 'Sandbag', 'Sled', 'Foam roller',
];

/** The Equipment drop-down's choices, each by its number in `equipmentNames`. */
export const equipmentOptions = [
  { key: 'all', label: 'All equipment' },
  ...equipmentFilters.map((name) => ({ key: String(equipmentNames.indexOf(name)), label: name })),
];

/** The kind shown and everything used, from the numbers after the group. Other gives way to anything more exact. */
export function equipmentOf([first, ...more]: number[]): { equipment: number; uses: number[] } {
  return first === 5 && more.length > 0 ? { equipment: more[0], uses: more } : { equipment: first, uses: [first, ...more] };
}
