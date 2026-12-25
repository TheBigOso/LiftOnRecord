/**
 * The small body picture on workout cards (GYM-929, #929; openGym site idea 15, approved by Ryan on 2026-12-11).
 * It uses the same original drawing as the muscle group pictures (GYM-236, scripts/make-group-pictures.py): a grey
 * body outline with every group the workout trains in orange, all on one body instead of one group per picture.
 * Chest and Core only show from the front and Back and Glutes only from the back, so a workout that has both kinds
 * gets the front and the back side by side; otherwise one view, the one that shows its groups.
 * Relative imports only: the node unit test compiles this file.
 */

export type BodyView = 'front' | 'back';
export type BodyArea = 'chest' | 'back' | 'shoulders' | 'upperarms' | 'forearms' | 'thighs' | 'calves' | 'glutes' | 'core';

const BODY = '#4A4A4A';
const LINE = '#2E2E2E';
const HI = '#FF7A1A';
const SHADE = '#B4500A';

/** The body areas each of the seven everyday muscle groups lights. Cardio and Stretching light none. */
export const groupAreas: Record<string, BodyArea[]> = {
  Chest: ['chest'],
  Back: ['back'],
  Shoulders: ['shoulders'],
  Arms: ['upperarms', 'forearms'],
  Legs: ['thighs', 'calves'],
  Glutes: ['glutes'],
  Core: ['core'],
};

const frontOnly = ['Chest', 'Core'];
const backOnly = ['Back', 'Glutes'];

/** Every body area the groups light, without repeats. */
export function areasFor(groups: string[]): BodyArea[] {
  return [...new Set(groups.flatMap((group) => groupAreas[group] ?? []))];
}

/** Which views to draw: front and back when the groups need both, else the one that shows them (front if none). */
export function viewsFor(groups: string[]): BodyView[] {
  const front = groups.some((group) => frontOnly.includes(group));
  const back = groups.some((group) => backOnly.includes(group));
  if (front && back) return ['front', 'back'];
  return back ? ['back'] : ['front'];
}

/** The areas a view can show: Chest and Core are hidden from the back, Back and Glutes from the front. */
export function visibleAreas(view: BodyView, areas: BodyArea[]): BodyArea[] {
  const hidden: BodyArea[] = view === 'front' ? ['back', 'glutes'] : ['chest', 'core'];
  return areas.filter((area) => !hidden.includes(area));
}

/** Every group in the list that some view actually shows lit (for the check: nothing trained goes missing). */
export function shownGroups(groups: string[]): string[] {
  const views = viewsFor(groups);
  return groups.filter((group) => {
    const areas = groupAreas[group];
    return areas !== undefined && areas.every((area) => views.some((view) => visibleAreas(view, [area]).length > 0));
  });
}

function limb(x1: number, y1: number, x2: number, y2: number, w: number, color: string): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

/** One standing body (the GYM-236 outline) as SVG, with the given areas in orange. */
export function bodySvg(view: BodyView, lit: BodyArea[]): string {
  const hi = new Set(visibleAreas(view, lit));
  const c = (area: BodyArea) => (hi.has(area) ? HI : BODY);
  const p: string[] = [];
  for (const s of [-1, 1]) {
    p.push(limb(50 + s * 7, 92, 50 + s * 9, 124, 12, c('thighs')));
    p.push(limb(50 + s * 9, 127, 50 + s * 9, 150, 9, c('calves')));
    p.push(`<ellipse cx="${50 + s * 10}" cy="154" rx="5" ry="2.6" fill="${BODY}"/>`);
  }
  for (const s of [-1, 1]) {
    p.push(limb(50 + s * 21, 40, 50 + s * 24, 63, 8, c('upperarms')));
    p.push(limb(50 + s * 24, 66, 50 + s * 26, 87, 6.5, c('forearms')));
    p.push(`<circle cx="${50 + s * 26.5}" cy="92" r="3.6" fill="${BODY}"/>`);
  }
  p.push(`<path d="M37 78 L63 78 L66 94 Q50 99 34 94 Z" fill="${BODY}"/>`);
  p.push(`<path d="M33 30 Q50 25 67 30 L69 36 Q66 58 62 81 L38 81 Q34 58 31 36 Z" fill="${BODY}"/>`);
  p.push(`<rect x="45.5" y="20" width="9" height="9" rx="3" fill="${BODY}"/>`);
  p.push(`<circle cx="50" cy="13" r="9" fill="${BODY}"/>`);
  for (const s of [-1, 1]) p.push(`<ellipse cx="${50 + s * 20}" cy="35" rx="7" ry="7.5" fill="${c('shoulders')}"/>`);
  if (view === 'front') {
    if (hi.has('chest')) {
      p.push(`<path d="M36 35 Q43 32 49 34.5 L49 47 Q42 50 35.5 45 Z" fill="${HI}"/>`);
      p.push(`<path d="M64 35 Q57 32 51 34.5 L51 47 Q58 50 64.5 45 Z" fill="${HI}"/>`);
    } else {
      p.push(`<path d="M37 46 Q43 49.5 49 47" stroke="${LINE}" stroke-width="1.4" fill="none"/>`);
      p.push(`<path d="M63 46 Q57 49.5 51 47" stroke="${LINE}" stroke-width="1.4" fill="none"/>`);
    }
    if (hi.has('core')) {
      p.push(`<rect x="42" y="51" width="16" height="27" rx="4.5" fill="${HI}"/>`);
      for (const y of [58, 65, 72]) p.push(`<line x1="43.5" y1="${y}" x2="56.5" y2="${y}" stroke="${SHADE}" stroke-width="1.2"/>`);
      p.push(`<line x1="50" y1="52.5" x2="50" y2="76.5" stroke="${SHADE}" stroke-width="1.2"/>`);
    }
  } else {
    p.push(`<line x1="50" y1="31" x2="50" y2="78" stroke="${LINE}" stroke-width="1.4"/>`);
    if (hi.has('back')) {
      p.push(`<path d="M37 31 Q50 28 63 31 L65.5 40 Q62 59 54 69 L46 69 Q38 59 34.5 40 Z" fill="${HI}"/>`);
      p.push(`<line x1="50" y1="31" x2="50" y2="68" stroke="${SHADE}" stroke-width="1.4"/>`);
    }
    if (hi.has('glutes')) for (const s of [-1, 1]) p.push(`<ellipse cx="${50 + s * 6.8}" cy="88" rx="7.2" ry="7.6" fill="${HI}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 100 168" width="100" height="168">${p.join('')}</svg>`;
}

/** The picture as a data address an Image can show, one per view. */
export function bodyPictureUris(groups: string[]): { view: BodyView; uri: string }[] {
  const lit = areasFor(groups);
  return viewsFor(groups).map((view) => ({ view, uri: `data:image/svg+xml;utf8,${encodeURIComponent(bodySvg(view, lit))}` }));
}
