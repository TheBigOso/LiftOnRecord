/**
 * How big the exercises on Pick exercises are (GYM-448). Chosen in Workout settings and kept on the device.
 * Small is how the list has always looked, and what everyone starts with.
 */

export const listSizes = [
  { key: 'thin', label: 'Thin', about: 'Only the names, so the most exercises fit.' },
  { key: 'small', label: 'Small', about: 'A small picture beside the name.' },
  { key: 'medium', label: 'Medium', about: 'A bigger picture beside the name.' },
  { key: 'large', label: 'Large', about: 'The biggest picture beside the name.' },
  { key: 'tiles', label: 'Tiles', about: 'Picture tiles side by side, with the name on each tile.' },
] as const;

export type ListSize = (typeof listSizes)[number]['key'];

/** The size to use for what is kept on the device: anything this build does not know becomes small. */
export function listSizeFor(kept: string | undefined): ListSize {
  return listSizes.find((size) => size.key === kept)?.key ?? 'small';
}

/** The side of the square picture in a row. A narrow phone gets a smaller large picture, so the name keeps its room. */
export function pictureSide(size: 'small' | 'medium' | 'large', screenWidth: number): number {
  if (size === 'small') return 64;
  if (size === 'medium') return 104;
  return Math.min(160, Math.round(screenWidth * 0.41));
}

/** A list cut into lines of `across` tiles, left to right. */
export function tileLines<T>(list: readonly T[], across: number): T[][] {
  const lines: T[][] = [];
  for (let at = 0; at < list.length; at += across) lines.push(list.slice(at, at + across));
  return lines;
}
