/**
 * The year calendar on Stats (GYM-913): every day of the year as a small square, one column a week, Monday on top.
 * A day with a finished workout is orange; a day with two or more has a white dot too, and tapping it lists every
 * workout of that day under the calendar (the same card as the Workout history, GYM-272). Today has an orange ring,
 * the day tapped a white one. Arrows page back to the year of the oldest workout. Wide screens fit the whole year;
 * a phone scrolls sideways and opens on the newest weeks. Same data as the week strip (useWorkoutDays), in the
 * person's own time zone.
 */

import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { daysFrom, oldestDay } from '@/home/calendar';
import { cardStyle, DayDetail, ForwardIcon, useWorkoutDays } from '@/home/day-workouts';

import { cellSize, daySpoken, heatLevel, monthColumns, newestInYear, rowLabels, yearBounds, yearSummary, yearTotals, yearWeeks } from './year-calendar';

// Wide enough for "Wed" at the 12 px label floor (GYM-255).
const LABEL_WIDTH = 28;
const MONTH_ROW = 18;

export function YearCalendar() {
  const { today, units, days } = useWorkoutDays();
  const bounds = yearBounds(oldestDay(days), today);
  const [year, setYear] = useState(bounds.last);
  const [picked, setPicked] = useState<string | null>(null);
  const [width, setWidth] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  const weeks = yearWeeks(year);
  const months = monthColumns(year);
  const { cell, gap, scroll } = cellSize(width, weeks.length, LABEL_WIDTH);
  const pitch = cell + gap;
  const totals = yearTotals(days, year, today);
  const selected = picked && picked.slice(0, 4) === String(year) ? picked : newestInYear(days, year, today);
  const canBack = year > bounds.first;
  const canForward = year < bounds.last;
  const page = (step: number) => {
    setYear(year + step);
    setPicked(null);
  };

  const grid = (
    <View style={{ width: weeks.length * pitch }}>
      <View style={{ height: MONTH_ROW }}>
        {months.map((month) => (
          <Text key={month.month} style={[styles.month, { left: month.column * pitch }]} numberOfLines={1}>
            {month.label}
          </Text>
        ))}
      </View>
      <View style={styles.weeks}>
        {weeks.map((week, column) => (
          <View key={column} style={{ width: pitch, gap }}>
            {week.map((key, row) => {
              if (!key) return <View key={`blank-${row}`} style={{ width: cell, height: cell }} />;
              const count = days.get(key)?.length ?? 0;
              const level = heatLevel(count);
              const future = daysFrom(key, today) < 0;
              const isSelected = key === selected;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={daySpoken(key, count, today)}
                  accessibilityState={{ selected: isSelected, disabled: future }}
                  disabled={future}
                  testID={`year-day-${key}`}
                  onPress={() => setPicked(key)}
                  style={({ pressed }) => [
                    styles.cell,
                    { width: cell, height: cell },
                    level > 0 && styles.cellOn,
                    future && styles.cellFuture,
                    key === today && styles.cellToday,
                    isSelected && styles.cellSelected,
                    pressed && styles.pressed,
                  ]}>
                  {level === 2 ? <View style={styles.dot} testID={`year-day-${key}-two`} /> : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );

  const labels = (
    <View style={[styles.rowLabels, { marginTop: MONTH_ROW, gap }]}>
      {rowLabels().map((label, index) => (
        <Text key={index} style={[styles.rowLabel, { height: cell, lineHeight: cell }]}>
          {label}
        </Text>
      ))}
    </View>
  );

  return (
    <>
      <View style={styles.card} testID="year-calendar">
        <View style={styles.head}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Earlier year"
            accessibilityState={{ disabled: !canBack }}
            disabled={!canBack}
            testID="year-prev"
            onPress={() => page(-1)}
            style={({ pressed }) => [styles.arrow, !canBack && styles.off, pressed && styles.pressed]}>
            <Icon name="back" size={22} color={colors.text} />
          </Pressable>
          <View style={styles.titleBox}>
            <Text accessibilityRole="header" style={styles.title} testID="year-title">
              Your year, {year}
            </Text>
            <Text style={type.small} testID="year-summary">
              {yearSummary(totals, year)}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Later year"
            accessibilityState={{ disabled: !canForward }}
            disabled={!canForward}
            testID="year-next"
            onPress={() => page(1)}
            style={({ pressed }) => [styles.arrow, !canForward && styles.off, pressed && styles.pressed]}>
            <ForwardIcon size={22} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.body} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {width > 0 ? (
            <>
              {labels}
              {scroll ? (
                <ScrollView
                  ref={scroller}
                  horizontal
                  showsHorizontalScrollIndicator
                  testID="year-scroll"
                  // Opens on the newest weeks: the end of this year, where today is.
                  onContentSizeChange={() => {
                    if (year === bounds.last) scroller.current?.scrollToEnd({ animated: false });
                  }}>
                  {grid}
                </ScrollView>
              ) : (
                grid
              )}
            </>
          ) : null}
        </View>
        <View style={styles.legend}>
          <Legend label="Rest day" />
          <Legend label="Workout" on />
          <Legend label="2 or more" on two />
          <Text style={[type.small, styles.hint]}>Tap a day to see its workouts.</Text>
        </View>
      </View>
      {selected ? <DayDetail day={selected} today={today} workouts={days.get(selected) ?? []} units={units} /> : null}
    </>
  );
}

function Legend({ label, on = false, two = false }: { label: string; on?: boolean; two?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.cell, styles.legendCell, on && styles.cellOn]}>{two ? <View style={styles.dot} /> : null}</View>
      <Text style={type.small}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, paddingHorizontal: spacing.md, gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  off: { opacity: 0.25 },
  pressed: { opacity: 0.7 },
  titleBox: { flex: 1, minWidth: 0, alignItems: 'center', gap: 2 },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text, textAlign: 'center' },
  body: { flexDirection: 'row' },
  rowLabels: { width: LABEL_WIDTH },
  rowLabel: { fontFamily: fonts.bodySemiBold, fontSize: textSize.label, color: colors.textMuted },
  month: { position: 'absolute', top: 0, fontFamily: fonts.bodySemiBold, fontSize: textSize.label, color: colors.textMuted },
  weeks: { flexDirection: 'row' },
  cell: { borderRadius: 3, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.accent },
  cellFuture: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line },
  cellToday: { borderWidth: 2, borderColor: colors.accent },
  cellSelected: { borderWidth: 2, borderColor: colors.text },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.md, rowGap: spacing.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendCell: { width: 14, height: 14 },
  hint: { flexBasis: '100%' },
});
