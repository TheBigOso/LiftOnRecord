/**
 * A day of the week calendar, opened in a sheet over Home (GYM-306, Ryan, 2026-12-14: "The calendar will allow you
 * to click and show you old workouts and schedule new workouts.").
 *
 * A day gone by: the workouts done on it (the same card as Workout history), or Rest day. Tapping an exercise
 * closes the sheet and opens its Exercise page.
 * Today and days still to come: schedule a workout for it. A day holds one saved workout plus muscle groups
 * (Ryan's earlier answer). The muscle groups are the planned days of GYM-280 (session.plannedDays), the saved
 * workout sits beside them (session.plannedSaved). Once today has a finished workout the sheet shows that workout.
 *
 * The sheet is the app's own sheet (src/social/sheet.tsx): full screen on a phone, a pop-up in the middle on
 * tablet and computer, closed by its X, Done, Escape or the phone's back button.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { savedTitle, useSaved } from '@/pick/saved/saved-store';
import { SheetLeaveContext } from '@/shell/sheet-leave';
import { Sheet } from '@/social/sheet';

import { canPlan, fullDay } from './calendar';
import { DayDetail } from './day-workouts';
import { savedLine } from './home-layout';
import type { WeekState } from './week-strip';

export function DaySheet({ week }: { week: WeekState }) {
  const { opened, today, units, days, plan, planSaved, togglePlan, setPlanSaved, close } = week;
  const store = useSaved();
  if (opened === null) return null;
  const day = opened;
  const workouts = days.get(day) ?? [];
  // Scheduling is for today and days still to come, until the day has a finished workout.
  const scheduling = canPlan(day, today) && workouts.length === 0;
  const saved = [...(store.coachWorkout ? [store.coachWorkout] : []), ...store.saved];
  const chosen = planSaved[day];
  return (
    <Sheet
      title={scheduling ? 'Schedule a workout' : 'Workouts that day'}
      onClose={close}
      closeLabel="Close"
      closeTestID="day-sheet-close"
      testID="day-sheet">
      {/* A row that opens another screen closes the sheet first, so it never stays over that screen. */}
      <SheetLeaveContext.Provider value={close}>
        <DayDetail
          day={day}
          today={today}
          workouts={workouts}
          units={units}
          fullTitle
          plan={scheduling ? { groups: plan[day] ?? [], toggle: (group) => togglePlan(day, group) } : undefined}
        />
        {scheduling ? (
          <View style={styles.block} testID="day-saved">
            <Text accessibilityRole="header" style={type.heading}>
              Saved workout
            </Text>
            {saved.length === 0 ? (
              <Text style={type.small} testID="day-saved-empty">
                You have no saved workouts yet. Finish a workout and tap Save as a workout, then you can plan it on a day.
              </Text>
            ) : (
              <>
                <Text style={type.small} testID="day-saved-hint">
                  {chosen ? 'Planned. Tap it again to take it off, or tap another one.' : 'Tap one of your saved workouts to plan it on this day.'}
                </Text>
                {saved.map((workout) => {
                  const on = chosen === workout.id;
                  const title = savedTitle(workout);
                  const line = savedLine(workout);
                  return (
                    <Pressable
                      key={workout.id}
                      accessibilityRole="checkbox"
                      accessibilityLabel={`Plan ${title} on ${fullDay(day, today)}. ${line}`}
                      accessibilityState={{ checked: on }}
                      // react-native-web needs aria-checked written out for a role of checkbox.
                      aria-checked={on}
                      testID={`day-saved-${workout.id}`}
                      onPress={() => setPlanSaved(day, workout.id)}
                      style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && styles.pressed]}>
                      <View style={styles.rowText}>
                        <Text style={styles.name} numberOfLines={2}>
                          {title}
                        </Text>
                        <Text style={type.small} numberOfLines={2}>
                          {line}
                        </Text>
                      </View>
                      {on ? (
                        <View style={styles.tick} aria-hidden>
                          <Text style={styles.tickMark}>✓</Text>
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </>
            )}
          </View>
        ) : null}
        <Button label="Done" variant="secondary" testID="day-sheet-done" onPress={close} />
      </SheetLeaveContext.Provider>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget + 20,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  rowOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  pressed: { opacity: 0.7 },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  // Lettering on the bright orange is black and bold (GYM-255).
  tick: { width: 24, height: 24, borderRadius: radius.full, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  tickMark: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.onAccent },
});
