/**
 * The week strip at the top of Home (GYM-272, mockup A, picked by Ryan on 2026-12-11).
 * Seven days, Monday first. Today has an orange ring, the day tapped a white ring, a day with a finished workout an
 * orange dot, days still to come are grey. The arrows (or a swipe) page one week at a time, back as far as the
 * history goes and one week ahead. Tapping a day shows its workout; tapping the title opens the Workout history
 * calendar (mockup C).
 * GYM-280 (Ryan, 2026-12-11): today and days still to come can be tapped to plan muscle groups on them (an orange
 * ring marks a planned day), the last two days sit under the strip, and Home shows the picked day under the muscle
 * groups, so the strip's state lives in useWeek on Home.
 */

import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import {
  canPlan,
  countOn,
  daysFrom,
  earliestOffset,
  lastTwoDays,
  longDay,
  newestTrained,
  planAheadWeeks,
  recentDayName,
  togglePlanned,
  weekCountText,
  weekDays,
  weekdayHeads,
  weekdayName,
  weekOffsetOf,
  weekStartFor,
  weekTitle,
} from './calendar';
import { muscleGroups } from './groups';
import { cardStyle, DayDetail, dayGroups, ForwardIcon, useWorkoutDays } from './day-workouts';

export type DayMark = 'dot' | 'fill';

/**
 * One day of a calendar. `mark` 'dot' puts an orange dot under a trained day (the week strip); 'fill' fills its
 * circle orange (the month calendar).
 */
export function DayCell({
  day,
  today,
  trained,
  selected,
  mark,
  testID,
  count,
  onPress,
  planned = false,
  allowFuture = false,
}: {
  day: string;
  today: string;
  trained: boolean;
  selected: boolean;
  mark: DayMark;
  testID: string;
  count: number;
  onPress: () => void;
  /** A workout is planned on this day (GYM-280): an orange ring under it instead of the dot. */
  planned?: boolean;
  /** Days still to come can be tapped to plan them (Home's week strip, GYM-280); History keeps them off. */
  allowFuture?: boolean;
}) {
  const future = daysFrom(day, today) < 0;
  const off = future && !allowFuture;
  const isToday = day === today;
  const filled = mark === 'fill' && trained;
  const what = planned && count === 0
    ? 'workout planned'
    : future ? (allowFuture ? 'still to come, tap to plan' : 'still to come') : count === 0 ? 'rest day' : count === 1 ? '1 workout' : `${count} workouts`;
  const ring = planned && !trained;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${longDay(day, today)}${isToday ? ', today' : ''}, ${what}`}
      accessibilityState={{ selected, disabled: off }}
      disabled={off}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [cellStyles.cell, pressed && cellStyles.pressed]}>
      <View
        style={[
          cellStyles.circle,
          filled && cellStyles.filled,
          selected && !filled && cellStyles.selectedFill,
          isToday && cellStyles.todayRing,
          selected && !isToday && cellStyles.selectedRing,
        ]}>
        <Text style={[cellStyles.number, future && cellStyles.future, filled && cellStyles.onFill]}>{Number(day.slice(8))}</Text>
      </View>
      {mark === 'dot' ? (
        <View
          style={[cellStyles.dot, trained && cellStyles.dotOn, ring && cellStyles.dotPlanned]}
          testID={trained ? `${testID}-dot` : ring ? `${testID}-planned` : undefined}
        />
      ) : null}
    </Pressable>
  );
}

/** The week strip's state, kept on Home so the day's workout can sit under the muscle groups (GYM-280). */
export type WeekState = ReturnType<typeof useWeek>;

export function useWeek() {
  const { today, units, days } = useWorkoutDays();
  const session = useSession();
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const earliest = earliestOffset(days, today);
  const keys = weekDays(weekStartFor(today, offset));
  const visible = keys.filter((key) => daysFrom(key, today) >= 0);
  // The day tapped, else the newest day trained this week, else today (this week), the last day (a past week) or
  // the first day (a week ahead).
  const selected = picked && keys.includes(picked) ? picked : (newestTrained(days, keys, today) ?? visible[visible.length - 1] ?? keys[0]);

  const page = (step: number) => {
    const next = Math.min(planAheadWeeks, Math.max(earliest, offset + step));
    if (next === offset) return;
    setOffset(next);
    setPicked(null);
  };
  /** Shows a day: pages to its week and picks it (the last two days under the strip). */
  const show = (key: string) => {
    setOffset(Math.min(planAheadWeeks, Math.max(earliest, weekOffsetOf(key, today))));
    setPicked(key);
  };
  const plan = session.plannedDays;
  const togglePlan = (key: string, group: string) => {
    const next = togglePlanned(plan[key] ?? [], group, muscleGroups);
    const rest = { ...plan };
    if (next.length > 0) rest[key] = next;
    else delete rest[key];
    setSession({ plannedDays: rest });
  };
  return { today, units, days, offset, earliest, keys, selected, plan, setPicked, page, show, togglePlan };
}

export function WeekStrip({ week, style }: { week: WeekState; style?: StyleProp<ViewStyle> }) {
  const { today, days, offset, earliest, keys, selected, plan, setPicked, page, show } = week;
  const goTo = useGoTo();
  const count = countOn(days, keys);
  const last = newestTrained(days, keys, today);
  const lastGroups = last ? dayGroups(days.get(last) ?? []) : '';

  const canBack = offset > earliest;
  const canForward = offset < planAheadWeeks;

  // A sideways swipe over the days pages too: right for the week before, left for the week after.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: GestureResponderEvent) => {
    touch.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
  };
  const onTouchEnd = (event: GestureResponderEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = event.nativeEvent.pageX - from.x;
    const dy = event.nativeEvent.pageY - from.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 2) return;
    page(dx > 0 ? -1 : 1);
  };

  return (
    <View style={[styles.wrap, style]} testID="week-calendar">
      <View style={styles.card} testID="week-strip">
        <View style={styles.head}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Week before"
            accessibilityState={{ disabled: !canBack }}
            disabled={!canBack}
            testID="week-prev"
            onPress={() => page(-1)}
            style={({ pressed }) => [styles.arrow, !canBack && styles.off, pressed && styles.pressed]}>
            <Icon name="back" size={22} color={colors.text} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${weekTitle(today, offset)}. Open workout history`}
            testID="week-title"
            onPress={() => goTo(`${screens.history.path}?day=${daysFrom(selected, today) < 0 ? today : selected}`)}
            style={({ pressed }) => [styles.titleButton, pressed && styles.pressed]}>
            <Text style={styles.title} numberOfLines={1} testID="week-title-text">
              {weekTitle(today, offset)}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Week after"
            accessibilityState={{ disabled: !canForward }}
            disabled={!canForward}
            testID="week-next"
            onPress={() => page(1)}
            style={({ pressed }) => [styles.arrow, !canForward && styles.off, pressed && styles.pressed]}>
            <ForwardIcon size={22} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.row} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {keys.map((key, index) => (
            <View key={key} style={styles.column}>
              <Text style={type.label}>{weekdayHeads()[index]}</Text>
              <DayCell
                day={key}
                today={today}
                trained={days.has(key)}
                count={days.get(key)?.length ?? 0}
                selected={key === selected}
                mark="dot"
                testID={`week-day-${index}`}
                planned={canPlan(key, today) && (plan[key]?.length ?? 0) > 0}
                allowFuture
                onPress={() => setPicked(key)}
              />
            </View>
          ))}
        </View>
        <Text style={styles.summary} numberOfLines={2} testID="week-summary">
          {weekCountText(count, offset)}
          {last ? ` · last: ${weekdayName(last)}${lastGroups ? `, ${lastGroups}` : ''}` : ''}
        </Text>
      </View>
      <View style={styles.recent} testID="recent-days">
        {lastTwoDays(today).map((key, index) => {
          const groups = dayGroups(days.get(key) ?? []);
          const what = groups || (days.has(key) ? 'Workout' : 'Rest day');
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${recentDayName(key, today)}, ${what}. Show that day`}
              accessibilityState={{ selected: key === selected }}
              testID={`recent-day-${index}`}
              onPress={() => show(key)}
              style={({ pressed }) => [styles.recentDay, key === selected && styles.recentOn, pressed && styles.pressed]}>
              <Text style={styles.recentName} numberOfLines={1}>
                {recentDayName(key, today)}
              </Text>
              <Text style={[styles.recentWhat, days.has(key) && styles.recentTrained]} numberOfLines={1}>
                {what}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** The day picked on the week strip: its workout, or, today and days to come, the muscle groups planned (GYM-280). */
export function PickedDay({ week }: { week: WeekState }) {
  const { today, units, days, selected, plan, togglePlan } = week;
  return (
    <DayDetail
      day={selected}
      today={today}
      workouts={days.get(selected) ?? []}
      units={units}
      fullTitle
      plan={canPlan(selected, today) ? { groups: plan[selected] ?? [], toggle: (group) => togglePlan(selected, group) } : undefined}
    />
  );
}

const cellStyles = StyleSheet.create({
  cell: { minWidth: touchTarget, minHeight: touchTarget + 10, alignItems: 'center', justifyContent: 'center', gap: 4 },
  pressed: { opacity: 0.7 },
  circle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  filled: { backgroundColor: colors.accent },
  selectedFill: { backgroundColor: colors.surfaceRaised },
  todayRing: { borderColor: colors.accent },
  selectedRing: { borderColor: colors.text },
  number: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  future: { color: colors.textFaint },
  // Lettering on the bright orange is black and bold: 8 to 1, where white on it is only 2.6 to 1
  // and fails WCAG AA (GYM-255). CLAUDE.md says all lettering is white; this is the one exception.
  onFill: { color: colors.onAccent, fontFamily: fonts.bodyBold },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent' },
  dotOn: { backgroundColor: colors.accent },
  dotPlanned: { width: 8, height: 8, borderRadius: 4, borderWidth: 2, borderColor: colors.accent },
});

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  card: { ...cardStyle, paddingHorizontal: spacing.sm, paddingVertical: spacing.md, gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  off: { opacity: 0.25 },
  pressed: { opacity: 0.7 },
  titleButton: { flex: 1, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm },
  title: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.textMuted },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { flex: 1, alignItems: 'center', gap: spacing.xs },
  summary: { ...type.small, textAlign: 'center', paddingHorizontal: spacing.sm },
  recent: { flexDirection: 'row', gap: spacing.sm },
  recentDay: { ...cardStyle, flex: 1, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: touchTarget, gap: 2 },
  recentOn: { borderColor: colors.text },
  recentName: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.textMuted },
  recentWhat: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  recentTrained: { color: colors.accent },
});
