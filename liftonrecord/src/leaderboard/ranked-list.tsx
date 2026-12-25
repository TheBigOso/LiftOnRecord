/**
 * The ranked list (GYM-68, GYM-191, GYM-149): rank, lifter, best set, weight moved and best set divided by body weight.
 * Both column headings sort; tapping the one in use flips the order. The ratio column is hidden on All exercises.
 * The person's own row is highlighted, and a held lift shows "Pending review" to its owner only.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

import { shared } from './controls';
import { formatNumber, type Ranking, type SortColumn, type SortDirection } from './data';

const LB_PER_KG = 2.20462;

function displayWeight(lb: number, units: 'lb' | 'kg'): number {
  return units === 'kg' ? Math.round((lb / LB_PER_KG) * 10) / 10 : lb;
}

function displayMoved(lb: number, units: 'lb' | 'kg'): number {
  return units === 'kg' ? Math.round(lb / LB_PER_KG) : lb;
}

export function RankedList({
  ranking,
  showRatio,
  direction,
  units = 'lb',
  onHeading,
}: {
  ranking: Ranking;
  showRatio: boolean;
  direction: SortDirection;
  units?: 'lb' | 'kg';
  onHeading: (column: SortColumn) => void;
}) {
  const heldLabel = ranking.myHeld === 1 ? 'Pending review: 1 lift held' : `Pending review: ${ranking.myHeld} lifts held`;
  const meInList = ranking.rows.some((row) => row.isMe);
  return (
    <View style={styles.wrap} testID="ranked-list">
      <View style={styles.headRow}>
        <Text style={[styles.rankCol, type.label]}>#</Text>
        <Text style={[styles.lifterCol, type.label]}>Lifter</Text>
        <Heading column="moved" label={`Weight moved (${units})`} sort={ranking.sort} direction={direction} onPress={onHeading} wide />
        {showRatio ? <Heading column="ratio" label="÷ body weight" sort={ranking.sort} direction={direction} onPress={onHeading} /> : null}
      </View>
      {ranking.rows.length === 0 ? (
        <Text accessibilityLiveRegion="polite" style={styles.none} testID="nothing-to-show">
          No one matches these choices. Try a longer time range or clear the weight class.
        </Text>
      ) : (
        ranking.rows.map((row) => {
          const bestWeight = displayWeight(row.bestWeight, units);
          const moved = displayMoved(row.moved, units);
          return (
            <View
              key={row.id}
              testID={row.isMe ? 'rank-row-me' : `rank-row-${row.id}`}
              accessibilityLabel={`Rank ${row.rank}, ${row.name}${row.isMe ? ', you' : ''}. Best set ${bestWeight} ${units} for ${row.bestReps}. Weight moved ${formatNumber(moved)} ${units}.${
                showRatio ? ` Best set divided by body weight ${typeof row.ratio === 'number' ? row.ratio.toFixed(2) : 'hidden'}.` : ''
              }`}
              style={[styles.row, row.isMe && styles.rowMe]}>
              <Text style={[styles.rankCol, styles.rank, row.isMe && styles.accent]} testID="rank-number">
                {row.rank}
              </Text>
              <View style={styles.lifterCol}>
                <Text numberOfLines={2} style={type.bodyBold} testID="rank-name">
                  {row.name}
                  {row.isMe ? ' (you)' : ''}
                </Text>
                <Text numberOfLines={1} style={type.small} testID="rank-best">
                  Best set {bestWeight} {units} × {row.bestReps}
                </Text>
                {row.isMe && ranking.myHeld > 0 ? (
                  <Text style={styles.pending} testID="pending-review">
                    {heldLabel}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.movedCol, styles.number]} testID="rank-moved">
                {formatNumber(moved)}
              </Text>
              {showRatio ? (
                <Text style={[styles.ratioCol, styles.number]} testID="rank-ratio">
                  {typeof row.ratio === 'number' ? row.ratio.toFixed(2) : '-'}
                </Text>
              ) : null}
            </View>
          );
        })
      )}
      {!meInList && ranking.myHeld > 0 ? (
        <Text style={styles.pending} testID="pending-review">
          {heldLabel}. Held lifts are left out of the ranks until the app team reviews them.
        </Text>
      ) : null}
    </View>
  );
}

function Heading({
  column,
  label,
  sort,
  direction,
  onPress,
  wide,
}: {
  column: SortColumn;
  label: string;
  sort: SortColumn;
  direction: SortDirection;
  onPress: (column: SortColumn) => void;
  wide?: boolean;
}) {
  const on = sort === column;
  const order = direction === 'desc' ? 'highest first' : 'lowest first';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Sort by ${column === 'moved' ? 'weight moved' : 'best set divided by body weight'}${on ? `, sorted now, ${order}` : ''}`}
      accessibilityState={{ selected: on }}
      aria-pressed={on}
      testID={`sort-${column}`}
      onPress={() => onPress(column)}
      style={({ pressed }) => [wide ? styles.movedCol : styles.ratioCol, styles.heading, pressed && shared.pressed]}>
      <Text style={[styles.headingText, on && styles.accent]}>
        {label}
        {on ? (direction === 'desc' ? ' ▼' : ' ▲') : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  headRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, paddingHorizontal: spacing.sm, paddingBottom: spacing.xs, borderBottomWidth: 1, borderBottomColor: colors.line },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 60,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowMe: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  rankCol: { width: 30 },
  lifterCol: { flex: 1, minWidth: 0 },
  movedCol: { width: 84, alignItems: 'flex-end' },
  ratioCol: { width: 62, alignItems: 'flex-end' },
  rank: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text },
  number: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text, textAlign: 'right' },
  accent: { color: colors.accent },
  heading: { minHeight: touchTarget, justifyContent: 'flex-end', paddingVertical: spacing.xs, borderRadius: radius.sm },
  headingText: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.textMuted, textAlign: 'right' },
  pending: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
    fontFamily: fonts.bodyBold,
    fontSize: textSize.body,
    color: '#FFA35C',
  },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, padding: spacing.md },
});
