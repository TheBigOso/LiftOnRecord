/**
 * The workouts by local day behind the week strip on Home and the Workout history calendar (GYM-272), and the card
 * that lists one day's workout. The days come from the same workout history as Stats (allWorkouts: today's finished
 * workouts on the device plus the history read from the server, or the stand-in), so they work offline from the
 * device's log and fill in after sync.
 */

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { areTimes } from '@/exercises/timed';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { ChangeDay } from '@/stats/change-day';
import { allWorkouts, minutesText, withPastWorkouts, type StatsWorkout } from '@/stats/data';

import { ChangeInFinished } from '@/workout/change-exercise-sheet';
import { ChangeTimes } from '@/workout/change-times-sheet';
import { AddMissed, FixSets } from '@/workout/past-workout-sheet';
import { clockText } from '@/workout/workout-time';
import { Chip } from '@/workout/ui';

import { addDays, byDay, dayKeyAt, daysFrom, fullDay, longDay, movedBy, movedText, msToNextDay, setsLine, todayKey } from './calendar';
import { joinGroups, muscleGroups } from './groups';
import { SaveWorkoutButton } from './save-workout';

/** The groups a day can be planned with: the nine on Home. */
const plannable = muscleGroups;

export type DayWorkout = StatsWorkout & { day: string };

/** How often today is read again, in milliseconds, as a safety net under the wait for midnight. */
const todayCheckEvery = 20_000;

/**
 * Today, moving to the new day on its own the moment midnight passes (GYM-280 fix: the day the app opened on used
 * to stay today until a reload, so after midnight the ring, the planned days and the last two days were a day
 * behind). It waits for midnight and also reads today again every 20 seconds, so a clock the device moves (a time
 * zone change, waking from sleep) is caught too.
 */
export function useToday(): string {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const read = () => setToday((was) => (was === todayKey() ? was : todayKey()));
    const atMidnight = setTimeout(read, msToNextDay() + 1000);
    const every = setInterval(read, todayCheckEvery);
    return () => {
      clearTimeout(atMidnight);
      clearInterval(every);
    };
  }, [today]);
  return today;
}

/** Today, the unit, and every finished workout: by its local day, and as one list, newest first. */
export function useWorkoutDays(): { today: string; units: 'lb' | 'kg'; days: Map<string, DayWorkout[]>; list: DayWorkout[] } {
  const session = useSession();
  const workout = useTodayWorkout();
  const today = useToday();
  const units = workout.units;
  const all = withPastWorkouts(allWorkouts(workout.finished, session.history, units), session.pastWorkouts, units);
  // A workout finished on this device today can also come back in the history after sync: list it once.
  const doneToday = new Set(all.filter((item) => item.today && item.daysAgo === 0).flatMap((item) => item.exercises.map((exercise) => exercise.id)));
  const synced = (item: StatsWorkout) => !item.today && !item.key.startsWith('past-') && item.daysAgo === 0 && doneToday.size > 0 && item.exercises.every((exercise) => doneToday.has(exercise.id));
  const list: DayWorkout[] = all.filter((item) => !synced(item)).map((item) => ({
    ...item,
    // A workout finished on this device keeps the exact moment, so it lands on its own local day; the history
    // gives whole days ago.
    day: item.today ? dayKeyAt(item.today.finishedAt) : addDays(today, -item.daysAgo),
  }));
  return { today, units, days: byDay(list), list };
}

/** The muscle groups of a day's workouts: "Chest and Arms". */
export function dayGroups(workouts: DayWorkout[]): string {
  return joinGroups([...new Set(workouts.flatMap((item) => item.groups))]);
}

export function workoutMoved(workout: StatsWorkout): number {
  return workout.exercises.reduce((sum, exercise) => sum + movedBy(exercise.sets), 0);
}

/** A right-pointing arrow: the back arrow turned round. */
export function ForwardIcon({ size = 20, color = colors.textMuted }: { size?: number; color?: string }) {
  return (
    <View style={styles.flip}>
      <Icon name="back" size={size} color={color} />
    </View>
  );
}

/**
 * One day: its exercises, sets and weight moved, or Rest day. Tapping an exercise opens its Exercise page.
 * On Home (GYM-280) the title is the full day ("Friday, December 11 · Shoulders, Chest"), and today or a day still
 * to come with no workout yet shows chips to plan its muscle groups.
 */
export function DayDetail({
  day,
  today,
  workouts,
  units,
  fullTitle = false,
  plan,
}: {
  day: string;
  today: string;
  workouts: DayWorkout[];
  units: 'lb' | 'kg';
  fullTitle?: boolean;
  plan?: { groups: string[]; toggle: (group: string) => void };
}) {
  const goTo = useGoTo();
  const [moved, setMoved] = useState<{ from: string; to: string } | null>(null);
  const open = (id: string) => {
    setSession({ openedExercise: id });
    goTo(screens.workout.path);
  };
  const planning = plan !== undefined && workouts.length === 0;
  const groups = planning ? joinGroups(plan.groups) : dayGroups(workouts);
  const future = daysFrom(day, today) < 0;
  const empty = future ? 'Still to come.' : day === today ? 'No workout yet today.' : 'Rest day';
  return (
    <View style={styles.card} testID="day-detail" accessibilityLiveRegion="polite">
      <Text accessibilityRole="header" style={styles.title} testID="day-detail-title">
        {fullTitle ? fullDay(day, today) : longDay(day, today)}
        {groups ? ` · ${groups}` : ''}
      </Text>
      {moved && (day === moved.from || day === moved.to) ? (
        <Text style={type.small} testID="day-moved">
          Workout moved to {longDay(moved.to, today)}.
        </Text>
      ) : null}
      {planning ? (
        <View style={styles.plan} testID="day-plan">
          <Text style={type.small}>
            {plan.groups.length > 0 ? 'Planned. Tap a muscle group to add it or take it off.' : future ? 'Plan this day: pick the muscle groups.' : 'No workout yet today. Plan it: pick the muscle groups.'}
          </Text>
          <View style={styles.chips}>
            {plannable.map((group) => (
              <Chip
                key={group}
                label={group}
                selected={plan.groups.includes(group)}
                testID={`plan-group-${group.toLowerCase()}`}
                accessibilityLabel={`Plan ${group} on ${fullDay(day, today)}`}
                onPress={() => plan.toggle(group)}
              />
            ))}
          </View>
        </View>
      ) : workouts.length === 0 ? (
        <Text style={type.small} testID="day-rest">
          {empty}
        </Text>
      ) : (
        workouts.map((workout, index) => (
          <View key={workout.key} style={styles.workout} testID={`day-workout-${index}`}>
            {workouts.length > 1 ? (
              <Text style={type.label}>
                Workout {index + 1} of {workouts.length}
              </Text>
            ) : null}
            {workout.typedName ? (
              <Text style={styles.name} testID={`day-workout-name-${index}`}>
                {workout.typedName}
              </Text>
            ) : null}
            {workout.exercises.map((exercise, place) => {
              const took = workout.today?.exercises[place]?.tookMs;
              const line = setsLine(exercise.sets, units);
              return (
                <Pressable
                  key={exercise.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${exercise.name}. ${line}.${took ? ` Time ${clockText(took)}.` : ''} Open the Exercise page`}
                  testID={`day-exercise-${exercise.id}`}
                  onPress={() => open(exercise.id)}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                  <View style={styles.mark}>
                    <View style={styles.ring} />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.name} numberOfLines={2}>
                      {exercise.name}
                    </Text>
                    <Text style={type.small} numberOfLines={1}>
                      {line}
                    </Text>
                  </View>
                  {took ? (
                    <Text style={styles.took} testID={`day-time-${exercise.id}`}>
                      {clockText(took)}
                    </Text>
                  ) : null}
                  <ForwardIcon />
                </Pressable>
              );
            })}
            <Text style={styles.total} testID={`day-total-${index}`}>
              {/* A workout of swims or cardio only moved no weight (GYM-471). */}
              {workout.exercises.every((exercise) => areTimes(exercise.sets)) ? minutesText(workout.minutes) : `${movedText(workoutMoved(workout), units)}${workout.minutes > 0 ? ` · ${workout.minutes} min` : ''}`}
            </Text>
            <SaveWorkoutButton workout={workout} units={units} index={index} />
            {workout.today ? <FixSets workout={workout.today} testID={`day-fix-${index}`} /> : null}
            {workout.today ? <ChangeTimes workout={workout.today} minutes={workout.minutes} testID={`day-times-${index}`} /> : null}
            {workout.today ? <ChangeDay workout={workout.today} testID={`day-change-${index}`} onMoved={(to) => setMoved({ from: day, to })} /> : null}
            {workout.today ? <ChangeInFinished workout={workout.today} testID={`day-change-exercise-${index}`} /> : null}
          </View>
        ))
      )}
      {/* A day gone by can get a workout that was never logged (GYM-912). Today has the workout itself. */}
      {!planning && daysFrom(day, today) > 0 ? <AddMissed key={day} day={day} another={workouts.length > 0} testID="day-add" /> : null}
    </View>
  );
}

export const cardStyle = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg + 4,
  borderWidth: 1,
  borderColor: colors.line,
  padding: spacing.lg,
} as const;

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: spacing.md },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  workout: { gap: spacing.xs },
  plan: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 8, paddingVertical: spacing.xs },
  pressed: { opacity: 0.7 },
  mark: { width: 36, height: 36, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.accent },
  took: { ...type.small, flexShrink: 0, fontVariant: ['tabular-nums'] },
  rowText: { flex: 1, minWidth: 0, gap: 1 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  total: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent, marginTop: spacing.xs },
  flip: { transform: [{ rotate: '180deg' }] },
});
