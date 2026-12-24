/**
 * The week strip at the top of Home (GYM-272, mockup A, picked by Ryan on 2026-12-11).
 * Seven days, Monday first. Today has an orange ring, the day tapped a white ring, a day with a finished workout an
 * orange dot, days still to come are grey. The arrows (or a swipe) page one week at a time, back as far as the
 * history goes and one week ahead. Tapping a day opens it; tapping the title opens the Workout history
 * calendar (mockup C).
 * GYM-280 (Ryan, 2026-12-11): today and days still to come can be planned (an orange ring marks a planned day) and
 * the Yesterday and Today cards (RecentDays) sit under Stats (GYM-340, GYM-345). The strip's state lives in useWeek on Home.
 * GYM-303 (Ryan, 2026-12-14): Home no longer shows the picked day in a section under the calendar. The planned days
 * (session.plannedDays, togglePlan) are kept.
 * GYM-306 (Ryan, 2026-12-14): tapping a day, or the Yesterday or Today card, opens that day in a sheet over Home.
 */

import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { findSaved, useSaved } from '@/pick/saved/saved-store';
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
  selectedDay,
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
import { cardStyle, dayGroups, ForwardIcon, useWorkoutDays } from './day-workouts';
import { pointOf, swipeBetween, type Point } from './swipe';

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
      // On the web accessibilityState alone does not reach the page, so a screen reader could not tell which day
      // was picked (GYM-280 fix): aria-selected says it outright.
      aria-selected={selected}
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
  // The day tapped, else today (this week), else the newest day trained, the last day gone by (a past week) or the
  // first day (a week ahead). Today comes first, so Home opens on today and not on yesterday (GYM-280 fix).
  const selected = selectedDay(days, keys, today, picked);

  const page = (step: number) => {
    const next = Math.min(planAheadWeeks, Math.max(earliest, offset + step));
    if (next === offset) return;
    setOffset(next);
    setPicked(null);
  };
  /** Picks the day tapped in the strip. */
  const pick = (key: string) => {
    setPicked(key);
    setOpened(key);
  };
  /** Shows a day: pages to its week and picks it (the Yesterday and Today cards). */
  const show = (key: string) => {
    setOffset(Math.min(planAheadWeeks, Math.max(earliest, weekOffsetOf(key, today))));
    setPicked(key);
    setOpened(key);
  };
  // GYM-306 (Ryan, 2026-12-14): tapping a day opens it in a sheet over Home (day-sheet.tsx): a day gone by shows
  // the workouts done on it, today and days still to come can be scheduled. `opened` is the day in the sheet.
  const [opened, setOpened] = useState<string | null>(null);
  const close = () => setOpened(null);
  const store = useSaved();
  // A day holds a saved workout as well as muscle groups. One that was since removed no longer counts.
  const planSaved = Object.fromEntries(Object.entries(session.plannedSaved).filter(([, id]) => findSaved(id, store) !== null));
  /** Plans a saved workout on a day; the same one again, or null, takes it off. */
  const setPlanSaved = (key: string, id: string | null) => {
    const rest = { ...session.plannedSaved };
    if (id === null || rest[key] === id) delete rest[key];
    else rest[key] = id;
    setSession({ plannedSaved: rest });
  };
  const plan = session.plannedDays;
  const togglePlan = (key: string, group: string) => {
    const next = togglePlanned(plan[key] ?? [], group, muscleGroups);
    const rest = { ...plan };
    if (next.length > 0) rest[key] = next;
    else delete rest[key];
    setSession({ plannedDays: rest });
  };
  return { today, units, days, offset, earliest, keys, selected, plan, planSaved, opened, pick, page, show, close, togglePlan, setPlanSaved };
}

export function WeekStrip({ week, style }: { week: WeekState; style?: StyleProp<ViewStyle> }) {
  const { today, days, offset, earliest, keys, selected, plan, planSaved, pick, page } = week;
  const goTo = useGoTo();
  const count = countOn(days, keys);
  const last = newestTrained(days, keys, today);
  const lastGroups = last ? dayGroups(days.get(last) ?? []) : '';

  const canBack = offset > earliest;
  const canForward = offset < planAheadWeeks;

  // A sideways swipe over the days pages too: right for the week before, left for the week after. A tap stays a tap:
  // it moves almost nothing, so it pages nothing, and the day it is on selects it. Touch on the web, touch on a
  // phone and a mouse drag all go through pointOf and swipeBetween, which only page on a clear sideways distance
  // and never on a point they cannot read (GYM-280 fix; before this a web tap jumped to next week).
  const from = useRef<Point | null>(null);
  const pageNow = useRef(page);
  useEffect(() => {
    pageNow.current = page;
  });
  /** When the last swipe paged the week, so the click that ends a mouse drag does not also pick a day. */
  const swipedAt = useRef(0);
  const endAt = (to: Point | null) => {
    const start = from.current;
    from.current = null;
    const step = swipeBetween(start, to);
    if (step === 0) return;
    swipedAt.current = Date.now();
    pageNow.current(step);
  };
  const row = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    // A mouse drag on the web: only pointer events carry it, and their point sits on the event itself. Touch is
    // left to the touch handlers below, so one swipe is never counted twice.
    const node = row.current as unknown as HTMLElement | null;
    if (Platform.OS !== 'web' || !node || typeof node.addEventListener !== 'function') return;
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      from.current = pointOf(event);
      // The release is listened for on the window, not on the strip, because a drag that ends off the strip is
      // reported there. Pointer capture would do it too, but it would swallow the click that picks a day.
      window.addEventListener('pointerup', (release) => endAt(pointOf(release)), { once: true });
      window.addEventListener('pointercancel', () => {
        from.current = null;
      }, { once: true });
    };
    // A mouse drag ends in a click as well. The click that closes a swipe must not also pick a day.
    const click = (event: MouseEvent) => {
      if (Date.now() - swipedAt.current < 400) {
        event.stopPropagation();
        event.preventDefault();
      }
    };
    node.addEventListener('pointerdown', down);
    node.addEventListener('click', click, true);
    return () => {
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('click', click, true);
    };
  }, []);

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
        <View
          ref={row}
          style={styles.row}
          onTouchStart={(event) => {
            from.current = pointOf(event);
          }}
          onTouchEnd={(event) => endAt(pointOf(event))}
          onTouchCancel={() => {
            from.current = null;
          }}>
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
                planned={canPlan(key, today) && ((plan[key]?.length ?? 0) > 0 || planSaved[key] !== undefined)}
                allowFuture
                onPress={() => pick(key)}
              />
            </View>
          ))}
        </View>
        <Text style={styles.summary} numberOfLines={2} testID="week-summary">
          {weekCountText(count, offset)}
          {last ? ` · last: ${weekdayName(last)}${lastGroups ? `, ${lastGroups}` : ''}` : ''}
        </Text>
      </View>
    </View>
  );
}

/** The Yesterday and Today cards, under Stats on Home (GYM-340, moved from under the strip in GYM-345). */
export function RecentDays({ week }: { week: WeekState }) {
  const { today, days, selected, show } = week;
  return (
    <View style={styles.recent} testID="recent-days">
      {lastTwoDays(today).map((key, index) => {
        const groups = dayGroups(days.get(key) ?? []);
        // Today is not a rest day until it is over (GYM-340).
        const what = groups || (days.has(key) ? 'Workout' : key === today ? 'Nothing yet' : 'Rest day');
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={`${recentDayName(key, today)}, ${what}. Show that day`}
            accessibilityState={{ selected: key === selected }}
            aria-selected={key === selected}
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
