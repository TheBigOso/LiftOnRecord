/**
 * GYM-33.2: in a chart of periods (sessions, days, weeks, months), the newest period is bright orange and the older
 * ones a quieter grey, so the eye lands on "now" first. Bars always run oldest to newest, left to right, so the newest
 * is the last bar. Kept apart from bar-chart.tsx (no React Native) so a node unit test can check it.
 */

export type BarTone = 'latest' | 'older';

/** The colour of the older bars and of their legend square: a quiet grey, above 3 to 1 against the card (#121212). */
export const olderBarColor = '#6B6B6B';

/**
 * The tone of each bar. Without the highlight every bar is orange ('latest'), as before. With it, only the last bar is
 * orange; a chart with one bar keeps it orange, since that one bar is the newest.
 */
export function barTones(count: number, highlightLatest: boolean): BarTone[] {
  return Array.from({ length: Math.max(0, count) }, (_, index) => (!highlightLatest || index === count - 1 ? 'latest' : 'older'));
}

/** True when the chart shows the orange-newest, grey-older split (two bars or more with the highlight on). */
export function showsLatestSplit(count: number, highlightLatest: boolean): boolean {
  return highlightLatest && count > 1;
}

/** What a screen reader says for a bar: its own words, plus "newest" on the highlighted one when the split shows. */
export function spokenWithTone(spoken: string, tone: BarTone, split: boolean): string {
  return split && tone === 'latest' ? `${spoken}, newest` : spoken;
}
