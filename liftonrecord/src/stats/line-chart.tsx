/**
 * The progress chart on Stats' Total workout (GYM-359): one colored line for each exercise of the workout shown, one
 * dot for each time it was done in the range, at its heaviest set. Under it, each exercise with its color, how often
 * it was done and how its weight changed, so the numbers can be read without the colors. Drawn with plain views.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';

import { timeText } from '@/exercises/timed';

import { shortDate, weightText, type Units } from './data';
import { linesFrame, place, type ExerciseLine } from './lines';

const HEIGHT = 180;
const DOT = 9;
/** Closer together than this, the dots would run into each other, so only the line and its two ends are drawn. */
const DOT_ROOM = 11;

function times(count: number): string {
  return count === 1 ? 'once' : `${count} times`;
}

/** "3 times, 110 lb to 120 lb (+10 lb)". */
function progressText(line: ExerciseLine, units: Units): string {
  if (line.minutes) return `${timeText(line.minutes)} in all`;
  if (line.bodyweight) return 'Bodyweight, so there is no weight to show';
  const first = line.points[0];
  const newest = line.points[line.points.length - 1];
  if (!first || !newest) return 'Not done in this range';
  if (line.points.length === 1) return `Done once, ${weightText(newest.weight, units)}`;
  const change = newest.weight - first.weight;
  const changed = Math.abs(change) < 0.05 ? 'no change' : `${change > 0 ? '+' : '-'}${weightText(Math.abs(change), units)}`;
  return `Done ${times(line.points.length)}, ${weightText(first.weight, units)} to ${weightText(newest.weight, units)} (${changed})`;
}

export function LineChart({ lines, units, rangeWord, testID }: { lines: ExerciseLine[]; units: Units; rangeWord: string; testID: string }) {
  const [width, setWidth] = useState(0);
  const frame = linesFrame(lines);
  const summary = `Heaviest weight each time, ${rangeWord}. ${lines.map((line) => `${line.name}: ${progressText(line, units)}`).join('; ')}`;
  const room = width - DOT;
  return (
    <View style={styles.card} testID={testID}>
      <Text accessibilityRole="header" style={type.heading}>
        Your progress, by exercise
      </Text>
      <Text style={type.small}>Each dot is one time you did it, at your heaviest weight ({units}).</Text>
      {frame ? (
        <View accessible accessibilityLabel={summary} role="img" aria-label={summary}>
          <View style={styles.row}>
            <View style={styles.scale}>
              {[frame.high, (frame.high + frame.low) / 2, frame.low].map((weight) => (
                <Text key={weight} style={styles.scaleText}>
                  {weight.toLocaleString('en-US', { maximumFractionDigits: 1 })}
                </Text>
              ))}
            </View>
            <View style={styles.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
              <View style={[styles.grid, styles.gridTop]} />
              <View style={[styles.grid, styles.gridMiddle]} />
              <View style={[styles.grid, styles.gridBottom]} />
              {width > 0
                ? lines.map((line) => {
                    const spots = place(line.points, frame).map((spot) => ({ x: DOT / 2 + spot.x * room, y: (1 - spot.y) * HEIGHT }));
                    const crowded = spots.length > 2 && room / (spots.length - 1) < DOT_ROOM;
                    return (
                      <View key={line.id} style={StyleSheet.absoluteFill} testID={`${testID}-line-${line.id}`} pointerEvents="none">
                        {spots.slice(1).map((to, index) => {
                          const from = spots[index];
                          const length = Math.hypot(to.x - from.x, to.y - from.y);
                          return (
                            <View
                              key={line.points[index + 1].key}
                              style={[
                                styles.segment,
                                {
                                  width: length,
                                  left: (from.x + to.x) / 2 - length / 2,
                                  top: (from.y + to.y) / 2 - 1,
                                  backgroundColor: line.color,
                                  transform: [{ rotate: `${Math.atan2(to.y - from.y, to.x - from.x)}rad` }],
                                },
                              ]}
                            />
                          );
                        })}
                        {spots.map((spot, index) =>
                          crowded && index > 0 && index < spots.length - 1 ? null : (
                            <View
                              key={line.points[index].key}
                              testID={`${testID}-dot-${line.id}`}
                              style={[styles.dot, { left: spot.x - DOT / 2, top: spot.y - DOT / 2, backgroundColor: line.color }]}
                            />
                          )
                        )}
                      </View>
                    );
                  })
                : null}
            </View>
          </View>
          <View style={[styles.dates, frame.from === frame.to && styles.datesOne]}>
            <Text style={styles.scaleText} testID={`${testID}-from`}>
              {shortDate(frame.from)}
            </Text>
            {frame.from === frame.to ? null : (
              <Text style={styles.scaleText} testID={`${testID}-to`}>
                {shortDate(frame.to)}
              </Text>
            )}
          </View>
        </View>
      ) : (
        <Text style={type.body} testID={`${testID}-empty`}>
          No weights logged in this range.
        </Text>
      )}
      <View style={styles.legend}>
        {lines.map((line) => (
          <View key={line.id} style={styles.legendRow} testID={`${testID}-legend-${line.id}`}>
            <View style={[styles.swatch, line.points.length > 0 ? { backgroundColor: line.color } : styles.swatchEmpty]} />
            <View style={styles.legendText}>
              <Text style={type.bodyBold}>{line.name}</Text>
              <Text style={type.small}>{progressText(line, units)}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const SCALE_WIDTH = 34;

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  // The three weights sit on the three grid lines: each is as tall as its line, and pulled half out at the ends.
  scale: { width: SCALE_WIDTH, height: HEIGHT + 16, marginVertical: -8, justifyContent: 'space-between' },
  scaleText: { fontFamily: fonts.body, fontSize: textSize.label, lineHeight: 16, color: colors.textMuted, textAlign: 'right' },
  plot: { flex: 1, minWidth: 0, height: HEIGHT },
  grid: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.line },
  gridTop: { top: 0 },
  gridMiddle: { top: HEIGHT / 2 },
  gridBottom: { top: HEIGHT },
  segment: { position: 'absolute', height: 2 },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 1, borderColor: colors.surface },
  dates: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: SCALE_WIDTH + spacing.sm },
  datesOne: { justifyContent: 'center' },
  legend: { gap: spacing.md },
  legendRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  legendText: { flex: 1, minWidth: 0 },
  swatch: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  swatchEmpty: { borderWidth: 1, borderColor: colors.textMuted },
});
