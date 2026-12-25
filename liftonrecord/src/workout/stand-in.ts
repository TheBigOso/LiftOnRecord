/**
 * Stand-in content for the Workout screen until the server and the reviewed exercise guide exist.
 * Working muscles come from GYM-07 (per exercise, from the library), the steps from GYM-35, the
 * related exercises from GYM-54, comments from GYM-15 (videos moved to youtube.ts, GYM-56). Every line here is
 * sample wording, shown so the screen can be used and checked; none of it is a reviewed fact.
 */

import { exercisesIn, type Exercise } from '@/pick/library';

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
 * Easier, harder and similar exercises. Stand-in rule: neighbours in the same muscle group, A to Z.
 * The real links between exercises come from the catalog (GYM-54).
 */
export function relatedExercises(exercise: Exercise | undefined) {
  if (!exercise) return { easier: [], harder: [], similar: [] };
  const list = exercisesIn([exercise.group]).filter((item) => item.id !== exercise.id);
  const at = Math.max(0, exercisesIn([exercise.group]).findIndex((item) => item.id === exercise.id));
  const around = [...list.slice(at), ...list.slice(0, at)];
  return { easier: around.slice(0, 1), harder: around.slice(1, 2), similar: around.slice(2, 5) };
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
