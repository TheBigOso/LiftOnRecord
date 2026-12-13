/**
 * Screen 3a, Workout history (GYM-272, mockup C, picked by Ryan on 2026-12-11), opened by tapping the week strip's
 * title on Home. 2 weeks, Month or Year: days with a finished workout are filled orange, today has an orange ring,
 * the day tapped a white ring, days still to come are grey. Under the calendar: workouts, weight moved and the
 * longest gap in the period, the tapped day's workout, and how often each muscle group was trained.
 * Same data as the week strip (useWorkoutDays), so it pages back as far as the history goes.
 */

import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import {
  addDays,
  addMonths,
  countOn,
  daysBetweenKeys,
  daysFrom,
  firstOfMonth,
  isDayKey,
  lastOfMonth,
  longestGap,
  monthGrid,
  monthOf,
  monthShort,
  monthTitle,
  movedText,
  newestTrained,
  oldestDay,
  rangeText,
  weekDays,
  weekdayHeads,
  weekStart,
} from '@/home/calendar';
import { cardStyle, DayDetail, ForwardIcon, useWorkoutDays, workoutMoved, type DayWorkout } from '@/home/day-workouts';
import { muscleGroups } from '@/home/groups';
import { DayCell } from '@/home/week-strip';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';

type Mode = 'weeks' | 'month' | 'year';

const modes: { key: Mode; label: string }[] = [
  { key: 'weeks', label: '2 weeks' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

/** The seven everyday muscle groups (Cardio and Stretching have no exercises yet). */
const trainedGroups = muscleGroups.filter((group) => group !== 'Cardio' && group !== 'Stretching');

/** The first and last day of the period that holds `anchor`. */
export function periodOf(mode: Mode, anchor: string): { first: string; last: string } {
  if (mode === 'weeks') {
    const last = addDays(weekStart(anchor), 6);
    return { first: addDays(last, -13), last };
  }
  const { year, month } = monthOf(anchor);
  if (mode === 'month') return { first: firstOfMonth(year, month), last: lastOfMonth(year, month) };
  return { first: `${year}-01-01`, last: `${year}-12-31` };
}

/** The anchor one period earlier (-1) or later (1). */
function stepAnchor(mode: Mode, anchor: string, step: number): string {
  if (mode === 'weeks') return addDays(anchor, step * 14);
  const { year, month } = monthOf(anchor);
  if (mode === 'month') {
    const next = addMonths(year, month, step);
    return firstOfMonth(next.year, next.month);
  }
  return `${year + step}-01-01`;
}

function periodTitle(mode: Mode, first: string, last: string): string {
  if (mode === 'weeks') return rangeText(first, last);
  const { year, month } = monthOf(first);
  return mode === 'month' ? monthTitle(year, month) : String(year);
}

function periodName(mode: Mode, current: boolean): string {
  if (mode === 'weeks') return current ? 'These 2 weeks' : 'Those 2 weeks';
  if (mode === 'month') return current ? 'This month' : 'That month';
  return current ? 'This year' : 'That year';
}

export function HistoryScreen() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const { today, units, days } = useWorkoutDays();
  const start = isDayKey(day) && daysFrom(day, today) >= 0 ? day : today;
  const [mode, setMode] = useState<Mode>('month');
  const [anchor, setAnchor] = useState(start);
  const [picked, setPicked] = useState<string | null>(isDayKey(day) ? start : null);
  const [width, setWidth] = useState(0);
  const goTo = useGoTo();

  const { first, last } = periodOf(mode, anchor);
  const keys = daysBetweenKeys(first, last);
  const shownKeys = keys.filter((key) => daysFrom(key, today) >= 0);
  const selected = picked && keys.includes(picked) ? picked : (newestTrained(days, keys, today) ?? shownKeys[shownKeys.length - 1] ?? null);

  // Never past the period holding today; back as far as the oldest workout (one period back at least).
  const oldest = oldestDay(days);
  const canForward = daysFrom(last, today) > 0;
  const canBack = oldest ? daysFrom(oldest, first) > 0 : daysFrom(first, periodOf(mode, today).first) >= 0;
  const page = (step: number) => {
    setAnchor(stepAnchor(mode, anchor, step));
    setPicked(null);
  };
  const choose = (next: Mode) => {
    setMode(next);
    // Keep the day tapped in view when switching between 2 weeks, Month and Year.
    if (selected) setAnchor(selected);
  };

  const workouts: DayWorkout[] = shownKeys.flatMap((key) => days.get(key) ?? []);
  const moved = workouts.reduce((sum, workout) => sum + workoutMoved(workout), 0);
  const gap = longestGap(days, keys, today);
  const current = keys.includes(today);

  const calendar = (
    <View style={styles.card} testID="history-calendar">
      <View style={styles.head}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Earlier"
          accessibilityState={{ disabled: !canBack }}
          disabled={!canBack}
          testID="history-prev"
          onPress={() => page(-1)}
          style={({ pressed }) => [styles.arrow, !canBack && styles.off, pressed && styles.pressed]}>
          <Icon name="back" size={22} color={colors.text} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.periodTitle} numberOfLines={1} testID="history-title">
          {periodTitle(mode, first, last)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Later"
          accessibilityState={{ disabled: !canForward }}
          disabled={!canForward}
          testID="history-next"
          onPress={() => page(1)}
          style={({ pressed }) => [styles.arrow, !canForward && styles.off, pressed && styles.pressed]}>
          <ForwardIcon size={22} color={colors.text} />
        </Pressable>
      </View>
      {mode === 'year' ? (
        <YearGrid year={monthOf(first).year} today={today} days={days} onOpen={(month) => {
          setMode('month');
          setAnchor(firstOfMonth(monthOf(first).year, month));
          setPicked(null);
        }} />
      ) : (
        <View style={styles.grid}>
          <View style={styles.week}>
            {weekdayHeads().map((head) => (
              <Text key={head} style={[type.label, styles.headCell]}>
                {head}
              </Text>
            ))}
          </View>
          {(mode === 'month' ? monthGrid(monthOf(first).year, monthOf(first).month) : [weekDays(first), weekDays(addDays(first, 7))]).map((row, index) => (
            <View key={index} style={styles.week}>
              {row.map((key, column) => (
                <View key={key ?? `blank-${column}`} style={styles.cellSlot}>
                  {key ? (
                    <DayCell
                      day={key}
                      today={today}
                      trained={days.has(key)}
                      count={days.get(key)?.length ?? 0}
                      selected={key === selected}
                      mark="fill"
                      testID={mode === 'month' ? `history-day-${Number(key.slice(8))}` : `history-day-w${index * 7 + column}`}
                      onPress={() => setPicked(key)}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const totals = (
    <View style={[styles.card, styles.totals]} testID="history-totals">
      <Total value={String(workouts.length)} label={workouts.length === 1 ? 'workout' : 'workouts'} testID="history-total-workouts" />
      <Total value={movedText(moved, units).replace(' moved', '')} label="moved" testID="history-total-moved" />
      <Total value={workouts.length ? `${gap} ${gap === 1 ? 'day' : 'days'}` : 'None'} label="longest gap" testID="history-total-gap" />
    </View>
  );

  const groupsCard = (
    <View style={[styles.card, styles.groups]} testID="history-groups">
      <Text accessibilityRole="header" style={styles.cardTitle}>
        {periodName(mode, current)}
      </Text>
      {trainedGroups.map((group) => {
        const sessions = workouts.filter((workout) => workout.groups.includes(group)).length;
        return (
          <View key={group} style={styles.groupRow}>
            <Text style={styles.groupName}>{group}</Text>
            <Text style={[styles.groupCount, sessions === 0 && styles.groupNone]} testID={`history-group-${group}`}>
              {sessions} {sessions === 1 ? 'session' : 'sessions'}
            </Text>
          </View>
        );
      })}
    </View>
  );

  const detail = selected ? <DayDetail day={selected} today={today} workouts={days.get(selected) ?? []} units={units} /> : null;

  const tabs = (
    <View style={styles.tabs} accessibilityRole="tablist">
      {modes.map((item) => {
        const on = item.key === mode;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            testID={`history-mode-${item.key}`}
            onPress={() => choose(item.key)}
            style={({ pressed }) => [styles.tab, on && styles.tabOn, pressed && styles.pressed]}>
            <Text style={[styles.tabText, on && styles.tabTextOn]}>{item.label}</Text>
          </Pressable>
        );
      })}
      {/* The List switch (GYM-912): the same workouts as a list grouped by week, to open and edit. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="List: every workout as a list, to open and edit"
        testID="history-list"
        onPress={() => goTo(screens.pastWorkouts.path)}
        style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
        <Text style={styles.tabText}>List</Text>
      </Pressable>
    </View>
  );

  const three = width >= 1100;
  const two = !three && width >= 700;

  return (
    <View style={styles.root} testID={`screen-${screens.history.number}`} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView contentContainerStyle={[styles.body, width >= 600 && styles.bodyWide]}>
        {three ? (
          <View style={styles.columns}>
            <View style={styles.left}>
              {tabs}
              {calendar}
              {totals}
            </View>
            <View style={styles.middle}>{detail}</View>
            <View style={styles.right}>{groupsCard}</View>
          </View>
        ) : two ? (
          <View style={styles.columns}>
            <View style={styles.left}>
              {tabs}
              {calendar}
              {totals}
            </View>
            <View style={styles.middle}>
              {detail}
              {groupsCard}
            </View>
          </View>
        ) : (
          <View style={styles.stack}>
            {tabs}
            {calendar}
            {totals}
            {detail}
            {groupsCard}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Total({ value, label, testID }: { value: string; label: string; testID: string }) {
  return (
    <View style={styles.total}>
      <Text style={styles.totalValue} numberOfLines={1} adjustsFontSizeToFit testID={testID}>
        {value}
      </Text>
      <Text style={type.small}>{label}</Text>
    </View>
  );
}

/** Twelve months; a month with workouts is orange with its count. Tapping one opens it in Month. */
function YearGrid({ year, today, days, onOpen }: { year: number; today: string; days: Map<string, DayWorkout[]>; onOpen: (month: number) => void }) {
  return (
    <View style={styles.yearGrid}>
      {Array.from({ length: 12 }, (_, month) => {
        const first = firstOfMonth(year, month);
        const count = countOn(days, daysBetweenKeys(first, lastOfMonth(year, month)));
        const future = daysFrom(first, today) < 0;
        const label = `${monthTitle(year, month)}, ${count === 1 ? '1 workout' : `${count} workouts`}`;
        return (
          <Pressable
            key={month}
            accessibilityRole="button"
            accessibilityLabel={future ? `${monthTitle(year, month)}, still to come` : label}
            disabled={future}
            testID={`history-month-${month}`}
            onPress={() => onOpen(month)}
            style={({ pressed }) => [styles.monthTile, count > 0 && styles.monthTileOn, pressed && styles.pressed]}>
            <Text style={[styles.monthName, future && styles.future, count > 0 && styles.onAccent]}>{monthShort(month)}</Text>
            <Text style={[styles.monthCount, future && styles.future, count > 0 && styles.onAccent]}>{future ? ' ' : count}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 120 },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  stack: { gap: spacing.lg },
  columns: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  left: { width: 460, maxWidth: '50%', gap: spacing.lg },
  middle: { flex: 1, minWidth: 0, gap: spacing.lg },
  right: { width: 280, gap: spacing.lg },
  card: { ...cardStyle, paddingHorizontal: spacing.sm, paddingVertical: spacing.md, gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  off: { opacity: 0.25 },
  pressed: { opacity: 0.7 },
  periodTitle: { flex: 1, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  grid: { gap: 2 },
  week: { flexDirection: 'row' },
  headCell: { flex: 1, textAlign: 'center', paddingVertical: spacing.xs },
  cellSlot: { flex: 1, alignItems: 'center' },
  totals: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.md },
  total: { flex: 1, minWidth: 0, gap: 2 },
  totalValue: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.text },
  groups: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text, marginBottom: spacing.xs },
  groupRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 },
  groupName: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  groupCount: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  groupNone: { color: colors.textMuted },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.full, borderWidth: 1, borderColor: colors.line, padding: 4 },
  tab: { flex: 1, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  tabOn: { backgroundColor: colors.accent },
  tabText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  // Lettering on orange is white and bold, as in the mockup.
  tabTextOn: { fontFamily: fonts.bodyBold, color: colors.text },
  yearGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.sm, paddingBottom: spacing.sm },
  monthTile: {
    width: '30%',
    flexGrow: 1,
    minHeight: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  monthTileOn: { backgroundColor: colors.accent },
  monthName: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  monthCount: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.text },
  onAccent: { color: colors.text, fontFamily: fonts.bodyBold },
  future: { color: colors.textFaint },
});
