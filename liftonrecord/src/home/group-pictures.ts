/**
 * The muscle group pictures (GYM-236): an original body outline per group with the group's area in orange,
 * drawn by scripts/make-group-pictures.py. Shown on the group tiles of Home and Pick exercises.
 */

import type { Category } from './groups';

/** The All tile's picture: the same body with every area in orange (GYM-396). */
export const everyGroupPicture: number = require('@/assets/groups/all.svg');

export const groupPictures: Record<Category, number> = {
  Chest: require('@/assets/groups/chest.svg'),
  Back: require('@/assets/groups/back.svg'),
  Shoulders: require('@/assets/groups/shoulders.svg'),
  Arms: require('@/assets/groups/arms.svg'),
  Legs: require('@/assets/groups/legs.svg'),
  Glutes: require('@/assets/groups/glutes.svg'),
  Core: require('@/assets/groups/core.svg'),
  Cardio: require('@/assets/groups/cardio.svg'),
  Stretching: require('@/assets/groups/stretching.svg'),
  Strongman: require('@/assets/groups/strongman.svg'),
  Calisthenics: require('@/assets/groups/calisthenics.svg'),
  'Jump rope': require('@/assets/groups/jump-rope.svg'),
  'Olympic lifts': require('@/assets/groups/olympic-lifts.svg'),
  Plyometrics: require('@/assets/groups/plyometrics.svg'),
  Yoga: require('@/assets/groups/yoga.svg'),
  'Agility and speed': require('@/assets/groups/agility-and-speed.svg'),
  Recovery: require('@/assets/groups/recovery.svg'),
};
