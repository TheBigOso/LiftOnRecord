/**
 * Leaderboard rules and STAND-IN lifters (GYM-21, GYM-68, GYM-148, GYM-149, GYM-191).
 * No server exists yet. The lifters below are made up, and their lifts are made by a seeded
 * random number generator so every run shows the same numbers. The ranking call (GYM-68.1) replaces
 * `standInLifters`, `liftsFor` and `rank`: on the server, ranks are worked out the same for everyone,
 * and a Free account gets no rows at all (GYM-150).
 */

import { exerciseById, type Exercise } from '@/pick/library';

import { classFor } from './my-class';

/** The eleven time range stops, the same as Stats and the Exercise page (GYM-65). No All time stop. */
export const ranges = [
  { key: '1d', short: '1d', label: '1 day', days: 1 },
  { key: '7d', short: '7d', label: '7 days', days: 7 },
  { key: '30d', short: '30d', label: '30 days', days: 30 },
  { key: '90d', short: '90d', label: '90 days', days: 90 },
  { key: '180d', short: '180d', label: '180 days', days: 180 },
  { key: '275d', short: '275d', label: '275 days', days: 275 },
  { key: '1y', short: '1y', label: '1 year', days: 365 },
  { key: '2y', short: '2y', label: '2 years', days: 730 },
  { key: '3y', short: '3y', label: '3 years', days: 1095 },
  { key: '4y', short: '4y', label: '4 years', days: 1460 },
  { key: '5y', short: '5y', label: '5 years', days: 1825 },
] as const;

/** Every board opens on the last 90 days (CLAUDE.md, GYM-68). */
export const openingRange = 3;

/** Weight classes, 100 lb to 500 lb in 10 lb steps, each named by its top weight (GYM-68, GYM-71). */
export const weightClasses: number[] = Array.from({ length: 41 }, (_, index) => 100 + index * 10);

export { classFor } from './my-class';

/** Ten age groups by decade, under 20 up to 100 and over (GYM-148). */
export const ageGroups = [
  { key: 'u20', label: 'Under 20', min: 0, max: 19 },
  { key: '20s', label: '20 to 29', min: 20, max: 29 },
  { key: '30s', label: '30 to 39', min: 30, max: 39 },
  { key: '40s', label: '40 to 49', min: 40, max: 49 },
  { key: '50s', label: '50 to 59', min: 50, max: 59 },
  { key: '60s', label: '60 to 69', min: 60, max: 69 },
  { key: '70s', label: '70 to 79', min: 70, max: 79 },
  { key: '80s', label: '80 to 89', min: 80, max: 89 },
  { key: '90s', label: '90 to 99', min: 90, max: 99 },
  { key: '100', label: '100 and over', min: 100, max: 999 },
] as const;

export type Scope = 'friends' | 'world';
export type SortColumn = 'moved' | 'ratio';
export type SortDirection = 'desc' | 'asc';

export type Lift = { daysAgo: number; weight: number; reps: number; sets: number; held?: boolean };

export type Lifter = {
  id: string;
  name: string;
  friend: boolean;
  bodyWeight: number;
  /** Empty in Profile means left out of the age groups (GYM-148). */
  birthYear: number | null;
  /** "Show me to the whole world" (GYM-46). */
  world: boolean;
  /** "Show me in weight class rankings" (GYM-46). */
  inClasses: boolean;
  /** "Show my lift ÷ body weight" turned off (GYM-46): others see a dash. */
  hidesRatio: boolean;
  /** Strength multiplier for the made-up lifts. */
  strength: number;
};

/** STAND-IN: the signed in person. Name comes from the session. */
export const standInMe: Lifter = {
  id: 'me',
  name: 'You',
  friend: true,
  bodyWeight: 196,
  birthYear: 1990,
  world: false,
  inClasses: false,
  hidesRatio: false,
  strength: 1,
};

/** STAND-IN: made-up lifters, friends and the world. */
export const standInLifters: Lifter[] = [
  ['IronMaya#2041', true, 142, 1994, true, true, false, 0.85],
  ['DeadliftDan#0099', true, 228, 1987, true, true, false, 1.3],
  ['SquatQueen#5150', true, 165, 1998, true, true, true, 1.05],
  ['BenchBro#1212', true, 205, 1992, false, false, false, 1.15],
  ['KettleKai#3030', true, 188, 2001, true, true, false, 0.95],
  ['LiftLuis#7410', true, 199, 1979, true, false, true, 1.0],
  ['GymRat#4444', false, 176, 1996, true, true, false, 0.9],
  ['PowerPam#8080', false, 151, 1985, true, true, false, 0.95],
  ['TitanTom#0001', false, 262, 1990, true, true, false, 1.45],
  ['CurlKing#6262', false, 183, 2004, true, true, true, 0.8],
  ['ChalkChloe#1717', false, 134, 1999, true, true, false, 0.9],
  ['RackRoss#2323', false, 210, 1975, true, true, false, 1.1],
  ['PlatePriya#9898', false, 158, 1991, true, false, false, 0.9],
  ['BarbellBen#3131', false, 194, 1983, true, true, false, 1.2],
  ['GoldenGus#6060', false, 214, 1958, true, true, false, 0.85],
  ['SpotterSam#1414', false, 171, null, true, true, false, 0.95],
  ['LegDayLena#5555', false, 147, 2008, true, true, false, 0.75],
  ['HeavyHank#7272', false, 305, 1969, true, true, true, 1.35],
  ['FitFiona#8181', false, 128, 1993, true, true, false, 0.8],
  ['GripGrace#2525', false, 189, 1988, true, true, false, 1.05],
  ['MightyMo#3636', false, 202, 1997, true, false, false, 1.1],
  ['SteadySue#4747', false, 163, 1950, true, true, false, 0.7],
].map(([name, friend, bodyWeight, birthYear, world, inClasses, hidesRatio, strength], index) => ({
  id: `l${index}`,
  name: name as string,
  friend: friend as boolean,
  bodyWeight: bodyWeight as number,
  birthYear: birthYear as number | null,
  world: world as boolean,
  inClasses: inClasses as boolean,
  hidesRatio: hidesRatio as boolean,
  strength: strength as number,
}));

/**
 * STAND-IN: the exercises "All exercises" adds together. On the server it is every exercise logged;
 * here the made-up lifters only have lifts on these.
 */
export const allExercisesPool = [
  'barbell-bench-press',
  'barbell-full-squat',
  'barbell-deadlift',
  'dumbbell-bench-press',
  'pull-up',
  'push-up',
  'dumbbell-lateral-raise',
  'dumbbell-biceps-curl',
];

/** Load as a share of body weight, by exercise, then by equipment for the rest of the library. */
const loadShare: Record<string, number> = {
  'barbell-bench-press': 0.9,
  'barbell-full-squat': 1.2,
  'barbell-deadlift': 1.45,
  'dumbbell-bench-press': 0.35,
  'dumbbell-lateral-raise': 0.12,
  'dumbbell-biceps-curl': 0.18,
};
const equipmentShare = [0.8, 0.3, 0.5, 0.7, 1, 0.4];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A small seeded random number generator (mulberry32), so the stand-in is the same every run. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const liftCache = new Map<string, Lift[]>();

/** STAND-IN: one lifter's lifts on one exercise. */
export function liftsFor(lifter: Lifter, exerciseId: string): Lift[] {
  const key = `${lifter.id}|${exerciseId}`;
  const cached = liftCache.get(key);
  if (cached) return cached;
  const random = seeded(hash(key));
  const exercise: Exercise | undefined = exerciseById(exerciseId);
  const bodyweightOnly = exercise?.equipment === 4;
  const share = loadShare[exerciseId] ?? equipmentShare[Math.min(exercise?.equipment ?? 5, 5)];
  const lifts: Lift[] = [];
  // About one lifter in five never does a given exercise. The signed in person does them all.
  if (lifter.id === 'me' || random() > 0.2) {
    const count = 4 + Math.floor(random() * 11);
    const days = new Set<number>();
    if (random() < 0.35) days.add(0);
    while (days.size < count) days.add(Math.floor(random() * random() * 1800));
    for (const daysAgo of days) {
      const load = bodyweightOnly ? lifter.bodyWeight : lifter.bodyWeight * share * lifter.strength * (0.82 + random() * 0.22);
      lifts.push({
        daysAgo,
        weight: bodyweightOnly ? lifter.bodyWeight : Math.max(5, Math.round(load / 5) * 5),
        reps: 3 + Math.floor(random() * 10),
        sets: 3 + Math.floor(random() * 3),
      });
    }
  }
  // STAND-IN: one lift of the signed in person is held for review (more than 20 lb over the old best, GYM-21, GYM-149).
  if (lifter.id === 'me' && exerciseId === 'barbell-bench-press') {
    const best = Math.max(0, ...lifts.map((lift) => lift.weight));
    lifts.push({ daysAgo: 2, weight: best + 25, reps: 3, sets: 1, held: true });
  }
  liftCache.set(key, lifts);
  return lifts;
}

export type Choices = {
  scope: Scope;
  /** 'all' or the key of one age group. World only. */
  ageGroup: string;
  /** 'all' or an exercise id. */
  exercise: string;
  rangeIndex: number;
  /** Ticked weight classes by top weight. Empty is everyone, whatever they weigh. */
  classes: number[];
  sort: SortColumn;
  direction: SortDirection;
};

export type MyPrivacy = { world: boolean; inClasses: boolean; showRatio: boolean };

export type RankedRow = {
  rank: number;
  id: string;
  name: string;
  isMe: boolean;
  bestWeight: number;
  bestReps: number;
  moved: number;
  /** null on All exercises. 'hidden' when the lifter keeps the ratio private. */
  ratio: number | 'hidden' | null;
};

export type Ranking = {
  rows: RankedRow[];
  /** The signed in person's held lifts in these choices. Only the owner sees this (GYM-149). */
  myHeld: number;
  /** The sort in use. On All exercises it is always weight moved (GYM-191). */
  sort: SortColumn;
};

function ageGroupOf(birthYear: number | null, year: number) {
  if (birthYear == null) return undefined;
  const age = year - birthYear;
  return ageGroups.find((group) => age >= group.min && age <= group.max)?.key;
}

/** STAND-IN for the ranking call (GYM-68.1): who is in, their numbers, and the order. */
export function rank(choices: Choices, privacy: MyPrivacy, myName: string, year = new Date().getFullYear()): Ranking {
  const me: Lifter = { ...standInMe, name: myName, world: privacy.world, inClasses: privacy.inClasses, hidesRatio: !privacy.showRatio };
  const days = ranges[choices.rangeIndex]?.days ?? 90;
  const exercises = choices.exercise === 'all' ? allExercisesPool : [choices.exercise];
  const sort: SortColumn = choices.exercise === 'all' ? 'moved' : choices.sort;

  // Friends ranks against friends only; World against everyone who shares their lifts. You always see your own row.
  let pool = standInLifters.filter((lifter) => (choices.scope === 'friends' ? lifter.friend : lifter.world));
  pool = [me, ...pool];
  if (choices.scope === 'world' && choices.ageGroup !== 'all') {
    pool = pool.filter((lifter) => ageGroupOf(lifter.birthYear, year) === choices.ageGroup);
  }
  if (choices.classes.length > 0) {
    // You always see your own row and ratio (Ryan, 2026-12-07), whatever your own weight class switch says.
    pool = pool.filter((lifter) => lifter.id === 'me' || (lifter.inClasses && choices.classes.includes(classFor(lifter.bodyWeight))));
  }

  let myHeld = 0;
  const rows: RankedRow[] = [];
  for (const lifter of pool) {
    let moved = 0;
    let bestWeight = 0;
    let bestReps = 0;
    for (const id of exercises) {
      for (const lift of liftsFor(lifter, id)) {
        if (lift.daysAgo >= days) continue;
        if (lift.held) {
          if (lifter.id === 'me') myHeld += 1;
          continue;
        }
        moved += lift.weight * lift.reps * lift.sets;
        if (lift.weight > bestWeight || (lift.weight === bestWeight && lift.reps > bestReps)) {
          bestWeight = lift.weight;
          bestReps = lift.reps;
        }
      }
    }
    // People who did not lift in the range drop out.
    if (moved === 0) continue;
    const isMe = lifter.id === 'me';
    const ratio = choices.exercise === 'all' ? null : !isMe && lifter.hidesRatio ? 'hidden' : Math.round((bestWeight / lifter.bodyWeight) * 100) / 100;
    rows.push({ rank: 0, id: lifter.id, name: lifter.name, isMe, bestWeight, bestReps, moved, ratio });
  }

  const flip = choices.direction === 'asc' ? -1 : 1;
  rows.sort((a, b) => {
    if (sort === 'ratio') {
      // Lifters who hide their ratio go at the bottom of the list, whichever way it is sorted (GYM-191).
      const ah = typeof a.ratio !== 'number';
      const bh = typeof b.ratio !== 'number';
      if (ah !== bh) return ah ? 1 : -1;
      if (!ah && !bh && a.ratio !== b.ratio) return flip * ((b.ratio as number) - (a.ratio as number));
      if (a.moved !== b.moved) return b.moved - a.moved;
    } else if (a.moved !== b.moved) {
      return flip * (b.moved - a.moved);
    }
    return a.name.localeCompare(b.name);
  });
  rows.forEach((row, index) => {
    row.rank = index + 1;
  });
  return { rows, myHeld, sort };
}

/** "1,234". */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

/** "190, 200 and 210 lb". */
export function classesText(classes: number[]): string {
  const sorted = [...classes].sort((a, b) => a - b);
  if (sorted.length === 0) return 'Everyone, all weights';
  if (sorted.length === 1) return `${sorted[0]} lb`;
  if (sorted.length === weightClasses.length) return 'Every class, 100 to 500 lb';
  return `${sorted.slice(0, -1).join(', ')} and ${sorted[sorted.length - 1]} lb`;
}

/** The name of an exercise, or All exercises. */
export function exerciseName(id: string): string {
  if (id === 'all') return 'All exercises';
  return exerciseById(id)?.name ?? id;
}

/** The plain words sentence under the list (GYM-68, GYM-148, GYM-191). */
export function summarySentence(choices: Choices, sort: SortColumn, privacy: MyPrivacy): string {
  const who =
    choices.scope === 'friends'
      ? 'you and your friends'
      : choices.ageGroup === 'all'
        ? 'everyone in the world who shares their lifts'
        : `everyone in the world aged ${ageGroups.find((group) => group.key === choices.ageGroup)?.label.toLowerCase() ?? ''} who shares their lifts`;
  const what = choices.exercise === 'all' ? 'all exercises added together' : exerciseName(choices.exercise);
  const classes = choices.classes.length === 0 ? 'whatever they weigh' : `in the ${classesText(choices.classes)} ${choices.classes.length === 1 ? 'class' : 'classes'}`;
  const range = ranges[choices.rangeIndex]?.label ?? '90 days';
  const column = sort === 'moved' ? 'weight moved' : 'best set divided by body weight';
  const order = choices.direction === 'desc' ? 'highest first' : 'lowest first';
  const parts = [
    `Comparing ${who}, ${classes}, on ${what} over the last ${range}, sorted by ${column}, ${order}.`,
    'Weight moved is weight times reps times sets. A lift more than 20 lb over a lifter’s previous best is left out until it is reviewed.',
  ];
  if (choices.exercise === 'all') parts.push('The body weight column shows when one exercise is picked.');
  parts.push(
    privacy.world
      ? 'Everyone can see your name, tag and how much you lifted.'
      : 'Only you see your row.'
  );
  if (!privacy.showRatio) parts.push('Others see a dash for your ratio.');
  return parts.join(' ');
}
