/**
 * The parts shared by Past workout (edit one) and Log a past workout (GYM-912): the day picker, the exercises with
 * their sets to edit, adding an exercise from the library, and the card that shows weight moved and best sets
 * worked out again with the change.
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { TextField } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { addDays, daysFrom, fullDay, isDayKey } from '@/home/calendar';
import { ForwardIcon, cardStyle } from '@/home/day-workouts';
import { search } from '@/home/search';
import { weightText } from '@/stats/data';

import {
  addExercise,
  addSet,
  bestFor,
  changeSet,
  dayProblem,
  maxSets,
  pastMoved,
  readNumber,
  removeExercise,
  removeSet,
  type ListWorkout,
  type PastSet,
  type PastWorkout,
} from './logic';

export const editorStyles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 120 },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  stack: { gap: spacing.lg, width: '100%', maxWidth: 1100, alignSelf: 'center' },
  columns: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  main: { flex: 1, minWidth: 0, gap: spacing.lg },
  side: { width: 340, gap: spacing.lg },
  card: { ...cardStyle, gap: spacing.md },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  message: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accentText },
  actions: { gap: spacing.sm },
  pressed: { opacity: 0.7 },
});

/** A small outlined button: Add set, Remove, Add. */
export function SmallButton({ label, text, onPress, disabled, testID }: { label: string; text: string; onPress: () => void; disabled?: boolean; testID: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      aria-disabled={!!disabled}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.small, disabled && styles.smallOff, pressed && editorStyles.pressed]}>
      <Text style={[styles.smallText, disabled && styles.smallTextOff]}>{text}</Text>
    </Pressable>
  );
}

/** The day of the workout: earlier and later arrows, the day in words, and a box to type a date. */
export function DayPicker({ day, today, onChange }: { day: string; today: string; onChange: (day: string) => void }) {
  const [typed, setTyped] = useState(day);
  const [shownFor, setShownFor] = useState(day);
  // The arrows change the day: the box follows them.
  if (shownFor !== day && isDayKey(day)) {
    setShownFor(day);
    setTyped(day);
  }
  const canLater = isDayKey(day) && daysFrom(day, today) > 0;
  const step = (by: number) => {
    if (!isDayKey(day)) return;
    onChange(addDays(day, by));
  };
  const problem = dayProblem(typed, today);
  return (
    <View style={editorStyles.card} testID="past-day">
      <Text accessibilityRole="header" style={editorStyles.cardTitle}>
        Day
      </Text>
      <View style={styles.dayRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="A day earlier" testID="past-day-earlier" onPress={() => step(-1)} style={({ pressed }) => [styles.arrow, pressed && editorStyles.pressed]}>
          <Icon name="back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.dayText} testID="past-day-text" accessibilityLiveRegion="polite">
          {isDayKey(day) ? fullDay(day, today) : 'Pick a day'}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="A day later"
          accessibilityState={{ disabled: !canLater }}
          disabled={!canLater}
          testID="past-day-later"
          onPress={() => step(1)}
          style={({ pressed }) => [styles.arrow, !canLater && styles.off, pressed && editorStyles.pressed]}>
          <ForwardIcon size={22} color={colors.text} />
        </Pressable>
      </View>
      <TextField
        label="Or type the date (year-month-day)"
        value={typed}
        maxLength={10}
        placeholder="2026-12-09"
        testID="past-day-input"
        onChangeText={(text) => {
          setTyped(text);
          if (!dayProblem(text, today)) {
            setShownFor(text);
            onChange(text);
          }
        }}
      />
      {problem ? (
        <Text style={editorStyles.message} accessibilityRole="alert" testID="past-day-problem">
          {problem}
        </Text>
      ) : null}
    </View>
  );
}

/** A number box that keeps what is typed ("62," on the way to "62,5") and reports the number, or NaN. */
function NumberBox({ value, label, onChange, testID, unit }: { value: number; label: string; onChange: (value: number) => void; testID: string; unit?: string }) {
  const [text, setText] = useState(Number.isFinite(value) ? String(value) : '');
  const bad = text.trim() !== '' && !Number.isFinite(readNumber(text));
  return (
    <View style={styles.numberWrap}>
      <TextInput
        accessibilityLabel={label}
        value={text}
        inputMode="decimal"
        keyboardType="decimal-pad"
        maxLength={7}
        testID={testID}
        placeholderTextColor={colors.textMuted}
        onChangeText={(next) => {
          setText(next);
          onChange(readNumber(next));
        }}
        style={[styles.number, bad && styles.numberBad]}
      />
      {unit ? <Text style={type.small}>{unit}</Text> : null}
    </View>
  );
}

/** The exercises of the draft, each with its sets to change, add or take off. */
export function ExercisesEditor({ draft, onChange }: { draft: PastWorkout; onChange: (next: PastWorkout) => void }) {
  if (draft.exercises.length === 0) {
    return (
      <View style={editorStyles.card} testID="past-exercises">
        <Text accessibilityRole="header" style={editorStyles.cardTitle}>
          Exercises
        </Text>
        <Text style={type.small} testID="past-exercises-empty">
          No exercises yet. Type them above or add one below.
        </Text>
      </View>
    );
  }
  return (
    <View style={editorStyles.card} testID="past-exercises">
      <Text accessibilityRole="header" style={editorStyles.cardTitle}>
        Exercises
      </Text>
      {draft.exercises.map((exercise, e) => (
        <View key={exercise.id} style={styles.exercise} testID={`past-exercise-${exercise.id}`}>
          <View style={styles.exerciseHead}>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <SmallButton label={`Take ${exercise.name} off this workout`} text="Remove" testID={`past-remove-${exercise.id}`} onPress={() => onChange(removeExercise(draft, e))} />
          </View>
          <View style={styles.setHead}>
            <Text style={[type.label, styles.setNumber]}>Set</Text>
            <Text style={[type.label, styles.setCol]}>Weight ({draft.unit}, 0 is bodyweight)</Text>
            <Text style={[type.label, styles.setCol]}>Reps</Text>
            <View style={styles.setGap} />
          </View>
          {exercise.sets.map((set: PastSet, s) => (
            // Keyed with the number of sets, so taking a set off starts the boxes again from the numbers.
            <View key={`${s}-${exercise.sets.length}`} style={styles.setRow} testID={`past-set-${exercise.id}-${s + 1}`}>
              <Text style={styles.setNumber}>{s + 1}</Text>
              <View style={styles.setCol}>
                <NumberBox
                  value={set.weight}
                  label={`${exercise.name}, set ${s + 1}, weight in ${draft.unit}`}
                  testID={`past-weight-${exercise.id}-${s + 1}`}
                  onChange={(weight) => onChange(changeSet(draft, e, s, { weight }))}
                />
              </View>
              <View style={styles.setCol}>
                <NumberBox
                  value={set.reps}
                  label={`${exercise.name}, set ${s + 1}, reps`}
                  testID={`past-reps-${exercise.id}-${s + 1}`}
                  onChange={(reps) => onChange(changeSet(draft, e, s, { reps }))}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Take set ${s + 1} of ${exercise.name} off`}
                testID={`past-remove-set-${exercise.id}-${s + 1}`}
                onPress={() => onChange(removeSet(draft, e, s))}
                style={({ pressed }) => [styles.setGap, styles.removeSet, pressed && editorStyles.pressed]}>
                <Icon name="close" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          ))}
          <SmallButton
            label={exercise.sets.length >= maxSets ? `${exercise.name} has ${maxSets} sets, the most` : `Add a set to ${exercise.name}`}
            text="Add set"
            disabled={exercise.sets.length >= maxSets}
            testID={`past-add-set-${exercise.id}`}
            onPress={() => onChange(addSet(draft, e))}
          />
        </View>
      ))}
    </View>
  );
}

/** A search box to add an exercise from the library. */
export function AddExercise({ draft, onChange }: { draft: PastWorkout; onChange: (next: PastWorkout) => void }) {
  const [query, setQuery] = useState('');
  const results = query.trim() ? search(query).exercises.slice(0, 6) : [];
  return (
    <View style={editorStyles.card} testID="past-add">
      <TextField label="Add an exercise" value={query} placeholder="Search exercises, like bench press" onChangeText={setQuery} testID="past-add-search" />
      {results.map((result) => {
        const inIt = draft.exercises.some((exercise) => exercise.id === result.id);
        return (
          <View key={result.id} style={styles.resultRow}>
            <Text style={styles.resultName}>{result.name}</Text>
            <SmallButton
              label={inIt ? `${result.name} is already in this workout` : `Add ${result.name}`}
              text={inIt ? 'Added' : 'Add'}
              disabled={inIt}
              testID={`past-add-${result.id}`}
              onPress={() => {
                onChange(addExercise(draft, result.id, result.name));
                setQuery('');
              }}
            />
          </View>
        );
      })}
      {query.trim() && results.length === 0 ? (
        <Text style={type.small} testID="past-add-none">
          No exercise matches that.
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Weight moved by this workout and each exercise's best ever, worked out from the whole history with this change
 * in it, so the person sees records and stats follow an edit before saving.
 */
export function RecordsCard({ draft, corrected, units }: { draft: PastWorkout; corrected: ListWorkout[]; units: 'lb' | 'kg' }) {
  const moved = Number.isFinite(pastMoved(draft)) ? pastMoved(draft) : 0;
  return (
    <View style={editorStyles.card} testID="past-records" accessibilityLiveRegion="polite">
      <Text accessibilityRole="header" style={editorStyles.cardTitle}>
        With this change
      </Text>
      <View style={styles.recordRow}>
        <Text style={type.body}>Weight moved</Text>
        <Text style={styles.recordValue} testID="past-moved">
          {weightText(moved, draft.unit)}
        </Text>
      </View>
      {draft.exercises.map((exercise) => {
        const best = bestFor(corrected, exercise.id);
        const text = !best ? 'None yet' : best.weight > 0 ? `${weightText(best.weight, units)} x ${best.reps}` : `Bodyweight x ${best.reps}`;
        return (
          <View key={exercise.id} style={styles.recordRow}>
            <Text style={[type.body, styles.recordName]} numberOfLines={2}>
              {exercise.name}, best ever
            </Text>
            <Text style={styles.recordValue} testID={`past-best-${exercise.id}`}>
              {text}
            </Text>
          </View>
        );
      })}
      <Text style={type.small}>Stats, the calendar and Your stats use the saved change straight away.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  small: {
    minWidth: touchTarget + 12,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  smallOff: { borderColor: colors.line },
  smallText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accent },
  smallTextOff: { color: colors.textMuted },
  dayRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  off: { opacity: 0.25 },
  dayText: { flex: 1, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  exercise: { gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  exerciseHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  exerciseName: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  setHead: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  setNumber: { width: 32, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 18, color: colors.textMuted },
  setCol: { flex: 1, minWidth: 0 },
  setGap: { width: touchTarget },
  removeSet: { height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  numberWrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  number: {
    flex: 1,
    minWidth: 0,
    height: touchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
  },
  numberBad: { borderColor: colors.accent },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: touchTarget + 8 },
  resultName: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  recordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  recordName: { flex: 1 },
  recordValue: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
});
