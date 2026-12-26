/**
 * Workout ideas (GYM-909, #909): 36 ready-made workouts with their exercises, sets and reps. Ryan kept all 36 on
 * 2026-12-11 ("All, all 36"). Every id is a library exercise (checked by workout-ideas.test.ts). The names describe
 * the muscles, not weekdays (GYM-118); Push, Pull, Legs tags are a separate setting (#933).
 * Generated from the list in #909 by the GYM-909 build; edit here. A later change can serve this file from the CDN.
 * Relative imports only: unit tests compile this file.
 * GYM-293.1 (#931): batches of more workouts live in their own files (workout-ideas-batch-1.ts) and are joined at the end.
 */

import { batch1WorkoutIdeas } from './workout-ideas-batch-1';

export type IdeaExercise = {
  id: string;
  /** The sets and reps as written in the list ("3 x 10 each leg", "5 sets: 10, 8, 6, 4, 2"). */
  scheme: string;
  /** Reps for each set, in order. For a hold it is the seconds, for a carry the metres; for "as many as you can" a starting 10. */
  reps: number[];
  note: string;
  each?: 'leg' | 'arm' | 'side' | 'way';
  seconds?: boolean;
  /** A carry: the reps number is metres walked. */
  meters?: boolean;
  asMany?: boolean;
};

export type WorkoutIdea = {
  id: string;
  name: string;
  minutes: number;
  /** What it needs, as a reader would say it ("Dumbbells, bench"). */
  equipment: string;
  groups: string[];
  exercises: IdeaExercise[];
};

/** The first 36 (GYM-909). Kept as they were. */
export const firstWorkoutIdeas: WorkoutIdea[] = [
  {
    id: "dumbbell-full-body-basics",
    name: "Dumbbell full body basics",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-goblet-squat", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-bench-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-bent-over-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-romanian-deadlift", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-seated-shoulder-press-parallel-grip", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "front-plank", scheme: "3 x 45 sec", reps: [45, 45, 45], note: "", seconds: true },
    ],
  },
  {
    id: "barbell-big-lifts",
    name: "Barbell big lifts",
    minutes: 60,
    equipment: "Barbell, rack, bench",
    groups: ["Chest", "Back", "Shoulders", "Legs"],
    exercises: [
      { id: "barbell-full-squat", scheme: "5 x 5", reps: [5, 5, 5, 5, 5], note: "" },
      { id: "barbell-bench-press", scheme: "5 x 5", reps: [5, 5, 5, 5, 5], note: "" },
      { id: "barbell-deadlift", scheme: "3 x 5", reps: [5, 5, 5], note: "" },
      { id: "barbell-standing-military-press-without-rack", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "barbell-paused-bent-over-row", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
    ],
  },
  {
    id: "machine-full-body-circuit",
    name: "Machine full body circuit",
    minutes: 40,
    equipment: "Machines, cable",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "lever-angled-leg-press", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "lever-chest-press", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "cable-bar-lateral-pulldown", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "lever-seated-leg-curl", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "lever-seated-hammer-grip-shoulder-press", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "cable-kneeling-crunch", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "upper-body-with-dumbbells",
    name: "Upper body with dumbbells",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Chest", "Back", "Shoulders", "Arms"],
    exercises: [
      { id: "dumbbell-bench-press", scheme: "4 x 8", reps: [8, 8, 8, 8], note: "" },
      { id: "dumbbell-kroc-row", scheme: "3 x 10 each arm", reps: [10, 10, 10], note: "", each: "arm" },
      { id: "dumbbell-arnold-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-pullover", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-hammer-curl", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-skull-crusher", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
  {
    id: "upper-body-gym-mix",
    name: "Upper body gym mix",
    minutes: 50,
    equipment: "Barbell, dumbbells, cable",
    groups: ["Chest", "Back", "Shoulders", "Arms"],
    exercises: [
      { id: "barbell-bench-press", scheme: "4 x 6", reps: [6, 6, 6, 6], note: "" },
      { id: "cable-bar-lateral-pulldown", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-standing-arnold-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "cable-low-seated-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "cable-face-pull-with-external-rotation", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "ez-barbell-curl", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "cable-pushdown", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
  {
    id: "lower-body-with-dumbbells",
    name: "Lower body with dumbbells",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Legs", "Glutes"],
    exercises: [
      { id: "dumbbell-goblet-squat", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-romanian-deadlift", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-bulgarian-split-squat", scheme: "3 x 8 each leg", reps: [8, 8, 8], note: "", each: "leg" },
      { id: "dumbbell-hip-thrust", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-step-up", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-seated-one-leg-calf-raise", scheme: "3 x 15 each leg", reps: [15, 15, 15], note: "", each: "leg" },
    ],
  },
  {
    id: "lower-body-machines",
    name: "Lower body machines",
    minutes: 50,
    equipment: "Machines, barbell",
    groups: ["Legs", "Glutes"],
    exercises: [
      { id: "lever-linear-hack-squat", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "lever-angled-leg-press", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "lever-leg-extension", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "lever-seated-leg-curl", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "barbell-hip-thrust-inside-rack", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "lever-seated-calf-press", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "back-of-the-body-hamstrings-glutes-lower-back",
    name: "Back of the body (hamstrings, glutes, lower back)",
    minutes: 45,
    equipment: "Barbell, dumbbells, machine",
    groups: ["Back", "Legs", "Glutes"],
    exercises: [
      { id: "barbell-deadlift", scheme: "4 x 5", reps: [5, 5, 5, 5], note: "" },
      { id: "dumbbell-good-morning", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-staggered-stance-romanian-deadlift", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "glute-bridge-march", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "lever-lying-single-leg-curl", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "superman", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
  {
    id: "chest-shoulders-and-triceps-with-dumbbells",
    name: "Chest, shoulders and triceps with dumbbells",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Chest", "Shoulders", "Arms"],
    exercises: [
      { id: "dumbbell-bench-press", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-incline-squeeze-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-fly", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-arnold-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-lateral-raise", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "dumbbell-french-press", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
  {
    id: "back-and-biceps-with-dumbbells",
    name: "Back and biceps with dumbbells",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Back", "Shoulders", "Arms"],
    exercises: [
      { id: "dumbbell-bent-over-row", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-single-arm-row-with-chest-supported", scheme: "3 x 10 each arm", reps: [10, 10, 10], note: "", each: "arm" },
      { id: "dumbbell-pullover", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-rear-delt-fly", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "dumbbell-incline-curl", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-hammer-curl", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
  {
    id: "chest-focus",
    name: "Chest focus",
    minutes: 40,
    equipment: "Barbell, dip bars, machine",
    groups: ["Chest", "Arms"],
    exercises: [
      { id: "barbell-bench-press", scheme: "4 x 8", reps: [8, 8, 8, 8], note: "" },
      { id: "barbell-pause-incline-bench-press", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "chest-dip", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "lever-pec-deck-fly", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "push-up", scheme: "2 x as many as you can", reps: [10, 10], note: "", asMany: true },
    ],
  },
  {
    id: "back-focus",
    name: "Back focus",
    minutes: 45,
    equipment: "Pull-up bar, barbell, cable, machine",
    groups: ["Back", "Shoulders"],
    exercises: [
      { id: "pull-up", scheme: "4 x 6 to 8", reps: [6, 6, 6, 6], note: "" },
      { id: "barbell-paused-bent-over-row", scheme: "4 x 8", reps: [8, 8, 8, 8], note: "" },
      { id: "cable-low-seated-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "lever-lying-t-bar-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "cable-standing-face-pull", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "shoulders",
    name: "Shoulders",
    minutes: 40,
    equipment: "Dumbbells, bench",
    groups: ["Back", "Shoulders"],
    exercises: [
      { id: "dumbbell-seated-shoulder-press-parallel-grip", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-lateral-raise", scheme: "4 x 15", reps: [15, 15, 15, 15], note: "" },
      { id: "dumbbell-rear-delt-fly", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "dumbbell-front-raise", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-upright-row", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-shrug", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "arms",
    name: "Arms",
    minutes: 35,
    equipment: "Dumbbells, bench",
    groups: ["Arms"],
    exercises: [
      { id: "dumbbell-biceps-curl", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-skull-crusher", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-hammer-curl", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-kickback", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-concentration-curl", scheme: "2 x 12 each arm", reps: [12, 12], note: "", each: "arm" },
      { id: "bench-dip-with-legs-on-bench", scheme: "2 x 15", reps: [15, 15], note: "" },
    ],
  },
  {
    id: "glutes",
    name: "Glutes",
    minutes: 40,
    equipment: "Barbell, dumbbells, cable",
    groups: ["Legs", "Glutes"],
    exercises: [
      { id: "barbell-hip-thrust-inside-rack", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-goblet-glute-dominant-bulgarian-split-squat", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-sumo-deadlift", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "cable-kneeling-glute-kickback", scheme: "3 x 12 each leg", reps: [12, 12, 12], note: "", each: "leg" },
      { id: "side-plank-clamshell", scheme: "2 x 12 each side", reps: [12, 12], note: "", each: "side" },
    ],
  },
  {
    id: "core",
    name: "Core",
    minutes: 20,
    equipment: "Pull-up bar, floor",
    groups: ["Core"],
    exercises: [
      { id: "dead-bug", scheme: "3 x 10 each side", reps: [10, 10, 10], note: "", each: "side" },
      { id: "front-plank", scheme: "3 x 45 sec", reps: [45, 45, 45], note: "", seconds: true },
      { id: "side-plank", scheme: "2 x 30 sec each side", reps: [30, 30], note: "", each: "side", seconds: true },
      { id: "hanging-knee-raise", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "russian-twist", scheme: "3 x 20", reps: [20, 20, 20], note: "" },
      { id: "hollow-hold", scheme: "3 x 20 sec", reps: [20, 20, 20], note: "", seconds: true },
    ],
  },
  {
    id: "dumbbells-only-no-bench",
    name: "Dumbbells only, no bench",
    minutes: 40,
    equipment: "Dumbbells",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-goblet-squat", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-floor-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-bent-over-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-lunge", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-standing-arnold-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-russian-twist-with-legs-supported", scheme: "3 x 16", reps: [16, 16, 16], note: "" },
    ],
  },
  {
    id: "incline-bench-and-dumbbells",
    name: "Incline bench and dumbbells",
    minutes: 45,
    equipment: "Dumbbells, incline bench",
    groups: ["Chest", "Back", "Shoulders", "Arms"],
    exercises: [
      { id: "dumbbell-incline-squeeze-press", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-head-supported-row", scheme: "4 x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-incline-twisted-fly", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-incline-curl", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-incline-triceps-kickback", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-incline-shrug", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "hotel-room-no-equipment",
    name: "Hotel room, no equipment",
    minutes: 25,
    equipment: "None (a door frame)",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "bodyweight-squat", scheme: "3 x 20", reps: [20, 20, 20], note: "" },
      { id: "push-up", scheme: "3 x as many as you can", reps: [10, 10, 10], note: "", asMany: true },
      { id: "bodyweight-row-in-doorway", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "walking-lunge", scheme: "3 x 12 each leg", reps: [12, 12, 12], note: "", each: "leg" },
      { id: "pike-push-up", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "front-plank", scheme: "3 x 45 sec", reps: [45, 45, 45], note: "", seconds: true },
    ],
  },
  {
    id: "hotel-gym-with-light-dumbbells",
    name: "Hotel gym with light dumbbells",
    minutes: 30,
    equipment: "Light dumbbells",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-thruster", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-renegade-row", scheme: "3 x 8 each arm", reps: [8, 8, 8], note: "", each: "arm" },
      { id: "dumbbell-goblet-walking-lunge", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-swing", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "dumbbell-clean-and-press", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "front-plank-toe-tap", scheme: "3 x 20", reps: [20, 20, 20], note: "" },
    ],
  },
  {
    id: "bodyweight-strength",
    name: "Bodyweight strength",
    minutes: 35,
    equipment: "Pull-up bar, dip bars",
    groups: ["Chest", "Back", "Arms", "Legs", "Core"],
    exercises: [
      { id: "pull-up", scheme: "4 x as many as you can", reps: [10, 10, 10, 10], note: "", asMany: true },
      { id: "chest-dip", scheme: "3 x as many as you can", reps: [10, 10, 10], note: "", asMany: true },
      { id: "bodyweight-single-leg-squat-with-support", scheme: "3 x 8 each leg", reps: [8, 8, 8], note: "", each: "leg" },
      { id: "inverted-row-bent-knees", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "decline-push-up", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "hanging-knee-raise", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
  {
    id: "living-room-chair-table-and-floor",
    name: "Living room: chair, table and floor",
    minutes: 25,
    equipment: "A sturdy chair and table",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dip-on-floor-with-chair", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "reverse-lunge-chair-supported", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "inverted-row-under-table", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "incline-push-up", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "glute-bridge", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "bird-dog", scheme: "3 x 10 each side", reps: [10, 10, 10], note: "", each: "side" },
    ],
  },
  {
    id: "barbell-only",
    name: "Barbell only",
    minutes: 50,
    equipment: "Barbell, rack, bench",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "barbell-full-squat", scheme: "4 x 6", reps: [6, 6, 6, 6], note: "" },
      { id: "barbell-bench-press", scheme: "4 x 6", reps: [6, 6, 6, 6], note: "" },
      { id: "barbell-romanian-deadlift-to-row", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "barbell-seated-overhead-press", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "barbell-strict-curl", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "barbell-seated-overhead-triceps-extension", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
    ],
  },
  {
    id: "cable-station-only",
    name: "Cable station only",
    minutes: 40,
    equipment: "Cable machine",
    groups: ["Back", "Shoulders", "Arms", "Core"],
    exercises: [
      { id: "cable-low-seated-row", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "cable-bar-lateral-pulldown", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "cable-pushdown", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "cable-hammer-curl-with-rope-male", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "cable-standing-face-pull", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
      { id: "cable-half-kneeling-pallof-press", scheme: "3 x 10 each side", reps: [10, 10, 10], note: "", each: "side" },
      { id: "cable-kneeling-crunch", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "20-minute-dumbbell-full-body-circuit",
    name: "20-minute dumbbell full body circuit",
    minutes: 20,
    equipment: "Dumbbells",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-thruster", scheme: "4 rounds x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "dumbbell-renegade-row", scheme: "4 rounds x 8 each arm", reps: [8, 8, 8, 8], note: "", each: "arm" },
      { id: "dumbbell-goblet-lunge", scheme: "4 rounds x 10 each leg", reps: [10, 10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-swing", scheme: "4 rounds x 15", reps: [15, 15, 15, 15], note: "" },
    ],
  },
  {
    id: "20-minute-upper-body-pairs",
    name: "20-minute upper body pairs",
    minutes: 20,
    equipment: "Dumbbells, bench",
    groups: ["Chest", "Back", "Shoulders", "Arms"],
    exercises: [
      { id: "dumbbell-bench-press", scheme: "3 x 10, paired with the row", reps: [10, 10, 10], note: "paired with the row" },
      { id: "dumbbell-bent-over-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-arnold-press", scheme: "3 x 10, paired with the curl", reps: [10, 10, 10], note: "paired with the curl" },
      { id: "dumbbell-hammer-curl", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-skull-crusher", scheme: "2 x 12", reps: [12, 12], note: "" },
    ],
  },
  {
    id: "20-minute-lower-body",
    name: "20-minute lower body",
    minutes: 20,
    equipment: "Dumbbells, bench",
    groups: ["Legs", "Glutes"],
    exercises: [
      { id: "dumbbell-goblet-squat", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-romanian-deadlift", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-step-up", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-squat-hold-calf-raise", scheme: "2 x 15", reps: [15, 15], note: "" },
    ],
  },
  {
    id: "15-minute-core-finisher",
    name: "15-minute core finisher",
    minutes: 15,
    equipment: "Floor",
    groups: ["Core"],
    exercises: [
      { id: "dead-bug", scheme: "3 x 10 each side", reps: [10, 10, 10], note: "", each: "side" },
      { id: "plank-shoulder-tap", scheme: "3 x 20", reps: [20, 20, 20], note: "" },
      { id: "bicycle-crunch-floor-touch", scheme: "3 x 20", reps: [20, 20, 20], note: "" },
      { id: "side-plank", scheme: "2 x 30 sec each side", reps: [30, 30], note: "", each: "side", seconds: true },
      { id: "hollow-rock", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "20-minute-bodyweight-sweat",
    name: "20-minute bodyweight sweat",
    minutes: 20,
    equipment: "None",
    groups: ["Chest", "Legs", "Core"],
    exercises: [
      { id: "squat-thrust", scheme: "4 rounds x 10", reps: [10, 10, 10, 10], note: "" },
      { id: "mountain-climber-and-dynamic-plank", scheme: "4 rounds x 30 sec", reps: [30, 30, 30, 30], note: "", seconds: true },
      { id: "bodyweight-squat", scheme: "4 rounds x 20", reps: [20, 20, 20, 20], note: "" },
      { id: "plank-jack", scheme: "4 rounds x 20", reps: [20, 20, 20, 20], note: "" },
      { id: "push-up-jack", scheme: "4 rounds x 10", reps: [10, 10, 10, 10], note: "" },
    ],
  },
  {
    id: "30-minute-heavy-basics",
    name: "30-minute heavy basics",
    minutes: 30,
    equipment: "Barbell, rack, bench",
    groups: ["Chest", "Back", "Legs"],
    exercises: [
      { id: "barbell-full-squat", scheme: "3 x 5", reps: [5, 5, 5], note: "" },
      { id: "barbell-bench-press", scheme: "3 x 5", reps: [5, 5, 5], note: "" },
      { id: "barbell-deadlift", scheme: "1 x 5", reps: [5], note: "" },
    ],
  },
  {
    id: "one-side-at-a-time",
    name: "One side at a time",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-bulgarian-split-squat", scheme: "3 x 8 each leg", reps: [8, 8, 8], note: "", each: "leg" },
      { id: "dumbbell-kroc-row", scheme: "3 x 10 each arm", reps: [10, 10, 10], note: "", each: "arm" },
      { id: "dumbbell-lying-one-arm-press", scheme: "3 x 10 each arm", reps: [10, 10, 10], note: "", each: "arm" },
      { id: "dumbbell-staggered-stance-romanian-deadlift", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-standing-single-arm-arnold-press", scheme: "3 x 10 each arm", reps: [10, 10, 10], note: "", each: "arm" },
      { id: "dumbbell-side-bend", scheme: "3 x 12 each side", reps: [12, 12, 12], note: "", each: "side" },
    ],
  },
  {
    id: "carries-and-grip",
    name: "Carries and grip",
    minutes: 35,
    equipment: "Dumbbells",
    groups: ["Back", "Shoulders", "Arms", "Legs", "Core"],
    exercises: [
      { id: "dumbbell-farmers-carry", scheme: "4 x 40 m", reps: [40, 40, 40, 40], note: "", meters: true },
      { id: "dumbbell-front-rack-carry", scheme: "3 x 30 m", reps: [30, 30, 30], note: "", meters: true },
      { id: "dumbbell-overhead-carry", scheme: "3 x 20 m", reps: [20, 20, 20], note: "", meters: true },
      { id: "dumbbell-goblet-squat", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-gorilla-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
    ],
  },
  {
    id: "athletic-power-with-dumbbells",
    name: "Athletic power with dumbbells",
    minutes: 35,
    equipment: "Dumbbells, plyo box",
    groups: ["Back", "Shoulders", "Legs", "Glutes"],
    exercises: [
      { id: "dumbbell-hang-clean", scheme: "4 x 5", reps: [5, 5, 5, 5], note: "" },
      { id: "dumbbell-push-jerk", scheme: "4 x 5", reps: [5, 5, 5, 5], note: "" },
      { id: "dumbbell-plyo-squat", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "burpee-jump-box", scheme: "3 x 8", reps: [8, 8, 8], note: "" },
      { id: "dumbbell-swing", scheme: "3 x 15", reps: [15, 15, 15], note: "" },
    ],
  },
  {
    id: "pyramid-10-8-6-4-2",
    name: "Pyramid 10-8-6-4-2",
    minutes: 45,
    equipment: "Dumbbells, bench",
    groups: ["Chest", "Back", "Legs"],
    exercises: [
      { id: "dumbbell-bench-press", scheme: "5 sets: 10, 8, 6, 4, 2", reps: [10, 8, 6, 4, 2], note: "" },
      { id: "dumbbell-bent-over-row", scheme: "5 sets: 10, 8, 6, 4, 2", reps: [10, 8, 6, 4, 2], note: "" },
      { id: "dumbbell-goblet-squat", scheme: "5 sets: 10, 8, 6, 4, 2", reps: [10, 8, 6, 4, 2], note: "" },
    ],
  },
  {
    id: "two-moves-in-one",
    name: "Two moves in one",
    minutes: 35,
    equipment: "Dumbbells, floor",
    groups: ["Chest", "Back", "Shoulders", "Arms", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-romanian-deadlift-to-bent-over-row", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-lunge-with-biceps-curl", scheme: "3 x 10 each leg", reps: [10, 10, 10], note: "", each: "leg" },
      { id: "dumbbell-standing-hammer-curl-to-press", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-thruster", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-glute-bridge-chest-press", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
      { id: "dumbbell-russian-twist-to-single-arm-press", scheme: "3 x 10 each side", reps: [10, 10, 10], note: "", each: "side" },
    ],
  },
  {
    id: "slow-and-joint-friendly",
    name: "Slow and joint-friendly",
    minutes: 35,
    equipment: "One light dumbbell",
    groups: ["Back", "Shoulders", "Legs", "Glutes", "Core"],
    exercises: [
      { id: "dumbbell-halo", scheme: "3 x 8 each way", reps: [8, 8, 8], note: "", each: "way" },
      { id: "dumbbell-cossack-squats", scheme: "3 x 6 each side", reps: [6, 6, 6], note: "", each: "side" },
      { id: "dumbbell-windmill", scheme: "3 x 6 each side", reps: [6, 6, 6], note: "", each: "side" },
      { id: "dumbbell-good-morning", scheme: "3 x 10", reps: [10, 10, 10], note: "" },
      { id: "dumbbell-goblet-split-squat", scheme: "3 x 8 each leg", reps: [8, 8, 8], note: "", each: "leg" },
      { id: "dumbbell-prone-w-raise", scheme: "3 x 12", reps: [12, 12, 12], note: "" },
    ],
  },
];

/** All ready-made workouts: the first 36, then each later batch (GYM-293.1 added 40; more batches are not decided). */
export const workoutIdeas: WorkoutIdea[] = [...firstWorkoutIdeas, ...batch1WorkoutIdeas];
