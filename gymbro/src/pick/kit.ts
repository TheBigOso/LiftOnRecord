/**
 * Equipment types and the My gym list (GYM-910, issue #910). Plain logic with no app imports, so the unit test can
 * run it on its own. The data comes from src/data/exercise-kit.json, made by scripts/make-exercise-kit.py from the
 * equipment list of every exercise (the catalog's equipment_items).
 *
 * - Every exercise has one type (Barbell, Kettlebell, Resistance band and so on): the Equipment filter and every row.
 * - Every exercise has needs: kit it can't be done without. A need is one kit index, or a list when any one will do.
 * - My gym: the kit the person has turned off. An exercise is hidden when every choice of one of its needs is off.
 */

export type Need = number | number[];

export type KitData = {
  types: string[];
  kit: string[];
  ex: Record<string, [number, ...Need[]]>;
  otherReasons: Record<string, string>;
};

/** The exercise's type (an index into `types`), or `fallback` for an exercise the data doesn't know. */
export function typeOf(data: KitData, id: string, fallback: number): number {
  const entry = data.ex[id];
  return entry ? entry[0] : fallback;
}

/** The kit the exercise needs. Empty for a bodyweight exercise or one the data doesn't know. */
export function needsOf(data: KitData, id: string): Need[] {
  const entry = data.ex[id];
  return entry ? (entry.slice(1) as Need[]) : [];
}

/** True when the person can't do it: every choice of one of its needs is turned off in My gym. */
export function hiddenBy(needs: readonly Need[], missing: ReadonlySet<number>): boolean {
  if (missing.size === 0) return false;
  return needs.some((need) => (typeof need === 'number' ? missing.has(need) : need.every((choice) => missing.has(choice))));
}

/** The Equipment filter: no picks means every type; otherwise the exercise's type must be one of the picks. */
export function matchesTypes(type: number, picked: readonly number[]): boolean {
  return picked.length === 0 || picked.includes(type);
}

/** The types that appear in a list, in the data's order (the filter offers only these). */
export function typesIn(types: readonly number[], all: readonly string[]): number[] {
  const present = new Set(types);
  return all.map((_, index) => index).filter((index) => present.has(index));
}

/** Turns one kit item on (has it) or off (doesn't) and returns the new list of missing kit, sorted. */
export function toggleKit(missing: readonly number[], index: number, has: boolean): number[] {
  const next = new Set(missing);
  if (has) next.delete(index);
  else next.add(index);
  return [...next].sort((a, b) => a - b);
}

/** Reads a test address list like "6,7" into kit indexes, dropping anything that isn't a kit item. */
export function parseKitList(text: string | null | undefined, kitCount: number): number[] {
  if (!text) return [];
  const out = new Set<number>();
  for (const part of text.split(',')) {
    const value = Number(part.trim());
    if (Number.isInteger(value) && value >= 0 && value < kitCount) out.add(value);
  }
  return [...out].sort((a, b) => a - b);
}

/** Short words for the filter button: "All equipment", one name, or "Kettlebell + 2 more". */
export function filterLabel(picked: readonly number[], names: readonly string[]): string {
  if (picked.length === 0) return 'All equipment';
  const first = names[picked[0]] ?? '';
  return picked.length === 1 ? first : `${first} + ${picked.length - 1} more`;
}
