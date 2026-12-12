/**
 * Last 10 sessions, inside Your stats on the Exercise page (GYM-913): a curve of the top set over the newest sessions
 * of this exercise (its reps for a bodyweight exercise), then the sessions themselves, newest first, each with its
 * day, sets and top set. Always the newest 10, whatever the time range above. Drawn with plain views, like the
 * Stats charts (src/stats/bar-chart.tsx).
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, textSize, type } from '@/constants/theme';
import { todayKey } from '@/home/calendar';

import { curveSummary, lastSessions } from './last-sessions';
import { numberText, type Session } from './your-stats';

const HEIGHT = 96;
const TOP = 22;
const DOT = 8;

export function LastSessions({ sessions, units }: { sessions: Session[]; units: 'lb' | 'kg' }) {
  const [width, setWidth] = useState(0);
  const last = lastSessions(sessions, units, todayKey());
  if (last.rows.length === 0) return null;
  const values = last.curve.map((row) => row.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const column = width / last.curve.length;
  // The lowest session sits near the bottom and the highest at the top; equal values sit in the middle.
  const y = (value: number) => (max === min ? (TOP + HEIGHT) / 2 : HEIGHT - 6 - ((value - min) / (max - min)) * (HEIGHT - 6 - TOP));
  const points = last.curve.map((row, index) => ({ key: row.key, x: column * (index + 0.5), y: y(row.value), row }));
  const what = last.bodyweight ? 'reps in the top set (bodyweight)' : `top weight (${units})`;
  const n = last.rows.length;
  const summary = curveSummary(last, units);

  return (
    <View style={styles.wrap} testID="last-sessions">
      <Text accessibilityRole="header" style={type.bodyBold}>
        {n === 1 ? 'Last session' : `Last ${n} sessions`}
      </Text>
      <Text style={type.small} testID="last-sessions-legend">
        Line: {what}, the newest in white
        {last.curve.length === 1 ? '. Do it again to see the curve.' : ''}
      </Text>
      <View accessible role="img" aria-label={summary} accessibilityLabel={summary} testID="last-sessions-curve">
        <View style={styles.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {width > 0
            ? points.slice(1).map((point, index) => {
                const from = points[index];
                const dx = point.x - from.x;
                const dy = point.y - from.y;
                const length = Math.sqrt(dx * dx + dy * dy);
                return (
                  <View
                    key={`seg-${point.key}`}
                    pointerEvents="none"
                    style={[
                      styles.segment,
                      { width: length, left: (from.x + point.x) / 2 - length / 2, top: (from.y + point.y) / 2 - 1, transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }] },
                    ]}
                  />
                );
              })
            : null}
          {width > 0
            ? points.map((point, index) => {
                const newest = index === points.length - 1;
                return (
                  <View key={`dot-${point.key}`} pointerEvents="none">
                    <Text numberOfLines={1} style={[styles.value, newest && styles.valueNewest, { left: point.x - column / 2, width: column, top: point.y - DOT / 2 - 17 }]} testID="last-sessions-value">
                      {numberText(point.row.value)}
                    </Text>
                    <View style={[styles.dot, newest && styles.dotNewest, { left: point.x - DOT / 2, top: point.y - DOT / 2 }]} testID="last-sessions-dot" />
                  </View>
                );
              })
            : null}
        </View>
        <View style={styles.labels}>
          {last.curve.map((row, index) => (
            <Text key={row.key} numberOfLines={2} style={[styles.label, index === last.curve.length - 1 && styles.labelNewest]}>
              {row.short}
            </Text>
          ))}
        </View>
      </View>
      <View testID="last-sessions-list">
        {last.rows.map((row, index) => (
          <View key={row.key} style={[styles.row, index > 0 && styles.rowLine]} testID={`last-session-${index}`}>
            <Text style={[styles.day, row.inProgress && styles.dayNow]} numberOfLines={1}>
              {row.label}
            </Text>
            <Text style={[type.small, styles.line]} numberOfLines={2}>
              {row.line}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginTop: spacing.sm },
  plot: { height: HEIGHT, borderBottomWidth: 1, borderBottomColor: colors.line },
  segment: { position: 'absolute', height: 2, backgroundColor: colors.accent },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: colors.accent, borderWidth: 1, borderColor: colors.background },
  dotNewest: { backgroundColor: colors.text },
  value: { position: 'absolute', textAlign: 'center', fontFamily: fonts.bodySemiBold, fontSize: textSize.label, lineHeight: 14, color: colors.textMuted },
  valueNewest: { fontFamily: fonts.bodyBold, color: colors.text },
  labels: { flexDirection: 'row', paddingTop: spacing.xs },
  label: { flex: 1, minWidth: 0, textAlign: 'center', fontFamily: fonts.body, fontSize: textSize.label, color: colors.textMuted, paddingHorizontal: 1 },
  labelNewest: { fontFamily: fonts.bodyBold, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 40, paddingVertical: spacing.xs },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  day: { width: 136, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  dayNow: { color: colors.accent },
  line: { flex: 1, minWidth: 0, textAlign: 'right' },
});
