/**
 * Lift On Record design tokens. One source of truth for colour, spacing, type and radius.
 * Values come from the approved mockup: black background, white text, bright orange highlight.
 */

import '@/global.css';

export const colors = {
  background: '#000000',
  surface: '#121212',
  surfaceRaised: '#1C1C1C',
  line: '#2B2B2B',
  text: '#FFFFFF',
  textMuted: '#A6A6A6',
  /**
   * The dimmest grey still readable (GYM-255): a day still to come, a value that does not apply.
   * 5.4 to 1 on the surface and 7 to 1 on the background, so it meets WCAG AA for body text.
   */
  textFaint: '#8A8A8A',
  accent: '#FF7A1A',
  accentSoft: 'rgba(255,122,26,0.12)',
  /** Orange text for a message on accentSoft (not tappable): lighter, so it reads on the dark tint. */
  accentText: '#FFA35C',
  /** The border of a card that came from the AI coach. */
  accentLine: 'rgba(255,122,26,0.55)',
  onAccent: '#000000',
  /** A finished set's check mark (GYM-354): 9 to 1 with the black tick on it, 7 to 1 on a raised card. */
  done: '#34C76A',
  /** An icon drawn on a photo tile (#262626): 3.3 to 1, the WCAG AA floor for an icon is 3 to 1. */
  iconOnTile: '#757575',
  scrim: 'rgba(0,0,0,0.6)',
  /** A bar that floats over the content, such as Home's Next bar: the surface, nearly solid. */
  surfaceFloating: 'rgba(18,18,18,0.96)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 10,
  lg: 12,
  full: 9999,
} as const;

/**
 * The mockup's two typefaces. Each weight is its own font file, so a style picks its weight
 * through the family name and never sets fontWeight (a weight on top would be faked by the phone).
 * The files are loaded once in src/app/_layout.tsx.
 */
export const fonts = {
  body: 'Barlow_400Regular',
  bodyMedium: 'Barlow_500Medium',
  bodySemiBold: 'Barlow_600SemiBold',
  bodyBold: 'Barlow_700Bold',
  displaySemiBold: 'BarlowCondensed_600SemiBold',
  displayBold: 'BarlowCondensed_700Bold',
} as const;

/**
 * Readability floor (GYM-255): body text, notes and messages are never under `body`;
 * short labels (a tab name, a badge, a column heading, a chart axis) are never under `label`.
 * scripts/check-a11y.py fails any screen that goes below them.
 */
export const textSize = {
  body: 15,
  label: 12,
} as const;

export const type = {
  /** The one biggest line on a screen, such as the heading of Home's main action (GYM-254). */
  hero: { fontSize: 32, fontFamily: fonts.displayBold, color: colors.text },
  title: { fontSize: 26, fontFamily: fonts.displayBold, color: colors.text },
  heading: { fontSize: 21, fontFamily: fonts.displaySemiBold, color: colors.text },
  body: { fontSize: 16, fontFamily: fonts.body, color: colors.text },
  bodyBold: { fontSize: 16, fontFamily: fonts.bodySemiBold, color: colors.text },
  small: { fontSize: textSize.body, fontFamily: fonts.body, color: colors.textMuted },
  label: { fontSize: 13, fontFamily: fonts.bodySemiBold, color: colors.textMuted },
  /** The words above a box to type in: read like body text, so never under the body floor. */
  fieldLabel: { fontSize: textSize.body, fontFamily: fonts.bodySemiBold, color: colors.textMuted },
  /** Short text on an orange badge or tag: bold, so it reads on the bright orange (8:1). */
  tag: { fontSize: textSize.label, fontFamily: fonts.bodyBold, color: colors.onAccent },
} as const;

/** Smallest height and width of anything that can be tapped (GYM-22). */
export const touchTarget = 44;

/**
 * hitSlop that grows a small control (an icon, a switch knob) to touchTarget on the phone.
 * The web ignores hitSlop, so a control that must pass on the web too sets minWidth and
 * minHeight to touchTarget instead (scripts/check-a11y.py measures the web box).
 */
export function hitSlopFor(size: number) {
  const pad = Math.max(0, Math.ceil((touchTarget - size) / 2));
  return { top: pad, bottom: pad, left: pad, right: pad };
}

/** Widths where the frame changes (GYM-02, from GYM-22 and the mockup boards). */
export const breakpoints = {
  /** Under this width: phone, with the bottom bar. */
  tablet: 600,
  /** Over this width: computer, with the side menu. Up to and including it: tablet, with the rail. */
  desktop: 1024,
  /** A window shorter than this has no room for the rail or the side menu and keeps the bottom bar. */
  railMinHeight: 500,
} as const;

export const layout = {
  bottomBarHeight: 64,
  railWidth: 88,
  sideMenuWidth: 264,
  menuPanelWidth: 320,
  topBarHeight: 56,
  /** The pinned set logger on the phone Workout screen (GYM-250). */
  logBarHeight: 62,
  /** Coach and Stats as a side sheet over a workout on tablet (GYM-251). */
  sideSheetWidth: 480,
  /** The same side sheet on a computer. */
  sideSheetWidthDesktop: 560,
} as const;
