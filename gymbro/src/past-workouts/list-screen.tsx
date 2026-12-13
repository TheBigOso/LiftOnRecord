/**
 * Screen 3b, Past workouts (GYM-912): every finished workout, newest first, grouped by week (Monday to Sunday). Reached
 * from Stats, the Menu and the List switch on the Workout history calendar. Tap a workout to open and edit it;
 * Log a past workout adds a missed day. After a workout is removed, the list shows "Removed" with Undo.
 * Same data as the calendar and Stats (useWorkoutDays), so it works offline from the device's log.
 */

import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { movedText, setsLine, weekdayName } from '@/home/calendar';
import { ForwardIcon, cardStyle, useWorkoutDays, workoutMoved, type DayWorkout } from '@/home/day-workouts';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';

import { byWeek } from './logic';
import { closeUndo, undoRemovePast, usePastLog } from './store';

/** How long the Undo bar stays after a remove. */
export const undoSeconds = 10;

/** The path that opens one past workout. */
export function pastWorkoutPath(key: string): string {
  return `${screens.pastWorkout.path}?key=${encodeURIComponent(key)}`;
}

function countText(workout: DayWorkout): string {
  const sets = workout.exercises.reduce((sum, exercise) => sum + exercise.sets.filter((set) => set.done).reduce((n, set) => n + (set.half ? 0.5 : 1), 0), 0);
  const exercises = workout.exercises.length;
  return `${exercises} ${exercises === 1 ? 'exercise' : 'exercises'} · ${sets} ${sets === 1 ? 'set' : 'sets'}`;
}

export function PastWorkoutsScreen() {
  const size = useScreenSize();
  const wide = size !== 'phone';
  const goTo = useGoTo();
  const { today, units, days } = useWorkoutDays();
  const log = usePastLog();
  const removed = log.justRemoved;

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(closeUndo, undoSeconds * 1000);
    return () => clearTimeout(timer);
  }, [removed]);

  const workouts = [...days.values()].flat();
  const weeks = byWeek(workouts, today);

  return (
    <View style={styles.root} testID={`screen-${screens.pastWorkouts.number}`}>
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>
          <View style={[styles.top, wide && styles.topWide]}>
            <Button label="Log a past workout" variant="primary" testID="past-log" style={wide ? styles.topButtonWide : undefined} onPress={() => goTo(screens.logPastWorkout.path)} />
            <TextLink label="Calendar" testID="past-calendar" onPress={() => goTo(screens.history.path)} />
          </View>
          {removed ? (
            <View style={styles.undo} testID="past-undo-bar" accessibilityLiveRegion="polite">
              <Text style={styles.undoText} numberOfLines={2}>
                Removed: {removed.title}
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Undo, bring back ${removed.title}`} testID="past-undo" onPress={undoRemovePast} style={({ pressed }) => [styles.undoButton, pressed && styles.pressed]}>
                <Text style={styles.undoButtonText}>Undo</Text>
              </Pressable>
            </View>
          ) : null}
          {weeks.length === 0 ? (
            <View style={styles.card} testID="past-empty">
              <Text style={type.body}>No workouts yet. Your finished workouts show up here.</Text>
            </View>
          ) : (
            weeks.map((week) => {
              const moved = week.items.reduce((sum, workout) => sum + workoutMoved(workout), 0);
              return (
                <View key={week.start} style={styles.week} testID={`past-week-${week.start}`}>
                  <View style={styles.weekHead}>
                    <Text accessibilityRole="header" style={styles.weekTitle}>
                      {week.title}
                    </Text>
                    <Text style={type.small}>
                      {week.title === week.range ? '' : `${week.range} · `}
                      {week.items.length} {week.items.length === 1 ? 'workout' : 'workouts'} · {movedText(moved, units)}
                    </Text>
                  </View>
                  <View style={styles.card}>
                    {week.items.map((workout, index) => {
                      const first = workout.exercises[0];
                      const more = workout.exercises.length - 1;
                      return (
                        <Pressable
                          key={workout.key}
                          accessibilityRole="button"
                          accessibilityLabel={`${workout.name}. ${countText(workout)}. ${movedText(workoutMoved(workout), units)}. Open to edit`}
                          testID={`past-row-${workout.key}`}
                          onPress={() => goTo(pastWorkoutPath(workout.key))}
                          style={({ pressed }) => [styles.row, index > 0 && styles.rowLine, pressed && styles.pressed]}>
                          <View style={styles.date}>
                            <Text style={styles.dateDay}>{weekdayName(workout.day)}</Text>
                            <Text style={styles.dateNumber}>{Number(workout.day.slice(8))}</Text>
                          </View>
                          <View style={styles.rowText}>
                            <Text style={styles.name} numberOfLines={2}>
                              {workout.name}
                            </Text>
                            <Text style={type.small} numberOfLines={1}>
                              {first ? `${first.name}: ${setsLine(first.sets, units)}${more > 0 ? ` and ${more} more` : ''}` : 'No exercises'}
                            </Text>
                            <Text style={styles.moved} numberOfLines={2}>
                              {countText(workout)} · {movedText(workoutMoved(workout), units)}
                            </Text>
                          </View>
                          <ForwardIcon />
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 120 },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  stack: { gap: spacing.lg, width: '100%', maxWidth: 880, alignSelf: 'center' },
  top: { gap: spacing.sm },
  topWide: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topButtonWide: { minWidth: 260 },
  card: { ...cardStyle, paddingVertical: spacing.xs },
  week: { gap: spacing.sm },
  weekHead: { gap: 2 },
  weekTitle: { ...type.heading },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 20, paddingVertical: spacing.md },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  pressed: { opacity: 0.7 },
  date: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  dateDay: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  dateNumber: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  moved: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.accent },
  undo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
  },
  undoText: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accentText },
  undoButton: { minHeight: touchTarget, minWidth: touchTarget + 24, paddingHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  // Lettering on orange is white and bold, as in the mockup.
  undoButtonText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
});
