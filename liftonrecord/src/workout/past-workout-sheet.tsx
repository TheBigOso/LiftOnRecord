/**
 * Fix sets, for a finished workout, and Add a workout, for a day that was missed (GYM-912, issue 912). Ryan said yes to
 * the smaller version on 2027-01-01: both sit on the day tapped in the calendar, with no page of their own.
 * One sheet for both: every exercise with its sets in boxes. Nothing is saved until Save.
 */

import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { parseMinutes } from '@/exercises/timed';
import { dayKeyAt, longDay, todayKey } from '@/home/calendar';
import { equipmentNames, exerciseById, type Exercise } from '@/pick/library';
import { KeyboardRoom } from '@/shell/keyboard-room';
import { OverSheet } from '@/shell/over-sheet';
import { getSession } from '@/state/session';
import { getTodayWorkout, setsFor, useTodayWorkout, type FinishedWorkout } from '@/state/today-workout';

import { ExerciseFinder } from './change-exercise-sheet';
import { anySet, draftOf, newDraft, readDraft, withSet, type Box, type DraftExercise, type Problem } from './past-workout';
import { addMissed, saveFixed, useJustFixed } from './past-workout-store';
import { maxSets, parseReps, parseWeight } from './sets';
import { exerciseName, lastTime } from './store';
import { LinkButton, Note } from './ui';

/** On a server build the finished workouts are also kept on the server, which has no way to change them yet. */
const canChange = process.env.EXPO_PUBLIC_USE_SERVER !== '1';

/** Under a finished workout on its day. */
export function FixSets({ workout, testID }: { workout: FinishedWorkout; testID: string }) {
  const { units } = useTodayWorkout();
  const [open, setOpen] = useState(false);
  const just = useJustFixed(workout, 'sets');
  if (!canChange) return null;
  return (
    <View style={styles.wrap}>
      {just ? (
        <View style={styles.just} testID={`${testID}-done`} accessibilityLiveRegion="polite">
          <Text style={[type.small, styles.grow]}>{just.text}</Text>
          <LinkButton label="Undo" testID={`${testID}-undo`} onPress={just.undo} />
        </View>
      ) : null}
      <Button label="Fix sets" variant="secondary" testID={testID} onPress={() => setOpen(true)} />
      {open ? (
        <PastSheet
          title={`Fix sets, ${longDay(dayKeyAt(workout.finishedAt), todayKey())}`}
          start={draftOf(workout)}
          units={workout.units ?? units}
          onClose={() => setOpen(false)}
          onSave={(exercises) => saveFixed(workout, exercises)}
        />
      ) : null}
    </View>
  );
}

/** On a day gone by: a workout that was done and never logged. */
export function AddMissed({ day, another, testID }: { day: string; another: boolean; testID: string }) {
  const { units } = useTodayWorkout();
  const [open, setOpen] = useState(false);
  if (!canChange) return null;
  const label = another ? 'Add another workout' : 'Add a workout';
  return (
    <>
      {another ? <LinkButton label={label} testID={testID} onPress={() => setOpen(true)} /> : <Button label={label} variant="secondary" testID={testID} onPress={() => setOpen(true)} />}
      {open ? <PastSheet title={`Add a workout, ${longDay(day, todayKey())}`} start={[]} units={units} onClose={() => setOpen(false)} onSave={(exercises) => addMissed(day, exercises)} /> : null}
    </>
  );
}

/** The sets an exercise starts with: last time's numbers, else the standard ones with the weight still to type. */
function started(exercise: Exercise, units: 'lb' | 'kg'): DraftExercise {
  const today = getTodayWorkout();
  const last = lastTime(getSession(), exercise.id, units, today.finished);
  const rows = setsFor(exercise.id, last, { ...today, sets: {}, units });
  return newDraft(exercise.id, exercise.name, rows, (today.useLastTime && !!last) || equipmentNames[exercise.equipment] === 'Bodyweight');
}

function PastSheet({ title, start, units, onClose, onSave }: { title: string; start: DraftExercise[]; units: 'lb' | 'kg'; onClose: () => void; onSave: (exercises: FinishedWorkout['exercises']) => void }) {
  const [first] = useState(start);
  const [draft, setDraft] = useState(first);
  // A new workout starts at the list: there is nothing else to do yet.
  const [finding, setFinding] = useState(first.length === 0);
  const [find, setFind] = useState('');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [message, setMessage] = useState('');
  const [leaving, setLeaving] = useState(false);
  const toEnd = useRef(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Closing Android's keyboard with its own button leaves the box "being typed in".
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const hidden = Keyboard.addListener('keyboardDidHide', () => Keyboard.dismiss());
    return () => hidden.remove();
  }, []);

  const change = (next: (old: DraftExercise[]) => DraftExercise[]) => {
    setDraft(next);
    setProblem(null);
    setMessage('');
    setLeaving(false);
  };
  const one = (at: number, next: (old: DraftExercise) => DraftExercise) => change((old) => old.map((exercise, index) => (index === at ? next(exercise) : exercise)));
  const typeIn = (at: number, set: number, box: Box, text: string) =>
    one(at, (exercise) => ({ ...exercise, sets: exercise.sets.map((row, index) => (index === set ? { ...row, [box]: text } : row)) }));

  const close = () => {
    if (finding && draft.length > 0) setFinding(false);
    else if (draft !== first && !leaving) {
      Keyboard.dismiss();
      setLeaving(true);
    } else onClose();
  };
  const save = () => {
    Keyboard.dismiss();
    const read = readDraft(draft, { weight: (typed) => parseWeight(typed, units), reps: parseReps, minutes: parseMinutes });
    if ('problem' in read) {
      setProblem(read.problem);
      setLeaving(false);
      return;
    }
    if (!anySet(read.exercises)) {
      setMessage('Keep at least one set.');
      setLeaving(false);
      return;
    }
    onClose();
    onSave(read.exercises);
  };
  const add = (exercise: Exercise) => {
    // Already in the workout: its sets are on the page to be changed, so it is not put in twice.
    if (!draft.some((item) => item.id === exercise.id)) {
      const added = started(exercise, units);
      change((old) => [...old, added]);
      toEnd.current = true;
    }
    setFind('');
    setFinding(false);
  };

  return (
    <OverSheet title={finding ? 'Add an exercise' : title} closeLabel={finding && draft.length > 0 ? 'Back to the sets' : 'Close without saving'} testID="past-workout" testPrefix="past" onClose={close}>
      <KeyboardRoom style={styles.room}>
        {finding ? (
          <ExerciseFinder intro="Tap the exercise you did." there={draft.map((exercise) => exercise.id)} find={find} onFind={setFind} onPick={add} />
        ) : (
          <>
            <ScrollView
              ref={scroll}
              style={styles.grow}
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
              testID="past-scroll"
              onContentSizeChange={() => {
                if (toEnd.current) scroll.current?.scrollToEnd({ animated: false });
                toEnd.current = false;
              }}>
              {draft.map((exercise, at) => (
                <View key={`${exercise.id}-${at}`} style={styles.card} testID={`past-exercise-${exercise.id}`}>
                  <View style={styles.line}>
                    <Text style={styles.name}>{exerciseById(exercise.id)?.name ?? exerciseName(exercise.id)}</Text>
                    <LinkButton label="Remove" testID={`past-remove-${exercise.id}`} onPress={() => change((old) => old.filter((_, index) => index !== at))} />
                  </View>
                  {exercise.sets.length === 0 ? <Text style={type.small}>No sets checked off.</Text> : null}
                  {exercise.sets.map((set, index) => (
                    <View key={index}>
                      <View style={styles.line}>
                        {set.minutes === undefined ? <Text style={styles.number}>{set.half ? 'Half' : index + 1}</Text> : null}
                        {(set.minutes === undefined ? (['weight', 'reps'] as const) : (['minutes'] as const)).map((box) => {
                          const wrong = problem?.exercise === at && problem.set === index && problem.box === box;
                          const unit = box === 'weight' ? units : box === 'reps' ? 'reps' : 'min';
                          return (
                            <View key={box} style={styles.boxed}>
                              <TextInput
                                accessibilityLabel={`${exercise.name}, set ${index + 1}, ${box === 'weight' ? `weight in ${units}` : box}`}
                                testID={`past-${box}-${at}-${index + 1}`}
                                value={set[box] ?? ''}
                                onChangeText={(text) => typeIn(at, index, box, text)}
                                inputMode="decimal"
                                keyboardType="decimal-pad"
                                selectTextOnFocus
                                style={[styles.box, wrong && styles.boxWrong]}
                              />
                              <Text style={type.small}>{unit}</Text>
                            </View>
                          );
                        })}
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove set ${index + 1} of ${exercise.name}`}
                          testID={`past-less-${at}-${index + 1}`}
                          onPress={() => one(at, (old) => ({ ...old, sets: old.sets.filter((_, i) => i !== index) }))}
                          style={({ pressed }) => [styles.less, pressed && styles.pressed]}>
                          <Icon name="close" size={18} color={colors.textMuted} />
                        </Pressable>
                      </View>
                      {problem?.exercise === at && problem.set === index ? <Note text={problem.text} testID="past-problem" /> : null}
                    </View>
                  ))}
                  {exercise.sets.some((set) => set.minutes !== undefined) || exercise.sets.length >= maxSets ? null : (
                    <LinkButton label="Add a set" testID={`past-more-${at}`} onPress={() => one(at, withSet)} />
                  )}
                </View>
              ))}
              <Button
                label="Add an exercise"
                variant="secondary"
                testID="past-add"
                onPress={() => {
                  Keyboard.dismiss();
                  setLeaving(false);
                  setFinding(true);
                }}
              />
            </ScrollView>
            <View style={styles.foot}>
              {problem ? <Text style={type.small}>One number needs fixing above.</Text> : null}
              <Note text={leaving ? 'Your changes are not saved yet.' : message} testID="past-message" />
              <Button label="Save" variant="primary" testID="past-save" onPress={save} />
              {leaving ? <Button label="Leave without saving" variant="secondary" testID="past-leave" onPress={onClose} /> : null}
            </View>
          </>
        )}
      </KeyboardRoom>
    </OverSheet>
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
  name: { flex: 1, minWidth: 0, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  number: { width: 32, fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  boxed: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  box: {
    flex: 1,
    minWidth: 0,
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
  less: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  foot: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
});
