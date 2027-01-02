/**
 * Change times, for a finished workout: its total time (GYM-485, issue 1236), the time of each exercise (GYM-487, issue
 * 1238) and between sets (GYM-484, issue 1235). Ryan, 2027-01-01: "any of the times could be edited. At the finish of the
 * workout or reopening that workout". So it sits on the page after Finish and under a workout on its day, never in a
 * workout that is going. Nothing is saved until Save, and changing one time changes no other.
 */

import { useEffect, useState } from 'react';
import { Keyboard, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { dayKeyAt, longDay, setsLine, todayKey } from '@/home/calendar';
import { KeyboardRoom } from '@/shell/keyboard-room';
import { OverSheet } from '@/shell/over-sheet';
import { useTodayWorkout, type FinishedWorkout } from '@/state/today-workout';

import { timesDraft, withTimes, type Pair, type TimesDraft, type TimesProblem } from './edit-times';
import { saveTimes, useJustFixed } from './past-workout-store';
import { exerciseName } from './store';
import { LinkButton, Note } from './ui';

/** On a server build the finished workouts are also kept on the server, which has no way to change them yet. */
const canChange = process.env.EXPO_PUBLIC_USE_SERVER !== '1';

/** `minutes` is the workout's time as the page shows it. */
export function ChangeTimes({ workout, minutes, testID }: { workout: FinishedWorkout; minutes: number; testID: string }) {
  const [open, setOpen] = useState(false);
  const just = useJustFixed(workout, 'times');
  if (!canChange || workout.exercises.length === 0) return null;
  return (
    <View style={styles.wrap}>
      <Button label="Change times" variant="secondary" testID={testID} onPress={() => setOpen(true)} />
      {just ? (
        <View style={styles.just} testID={`${testID}-done`} accessibilityLiveRegion="polite">
          <Text style={[type.small, styles.grow]}>{just.text}</Text>
          <LinkButton label="Undo" testID={`${testID}-undo`} onPress={just.undo} />
        </View>
      ) : null}
      {open ? <TimesSheet workout={workout} minutes={minutes} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}

function TimesSheet({ workout, minutes, onClose }: { workout: FinishedWorkout; minutes: number; onClose: () => void }) {
  const { units } = useTodayWorkout();
  // With no start the app only guesses the length from the sets, so the boxes stay empty.
  const [first] = useState(() => timesDraft(workout, workout.startedAt ? minutes : undefined));
  const [draft, setDraft] = useState(first);
  const [problem, setProblem] = useState<TimesProblem | null>(null);
  const [leaving, setLeaving] = useState(false);

  // Closing Android's keyboard with its own button leaves the box "being typed in".
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const hidden = Keyboard.addListener('keyboardDidHide', () => Keyboard.dismiss());
    return () => hidden.remove();
  }, []);

  const change = (next: (old: TimesDraft) => TimesDraft) => {
    setDraft(next);
    setProblem(null);
    setLeaving(false);
  };
  const changeExercise = (index: number, next: (old: TimesDraft['exercises'][number]) => TimesDraft['exercises'][number]) =>
    change((old) => ({ ...old, exercises: old.exercises.map((item, at) => (at === index ? next(item) : item)) }));
  const close = () => {
    if (draft === first || leaving) return onClose();
    Keyboard.dismiss();
    setLeaving(true);
  };
  const save = () => {
    Keyboard.dismiss();
    const read = withTimes(workout, first, draft);
    if ('problem' in read) {
      setProblem(read.problem);
      setLeaving(false);
      return;
    }
    onClose();
    saveTimes(workout, read.workout);
  };
  const wrong = (at?: number, set?: number) => (problem && problem.at === at && problem.set === set ? problem.text : undefined);

  return (
    <OverSheet title={`Change times, ${longDay(dayKeyAt(workout.finishedAt), todayKey())}`} closeLabel="Close without saving" testID="change-times" testPrefix="times" onClose={close}>
      <KeyboardRoom style={styles.room}>
        <ScrollView style={styles.grow} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" testID="times-scroll">
          <View style={styles.card}>
            <TimeLine title="Whole workout" strong spoken="Whole workout" units={['h', 'min']} pair={draft.total} onChange={(total) => change((old) => ({ ...old, total }))} problem={wrong()} testID="times-total" />
          </View>
          {draft.exercises.map((item, index) => {
            const exercise = workout.exercises[item.at];
            const name = exerciseName(exercise.id);
            return (
              <View key={item.at} style={styles.card}>
                <TimeLine title={name} strong spoken={name} units={['min', 'sec']} pair={item.took} onChange={(took) => changeExercise(index, (old) => ({ ...old, took }))} problem={wrong(item.at)} testID={`times-exercise-${item.at}`} />
                {item.sets.length > 0 ? <Text style={type.small}>Time since the set before</Text> : null}
                {item.sets.map(({ set, between }, place) => (
                  <TimeLine
                    key={set}
                    title={exercise.sets[set].half ? 'Half set' : `Set ${set + 1}`}
                    detail={setsLine([exercise.sets[set]], workout.units ?? units)}
                    spoken={`${name}, set ${set + 1}`}
                    units={['min', 'sec']}
                    pair={between}
                    onChange={(next) => changeExercise(index, (old) => ({ ...old, sets: old.sets.map((row, at) => (at === place ? { ...row, between: next } : row)) }))}
                    problem={wrong(item.at, set)}
                    testID={`times-set-${item.at}-${set + 1}`}
                  />
                ))}
              </View>
            );
          })}
        </ScrollView>
        <View style={styles.foot}>
          {problem ? <Text style={type.small}>One time needs fixing above.</Text> : null}
          <Note text={leaving ? 'Your changes are not saved yet.' : ''} testID="times-message" />
          <Button label="Save" variant="primary" testID="times-save" onPress={save} />
          {leaving ? <Button label="Leave without saving" variant="secondary" testID="times-leave" onPress={onClose} /> : null}
        </View>
      </KeyboardRoom>
    </OverSheet>
  );
}

const spokenUnit = { h: 'hours', min: 'minutes', sec: 'seconds' } as const;
type Unit = keyof typeof spokenUnit;

/** A name with its time in two boxes at the right. */
function TimeLine({ title, detail, strong, spoken, units, pair, onChange, problem, testID }: { title: string; detail?: string; strong?: boolean; spoken: string; units: [Unit, Unit]; pair: Pair; onChange: (pair: Pair) => void; problem?: string; testID: string }) {
  return (
    <View>
      <View style={styles.line}>
        <View style={styles.grow}>
          <Text style={strong ? styles.name : styles.set}>{title}</Text>
          {detail ? <Text style={type.small}>{detail}</Text> : null}
        </View>
        {(['big', 'small'] as const).map((part, index) => (
          <View key={part} style={styles.boxed}>
            <TextInput
              accessibilityLabel={`${spoken}, ${spokenUnit[units[index]]}`}
              testID={`${testID}-${part}`}
              value={pair[part]}
              onChangeText={(text) => onChange({ ...pair, [part]: text })}
              inputMode="numeric"
              keyboardType="number-pad"
              maxLength={4}
              selectTextOnFocus
              style={[styles.box, problem !== undefined && styles.boxWrong]}
            />
            <Text style={[type.small, styles.unit]}>{units[index]}</Text>
          </View>
        ))}
      </View>
      {problem ? <Note text={problem} testID="times-problem" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  grow: { flex: 1, minWidth: 0 },
  just: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  room: { flex: 1, minHeight: 0 },
  body: { gap: spacing.md, padding: spacing.lg },
  card: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: touchTarget + 4 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  // Sets are orange, as on the Exercise page (GYM-283).
  set: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  boxed: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  box: {
    width: 52,
    minHeight: touchTarget,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  boxWrong: { borderWidth: 2, borderColor: colors.accent },
  // The same width for h, min and sec, so the boxes stand under each other.
  unit: { width: 26 },
  foot: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
});
