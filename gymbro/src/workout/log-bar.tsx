/**
 * The pinned set logger on a phone (GYM-250). The Exercise page is several screens long, so while
 * the Sets and reps card is scrolled out of view this compact bar stays at the bottom of the page,
 * above the bottom bar: the set that is up next with its weight and reps, Log set, and Next.
 * Tapping the set line jumps back to the Sets and reps card with that set open to change it.
 * Tablet and computer do not use it: the logger sits in its own side column there.
 * No rest timer: Ryan removed it on 2026-12-02 (GYM-85), which wins over the flow review idea.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, layout, radius, spacing, touchTarget, type } from '@/constants/theme';
import type { PlannedSet } from '@/state/today-workout';

import { logUpNext, upNextLine } from './log-bar-rules';
import { saveRows } from './store';

export function LogBar({
  id,
  rows,
  units,
  nextName,
  onBeforeLog,
  onChecked,
  onOpenSet,
  onNext,
}: {
  id: string;
  rows: PlannedSet[];
  units: 'lb' | 'kg';
  /** The next exercise's name, or undefined on the last exercise (the floating Finish is there then). */
  nextName?: string;
  /** Starts the workout when none is in progress, the same as the Sets and reps card. */
  onBeforeLog: () => void;
  /** After a set is checked off, with its number from 1 (the record message, GYM-203). */
  onChecked: (setNumber: number) => void;
  /** Jump to the Sets and reps card with this set (from 0) open. */
  onOpenSet: (index: number) => void;
  onNext: () => void;
}) {
  const line = upNextLine(rows, units);
  const row = line !== null;
  const upNext = line?.index ?? -1;
  const numbers = line?.numbers ?? '';
  const setName = line?.setName ?? '';

  // Checks the up next set off with its numbers, the same as its check box in Sets and reps.
  const log = () => {
    if (!line) return;
    onBeforeLog();
    saveRows(id, logUpNext(rows));
    onChecked(line.index + 1);
  };

  return (
    <View style={styles.bar} testID="logbar">
      {row ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${setName}: ${numbers}. Change weight and reps`}
          testID="logbar-set"
          onPress={() => onOpenSet(upNext)}
          style={({ pressed }) => [styles.setLine, pressed && styles.pressed]}>
          <Text style={type.label} numberOfLines={1} testID="logbar-set-name">
            {setName}
          </Text>
          <Text style={styles.numbers} numberOfLines={1} testID="logbar-numbers">
            {numbers}
          </Text>
        </Pressable>
      ) : (
        <View style={styles.setLine} accessibilityLiveRegion="polite">
          <Text style={styles.numbers} numberOfLines={2} testID="logbar-all-done">
            All {rows.length} sets done
          </Text>
        </View>
      )}
      {row ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Log set ${upNext + 1}: ${numbers}`}
          testID="logbar-log"
          onPress={log}
          style={({ pressed }) => [styles.log, pressed && styles.pressed]}>
          <Text style={styles.logText} numberOfLines={1}>
            Log set
          </Text>
        </Pressable>
      ) : null}
      {nextName ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Next exercise: ${nextName}`}
          testID="logbar-next"
          onPress={onNext}
          style={({ pressed }) => [row ? styles.next : styles.log, pressed && styles.pressed]}>
          <Text style={row ? styles.nextText : styles.logText} numberOfLines={1}>
            Next
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: layout.logBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  setLine: { flex: 1, minWidth: 0, minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.xs },
  numbers: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  log: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  logText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
  next: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  nextText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
  pressed: { opacity: 0.7 },
});
