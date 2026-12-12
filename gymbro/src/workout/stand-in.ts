/**
 * Stand-in content for the Workout screen until the server and the reviewed exercise guide exist.
 * Working muscles come from GYM-07 (per exercise, from the library), the steps from GYM-35, the easier,
 * harder and Variations cards from the library files (GYM-907), comments from GYM-15 (videos moved to youtube.ts,
 * GYM-56). Every line here is sample wording, shown so the screen can be used and checked; none of it is a reviewed
 * fact.
 */

import { exerciseById, type Exercise } from '@/pick/library';

import { difficultyName, easierAndHarder, variationsOf, type VariationFacts, type VariationKind } from './variations';

/** Stand-in working muscles by everyday muscle group. The real list is per exercise (GYM-07). */
const musclesByGroup: Record<string, { main: string[]; helping: string[] }> = {
  Chest: { main: ['Pectoralis major'], helping: ['Front deltoid', 'Triceps'] },
  Back: { main: ['Latissimus dorsi', 'Rhomboids'], helping: ['Biceps', 'Rear deltoid'] },
  Shoulders: { main: ['Deltoids'], helping: ['Trapezius', 'Triceps'] },
  Arms: { main: ['Biceps', 'Triceps'], helping: ['Forearm flexors'] },
  Legs: { main: ['Quadriceps', 'Hamstrings'], helping: ['Calves', 'Adductors'] },
  Glutes: { main: ['Gluteus maximus'], helping: ['Hamstrings', 'Gluteus medius'] },
  Core: { main: ['Rectus abdominis'], helping: ['Obliques', 'Transverse abdominis'] },
};

export function workingMuscles(group: string | undefined) {
  return musclesByGroup[group ?? ''] ?? { main: ['Not listed yet'], helping: [] };
}

/** Sample steps with their time stamps. The reviewed steps come with GYM-35. */
export const sampleSteps: { at: number; text: string }[] = [
  { at: 0, text: 'Set up: feet planted, back braced, grip the weight.' },
  { at: 2, text: 'Move the weight through the full range under control.' },
  { at: 4, text: 'Return slowly to the start and breathe out at the hard part.' },
];
export const sampleMistake = 'Rushing the way back down.';
export const sampleSafety = 'Stop if anything hurts and ask a professional.';

export function timeText(seconds: number): string {
  return `0:${String(Math.floor(seconds)).padStart(2, '0')}`;
}

/**
 * Easier, harder and Variations of this (GYM-907). The rule is in variations.ts, the facts per exercise (main muscle,
 * equipment, difficulty) in src/data/exercise-variations.json from the library files. Easier and Harder are one
 * difficulty step from the exercise for the same main muscle; the Variations row leaves those two out.
 * The server catalog (GYM-54) and the hand-picked lists (GYM-45, GYM-62) replace or win over this later.
 */
let variationFacts: VariationFacts | null = null;
function facts(): VariationFacts {
  if (!variationFacts) variationFacts = require('@/data/exercise-variations.json') as VariationFacts;
  return variationFacts;
}

/** Hand-picked variations by exercise id (GYM-45, GYM-62). None are picked yet, so the rule fills every row. */
const handPicked: Record<string, readonly string[]> = {};

const variationOptions = {
  group: (id: string) => exerciseById(id)?.group,
  name: (id: string) => exerciseById(id)?.name ?? id,
  available: (id: string) => exerciseById(id) !== undefined,
  handPicked,
};

export type RelatedCard = { exercise: Exercise; kind: VariationKind; detail: string };
export type RelatedExercises = { easier: RelatedCard[]; harder: RelatedCard[]; variations: RelatedCard[] };

const relatedCache = new Map<string, RelatedExercises>();

/** The small line under a card's name: its equipment and difficulty, like "Dumbbell · Beginner". */
function detailOf(id: string): string {
  const row = facts().x[id];
  return row ? [facts().equipment[row[1]], difficultyName(row)].filter(Boolean).join(' · ') : '';
}

function card(id: string | undefined, kind: VariationKind): RelatedCard[] {
  const exercise = id ? exerciseById(id) : undefined;
  return exercise ? [{ exercise, kind, detail: detailOf(exercise.id) }] : [];
}

export function relatedExercises(exercise: Exercise | undefined): RelatedExercises {
  if (!exercise) return { easier: [], harder: [], variations: [] };
  const cached = relatedCache.get(exercise.id);
  if (cached) return cached;
  const steps = easierAndHarder(exercise.id, facts(), variationOptions);
  const variations = variationsOf(exercise.id, facts(), {
    ...variationOptions,
    exclude: [steps.easier, steps.harder].filter((id): id is string => Boolean(id)),
  }).flatMap(({ id, kind }) => card(id, kind));
  const related = { easier: card(steps.easier, 'Easier'), harder: card(steps.harder, 'Harder'), variations };
  relatedCache.set(exercise.id, related);
  return related;
}

export type Comment = {
  id: string;
  author: string;
  text: string;
  /** Minutes ago, smaller is newer. */
  minutesAgo: number;
  likes: number;
  mine?: boolean;
  /** Posted by Ryan's admin account as the App team: shows the orange App team badge (GYM-15.4). */
  appTeam?: boolean;
  /** The comment this one answers (parent_comment_id on the server, GYM-136). Shown under that comment. */
  replyTo?: string;
};

/** Stand-in comments, the same for every exercise until GYM-15 brings the real ones. */
export function standInComments(): Comment[] {
  return [
    { id: 'c1', author: 'LiftLarry#1024', text: 'Slowing down the way back made a big difference for me.', minutesAgo: 90, likes: 12 },
    { id: 'c2', author: 'IronAmy#3302', text: 'Lighter weight, full range. Felt it much more.', minutesAgo: 600, likes: 30 },
    { id: 'c3', author: 'GymJoe#0007', text: 'Anyone else do these at the end of the session?', minutesAgo: 20, likes: 2 },
    { id: 'team-1', author: 'TheBigOso#7777', text: 'Thanks for the tip. Lighter weight and the full range is how the animation shows it too.', minutesAgo: 300, likes: 4, appTeam: true, replyTo: 'c2' },
  ];
}

/** Stats ranges, opening on 90 days (GYM-60, CLAUDE.md). The wire diagram says eleven from 1 day to 5 years. */
export const statsRanges = ['1d', '7d', '14d', '30d', '60d', '90d', '180d', '275d', '1y', '2y', '5y'] as const;
export const rangeDays: Record<(typeof statsRanges)[number], number> = {
  '1d': 1,
  '7d': 7,
  '14d': 14,
  '30d': 30,
  '60d': 60,
  '90d': 90,
  '180d': 180,
  '275d': 275,
  '1y': 365,
  '2y': 730,
  '5y': 1825,
};

/** A YouTube link the box accepts. */
export function youTubeId(link: string): string | null {
  const clean = link.trim();
  const match =
    clean.match(/^(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/)([\w-]{11})/) ??
    clean.match(/^(?:https?:\/\/)?youtu\.be\/([\w-]{11})/);
  return match ? match[1] : null;
}
