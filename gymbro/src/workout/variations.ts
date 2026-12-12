/**
 * Variations of this (GYM-907): other library exercises for the same main muscle, for when the usual one gets boring.
 * The rule, in order:
 *   1. same main muscle, same equipment, same difficulty;
 *   2. same main muscle, other equipment, same difficulty;
 *   3. same main muscle, one difficulty step easier or harder (same equipment first).
 * Inside each step the ones that share the most come first (other muscles, and words of the name), then A to Z.
 * Only when steps 1 to 3 find fewer than three does a last step fill the gap with exercises from the same everyday
 * muscle group, so every exercise shows at least three where the library has them.
 * Hand-picked lists (GYM-45, GYM-62) win when present: their entries come first and the rule fills the rest.
 * An exercise never lists itself, and no exercise is listed twice.
 *
 * The facts per exercise come from src/data/exercise-variations.json (scripts/make-variations.py). This file has no
 * path aliases so the unit test can compile it on its own.
 */

/** [difficulty 0 to 2, equipment index, target muscles (main first), helping muscles]. */
export type VariationRow = [number, number, number[], number[]];
export type VariationFacts = { muscles: string[]; equipment: string[]; x: Record<string, VariationRow> };

export type VariationKind = 'Same equipment' | 'Other equipment' | 'Easier' | 'Harder' | 'Same muscle group';
export type Variation = { id: string; kind: VariationKind };

export type VariationOptions = {
  /** The everyday muscle group of an exercise (Chest, Back and so on), for the last step. */
  group: (id: string) => string | undefined;
  /** The name shown, for the A to Z order. */
  name: (id: string) => string;
  /** Hand-picked variations by exercise (GYM-45, GYM-62). Empty until those lists exist. */
  handPicked?: Record<string, readonly string[]>;
  /** Exercises not to list, such as the Easier and Harder cards already shown. */
  exclude?: readonly string[];
  /** How many to return at most. Default 6. */
  limit?: number;
  /** Only exercises this returns true for (the ones the app can open). Default all. */
  available?: (id: string) => boolean;
};

export const variationLimit = 6;
/** The fewest the row shows when the library has them. */
export const variationMinimum = 3;

const difficultyNames = ['Beginner', 'Intermediate', 'Advanced'] as const;

export function difficultyName(row: VariationRow | undefined): string {
  return row ? difficultyNames[row[0]] ?? '' : '';
}

/** How a candidate relates to the exercise, or null when it is not a variation by steps 1 to 3. */
export function kindOf(base: VariationRow, other: VariationRow): VariationKind | null {
  if (base[2][0] !== other[2][0]) return null;
  const step = other[0] - base[0];
  if (step === 0) return base[1] === other[1] ? 'Same equipment' : 'Other equipment';
  if (step === -1) return 'Easier';
  if (step === 1) return 'Harder';
  return null;
}

const tierOf: Record<VariationKind, number> = {
  'Same equipment': 0,
  'Other equipment': 1,
  Easier: 2,
  Harder: 2,
  'Same muscle group': 3,
};

/** How much two exercises share beyond the main muscle: other target muscles count double, helping muscles once. */
export function sharedScore(base: VariationRow, other: VariationRow): number {
  const targets = new Set(base[2].slice(1));
  const helping = new Set(base[3]);
  let score = 0;
  for (const m of other[2].slice(1)) if (targets.has(m)) score += 2;
  for (const m of other[3]) if (helping.has(m)) score += 1;
  return score;
}

const collator = new Intl.Collator();

type Candidate = { id: string; kind: VariationKind; sameEquipment: boolean; score: number; words: number; name: string };

/** The words of a name, lower case, so "Barbell Bench Press" and "Dumbbell Bench Press" share two. */
function wordsOf(name: string): Set<string> {
  return new Set(name.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1));
}

/** How many words of the exercise's name the other name has. */
export function sharedWords(base: Set<string>, name: string): number {
  let count = 0;
  for (const word of wordsOf(name)) if (base.has(word)) count += 1;
  return count;
}

function compare(a: Candidate, b: Candidate): number {
  return (
    tierOf[a.kind] - tierOf[b.kind] ||
    Number(b.sameEquipment) - Number(a.sameEquipment) ||
    b.score + b.words - (a.score + a.words) ||
    b.score - a.score ||
    collator.compare(a.name, b.name) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/** Every variation by steps 1 to 3, best first, before any limit. */
export function rankedVariations(id: string, facts: VariationFacts, options: VariationOptions): Variation[] {
  const base = facts.x[id];
  if (!base) return [];
  const available = options.available ?? (() => true);
  const words = wordsOf(options.name(id));
  const out: Candidate[] = [];
  for (const other of Object.keys(facts.x)) {
    if (other === id || !available(other)) continue;
    const row = facts.x[other];
    const kind = kindOf(base, row);
    if (!kind) continue;
    const name = options.name(other);
    out.push({ id: other, kind, sameEquipment: row[1] === base[1], score: sharedScore(base, row), words: sharedWords(words, name), name });
  }
  return out.sort(compare).map(({ id: found, kind }) => ({ id: found, kind }));
}

/** The last step: same everyday muscle group, closest difficulty, then the most muscles shared. */
function sameGroup(id: string, facts: VariationFacts, options: VariationOptions, skip: Set<string>): Variation[] {
  const base = facts.x[id];
  const group = options.group(id);
  if (!base || !group) return [];
  const available = options.available ?? (() => true);
  const words = wordsOf(options.name(id));
  const out: (Candidate & { gap: number; mainShared: boolean })[] = [];
  for (const other of Object.keys(facts.x)) {
    if (other === id || skip.has(other) || !available(other) || options.group(other) !== group) continue;
    const row = facts.x[other];
    out.push({
      id: other,
      kind: 'Same muscle group',
      sameEquipment: row[1] === base[1],
      score: sharedScore(base, row),
      words: sharedWords(words, options.name(other)),
      name: options.name(other),
      gap: Math.abs(row[0] - base[0]),
      mainShared: row[2].includes(base[2][0]) || row[3].includes(base[2][0]),
    });
  }
  return out
    .sort((a, b) => Number(b.mainShared) - Number(a.mainShared) || a.gap - b.gap || compare(a, b))
    .map(({ id: found, kind }) => ({ id: found, kind }));
}

/** The Variations row for one exercise. */
export function variationsOf(id: string, facts: VariationFacts, options: VariationOptions): Variation[] {
  const base = facts.x[id];
  if (!base) return [];
  const limit = options.limit ?? variationLimit;
  const available = options.available ?? (() => true);
  const skip = new Set<string>([id, ...(options.exclude ?? [])]);
  const out: Variation[] = [];
  const add = (variation: Variation) => {
    if (out.length >= limit || skip.has(variation.id)) return;
    skip.add(variation.id);
    out.push(variation);
  };
  for (const picked of options.handPicked?.[id] ?? []) {
    const row = facts.x[picked];
    if (!row || !available(picked)) continue;
    add({ id: picked, kind: kindOf(base, row) ?? 'Same muscle group' });
  }
  for (const variation of rankedVariations(id, facts, options)) add(variation);
  if (out.length < Math.min(variationMinimum, limit)) {
    const room = Math.min(variationMinimum, limit);
    for (const variation of sameGroup(id, facts, options, skip)) {
      if (out.length >= room) break;
      add(variation);
    }
  }
  return out;
}

/** The first one step easier and the first one step harder (same main muscle, same equipment first), or undefined. */
export function easierAndHarder(id: string, facts: VariationFacts, options: VariationOptions): { easier?: string; harder?: string } {
  const ranked = rankedVariations(id, facts, options);
  return { easier: ranked.find((v) => v.kind === 'Easier')?.id, harder: ranked.find((v) => v.kind === 'Harder')?.id };
}
