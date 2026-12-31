/**
 * Change date (GYM-461, issue 1212). Ryan, 2026-12-31: "I forgot to close my workout yesterday", so he needs "to save
 * it on a different date", "after you've done finished it". A button that opens a month; tapping a day moves the
 * workout there at once. On the page after Finish and under a workout on its day (Home's calendar, Workout history).
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { addMonths, dayKeyAt, daysFrom, firstOfMonth, longDay, monthGrid, monthOf, monthTitle, todayKey, weekdayHeads } from '@/home/calendar';
import type { FinishedWorkout } from '@/state/today-workout';

import { changeDay } from './actions';

/** On a server build the day is also kept on the server, which has no way to change it yet. */
const canChange = process.env.EXPO_PUBLIC_USE_SERVER !== '1';

export function ChangeDay({ workout, testID, onMoved }: { workout: FinishedWorkout; testID: string; onMoved?: (day: string) => void }) {
  const [open, setOpen] = useState(false);
  const day = dayKeyAt(workout.finishedAt);
  const today = todayKey();
  const [month, setMonth] = useState(() => monthOf(day));
  if (!canChange) return null;
  const next = addMonths(month.year, month.month, 1);
  const later = daysFrom(firstOfMonth(next.year, next.month), today) >= 0;
  const step = (by: number) => setMonth(addMonths(month.year, month.month, by));
  const pick = (to: string) => {
    setOpen(false);
    if (to === day) return;
    changeDay(workout, to);
    onMoved?.(to);
  };
  return (
    <View style={styles.wrap}>
      <Button
        label={open ? 'Keep this date' : 'Change date'}
        variant="secondary"
        testID={testID}
        onPress={() => {
          setMonth(monthOf(day));
          setOpen(!open);
        }}
      />
      {open ? (
        <View style={styles.box} testID={`${testID}-calendar`}>
          <Text style={type.small}>Tap the day you did this workout.</Text>
          <View style={styles.head}>
            <Pressable accessibilityRole="button" accessibilityLabel="Earlier month" testID={`${testID}-earlier`} onPress={() => step(-1)} style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
              <Icon name="back" size={22} color={colors.text} />
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>
              {monthTitle(month.year, month.month)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Later month"
              accessibilityState={{ disabled: !later }}
              disabled={!later}
              testID={`${testID}-later`}
              onPress={() => step(1)}
              style={({ pressed }) => [styles.arrow, styles.flip, !later && styles.off, pressed && styles.pressed]}>
              <Icon name="back" size={22} color={colors.text} />
            </Pressable>
          </View>
          <View style={styles.week}>
            {weekdayHeads().map((name) => (
              <Text key={name} style={[type.label, styles.weekday]}>
                {name}
              </Text>
            ))}
          </View>
          {monthGrid(month.year, month.month).map((row, index) => (
            <View key={index} style={styles.week}>
              {row.map((key, column) => {
                if (!key) return <View key={`blank-${column}`} style={styles.slot} />;
                const future = daysFrom(key, today) < 0;
                const on = key === day;
                return (
                  <View key={key} style={styles.slot}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${longDay(key, today)}${on ? ', the date it has now' : ''}`}
                      accessibilityState={{ selected: on, disabled: future }}
                      aria-selected={on}
                      disabled={future}
                      testID={`${testID}-${key}`}
                      onPress={() => pick(key)}
                      style={({ pressed }) => [styles.day, key === today && styles.today, on && styles.dayOn, pressed && styles.pressed]}>
                      <Text style={[styles.number, future && styles.future, on && styles.numberOn]}>{Number(key.slice(8))}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  box: { gap: spacing.xs, padding: spacing.sm, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  head: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  flip: { transform: [{ rotate: '180deg' }] },
  off: { opacity: 0.25 },
  pressed: { opacity: 0.7 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  slot: { flex: 1, alignItems: 'center' },
  day: { width: '100%', maxWidth: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  today: { borderWidth: 2, borderColor: colors.accent },
  // Black bold on orange, as everywhere (GYM-255).
  dayOn: { backgroundColor: colors.accent },
  number: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  numberOn: { fontFamily: fonts.bodyBold, color: colors.onAccent },
  future: { color: colors.textFaint },
});
