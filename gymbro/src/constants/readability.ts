/**
 * Readability rules for the theme (GYM-255): WCAG AA contrast for each colour pair the screens use, and the
 * smallest text and tap sizes. Pure functions with relative imports only, so the unit test
 * (readability.test.ts, run by scripts/check-a11y.py) can load them without the app.
 */
import { colors, layout, textSize, touchTarget, type } from './tokens';

export type Rgba = { r: number; g: number; b: number; a: number };

/** Reads #RGB, #RRGGBB or rgb()/rgba(). Throws on anything else, so a typo in the theme fails the test. */
export function parseColor(value: string): Rgba {
  const v = value.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 };
  }
  const fn = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(v);
  if (fn) return { r: +fn[1], g: +fn[2], b: +fn[3], a: fn[4] === undefined ? 1 : +fn[4] };
  throw new Error(`not a colour: ${value}`);
}

/** A see-through colour laid over an opaque one, as the screen shows it. */
export function over(top: string | Rgba, under: string | Rgba): Rgba {
  const t = typeof top === 'string' ? parseColor(top) : top;
  const u = typeof under === 'string' ? parseColor(under) : under;
  const mix = (a: number, b: number) => a * t.a + b * (1 - t.a);
  return { r: mix(t.r, u.r), g: mix(t.g, u.g), b: mix(t.b, u.b), a: 1 };
}

/** WCAG 2.x relative luminance. */
export function luminance(c: string | Rgba): number {
  const { r, g, b } = typeof c === 'string' ? parseColor(c) : c;
  const ch = (x: number) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

/** WCAG contrast ratio, from 1 (same colour) to 21 (black on white). */
export function contrast(fg: string | Rgba, bg: string | Rgba): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** body: normal text, 4.5:1. large: 18 px and up, or 14 px bold and up, 3:1. icon: graphics and icons, 3:1. */
export type PairKind = 'body' | 'large' | 'icon';
export const minimumContrast: Record<PairKind, number> = { body: 4.5, large: 3, icon: 3 };

export type ColourPair = { name: string; fg: string; bg: string; kind: PairKind };

const accentSoftOnBlack = over(colors.accentSoft, colors.background);
const accentSoftOnSurface = over(colors.accentSoft, colors.surface);
const hex = (c: Rgba) =>
  '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');

/** Every lettering and icon colour the screens put on a theme background. */
export const themePairs: ColourPair[] = [
  ...(['background', 'surface', 'surfaceRaised'] as const).flatMap((bg) => [
    { name: `text on ${bg}`, fg: colors.text, bg: colors[bg], kind: 'body' as const },
    { name: `textMuted on ${bg}`, fg: colors.textMuted, bg: colors[bg], kind: 'body' as const },
    { name: `textFaint on ${bg}`, fg: colors.textFaint, bg: colors[bg], kind: 'body' as const },
    { name: `accent text on ${bg}`, fg: colors.accent, bg: colors[bg], kind: 'body' as const },
    { name: `accentText on ${bg}`, fg: colors.accentText, bg: colors[bg], kind: 'body' as const },
    { name: `textMuted icon on ${bg}`, fg: colors.textMuted, bg: colors[bg], kind: 'icon' as const },
    { name: `accent icon on ${bg}`, fg: colors.accent, bg: colors[bg], kind: 'icon' as const },
  ]),
  { name: 'text on accentSoft (over background)', fg: colors.text, bg: hex(accentSoftOnBlack), kind: 'body' },
  { name: 'accent on accentSoft (over background)', fg: colors.accent, bg: hex(accentSoftOnBlack), kind: 'body' },
  { name: 'accentText on accentSoft (over background)', fg: colors.accentText, bg: hex(accentSoftOnBlack), kind: 'body' },
  { name: 'textMuted on accentSoft (over background)', fg: colors.textMuted, bg: hex(accentSoftOnBlack), kind: 'body' },
  { name: 'accentText on accentSoft (over surface)', fg: colors.accentText, bg: hex(accentSoftOnSurface), kind: 'body' },
  { name: 'onAccent (lettering) on accent', fg: colors.onAccent, bg: colors.accent, kind: 'body' },
  { name: 'onAccent icon on accent', fg: colors.onAccent, bg: colors.accent, kind: 'icon' },
  { name: 'text on scrim (over white)', fg: colors.text, bg: hex(over(colors.scrim, '#FFFFFF')), kind: 'large' },
];

export type Problem = { what: string; detail: string };

/** Every colour pair under its WCAG AA minimum. Empty when the theme passes. */
export function contrastProblems(pairs: ColourPair[] = themePairs): Problem[] {
  return pairs
    .map((p) => ({ p, ratio: contrast(p.fg, p.bg) }))
    .filter(({ p, ratio }) => ratio < minimumContrast[p.kind])
    .map(({ p, ratio }) => ({
      what: p.name,
      detail: `${ratio.toFixed(2)}:1, needs ${minimumContrast[p.kind]}:1 (${p.fg} on ${p.bg})`,
    }));
}

/** Styles in `type` that hold sentences (the rest are headings, labels and tags). */
export const sentenceStyles = ['body', 'bodyBold', 'small'] as const;

/** Text sizes and tap sizes under the floor. Empty when the theme passes. */
export function sizeProblems(): Problem[] {
  const out: Problem[] = [];
  if (textSize.body < 15) out.push({ what: 'textSize.body', detail: `${textSize.body} px, needs 15 px` });
  if (textSize.label < 12) out.push({ what: 'textSize.label', detail: `${textSize.label} px, needs 12 px` });
  for (const [name, style] of Object.entries(type)) {
    const floor = (sentenceStyles as readonly string[]).includes(name) ? textSize.body : textSize.label;
    if (style.fontSize < floor) out.push({ what: `type.${name}`, detail: `${style.fontSize} px, needs ${floor} px` });
  }
  if (touchTarget < 44) out.push({ what: 'touchTarget', detail: `${touchTarget} px, needs 44 px` });
  if (layout.bottomBarHeight < touchTarget) {
    out.push({ what: 'layout.bottomBarHeight', detail: `${layout.bottomBarHeight} px, under the ${touchTarget} px tap size` });
  }
  if (layout.topBarHeight < touchTarget) {
    out.push({ what: 'layout.topBarHeight', detail: `${layout.topBarHeight} px, under the ${touchTarget} px tap size` });
  }
  return out;
}
