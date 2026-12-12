/**
 * Screen 3c, Past workout, and screen 3d, Log a past workout (GYM-912).
 *
 * Past workout opens one workout of the list (?key=): change its day, name, exercises and sets, see weight moved
 * and best sets worked out again with the change, then Save. Remove takes it off the list, with Undo on the list.
 *
 * Log a past workout adds a missed day: pick the day, then type the workout as text ("Bench 60x8, 60x8, 62.5x6",
 * one exercise a line; a decimal comma works too). Check reads it with plain code and shows each line's exercise
 * and sets, or what is wrong, before anything is added. Exercises can also be added from the library and every set
 * changed before saving.
 */

import { useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { addDays, todayKey } from '@/home/calendar';
import { useWorkoutDays, type DayWorkout } from '@/home/day-workouts';
import { search } from '@/home/search';
import { useScreenSize } from '@/hooks/use-screen-size';
import { exerciseById } from '@/pick/library';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { TextField } from '@/components/text-field';
import { Chip } from '@/workout/ui';

import { AddExercise, DayPicker, ExercisesEditor, RecordsCard, editorStyles } from './editor';
import {
  addExercise,
  cleanDraft,
  draftProblem,
  exercisesFromLines,
  groupsOf,
  lineUsable,
  parseWorkoutText,
  pastTitle,
  saveToLog,
  setsPreview,
  toPast,
  type Match,
  type ParsedLine,
  type PastLog,
  type PastWorkout,
} from './logic';
import { correctedWorkouts, newLoggedKey, removeFromList, savePast, usePastLog } from './store';

/** The groups after an edit: from the exercises, or the ones it had when none of its exercises has a known group. */
function withGroups(draft: PastWorkout): PastWorkout {
  const groups = groupsOf(draft.exercises, (id) => exerciseById(id)?.group);
  return { ...draft, groups: groups.length ? groups : draft.groups };
}

/** The editable copy of a listed workout: the saved correction when there is one, else the workout as listed. */
function draftFor(workout: DayWorkout, units: 'lb' | 'kg', log: PastLog): PastWorkout {
  const saved = log.edited[workout.key] ?? log.added.find((item) => item.key === workout.key);
  if (saved) return saved;
  return toPast(workout, workout.day, units, workout.today?.name ?? '');
}

/** Weight moved and best sets with the draft saved into the person's log. */
function useCorrectedWith(draft: PastWorkout) {
  const session = useSession();
  const today = useTodayWorkout();
  const log = usePastLog();
  const day = todayKey();
  return correctedWorkouts(today.finished, session.history, today.units, saveToLog(log, withGroups(cleanDraft(draft))), day);
}

function Layout({ wide, testID, main, side }: { wide: boolean; testID: string; main: ReactNode; side: ReactNode }) {
  const size = useScreenSize();
  return (
    <View style={editorStyles.root} testID={testID}>
      <ScrollView contentContainerStyle={[editorStyles.body, wide && editorStyles.bodyWide]} keyboardShouldPersistTaps="handled">
        <View style={editorStyles.stack}>
          {size === 'desktop' ? (
            <View style={editorStyles.columns}>
              <View style={editorStyles.main}>{main}</View>
              <View style={editorStyles.side}>{side}</View>
            </View>
          ) : (
            <>
              {main}
              {side}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

export function PastWorkoutScreen() {
  const { key } = useLocalSearchParams<{ key?: string }>();
  const { units, days } = useWorkoutDays();
  const size = useScreenSize();
  const goTo = useGoTo();
  const log = usePastLog();
  const workout = [...days.values()].flat().find((item) => item.key === key);
  if (!workout) {
    return (
      <Layout
        wide={size !== 'phone'}
        testID={`screen-${screens.pastWorkout.number}`}
        main={
          <View style={editorStyles.card} testID="past-missing">
            <Text style={type.body}>This workout is not in your history any more.</Text>
            <Button label="Past workouts" testID="past-missing-back" onPress={() => goTo(screens.pastWorkouts.path)} />
          </View>
        }
        side={null}
      />
    );
  }
  // Keyed by the workout, so opening another one starts a fresh copy.
  return <EditPast key={workout.key} start={draftFor(workout, units, log)} />;
}

function EditPast({ start }: { start: PastWorkout }) {
  const size = useScreenSize();
  const goTo = useGoTo();
  const { units } = useTodayWorkout();
  const [draft, setDraft] = useState(start);
  const [message, setMessage] = useState('');
  const corrected = useCorrectedWith(draft);
  const change = (next: PastWorkout) => {
    setMessage('');
    setDraft(next);
  };
  const save = () => {
    const problem = draftProblem(draft, todayKey());
    if (problem) {
      setMessage(problem);
      return;
    }
    savePast(withGroups(cleanDraft(draft)));
    goTo(screens.pastWorkouts.path);
  };
  const remove = () => {
    removeFromList(draft.key, pastTitle(start));
    goTo(screens.pastWorkouts.path);
  };

  return (
    <Layout
      wide={size !== 'phone'}
      testID={`screen-${screens.pastWorkout.number}`}
      main={
        <>
          <Text accessibilityRole="header" style={type.title} testID="past-title">
            {pastTitle(draft)}
          </Text>
          <DayPicker day={draft.day} today={todayKey()} onChange={(day) => change({ ...draft, day })} />
          <View style={editorStyles.card}>
            <TextField label="Workout name (optional)" value={draft.name} maxLength={80} placeholder={pastTitle({ ...draft, name: '' })} onChangeText={(name) => change({ ...draft, name })} testID="past-name" />
          </View>
          <ExercisesEditor draft={draft} onChange={change} />
          <AddExercise draft={draft} onChange={change} />
        </>
      }
      side={
        <>
          <RecordsCard draft={draft} corrected={corrected} units={units} />
          {message ? (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={editorStyles.message} testID="past-message">
              {message}
            </Text>
          ) : null}
          <View style={editorStyles.actions}>
            <Button label="Save" variant="primary" testID="past-save" onPress={save} />
            <Button label="Cancel" testID="past-cancel" onPress={() => goTo(screens.pastWorkouts.path)} />
            <Button label="Remove workout" variant="quiet" testID="past-delete" onPress={remove} />
          </View>
        </>
      }
    />
  );
}

/** Lower-case words of a name: "Pull-up" is "pull up". */
function words(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
}

/**
 * The exercises a typed name could be, best first: ones the person has done before whose name has every typed word
 * (as the start of a word, so "bench" finds Barbell Bench Press), then the library's matches. Three at most.
 */
function useFinder(): (name: string) => Match[] {
  const { days } = useWorkoutDays();
  const done = new Map<string, string>();
  for (const workout of [...days.values()].flat()) for (const exercise of workout.exercises) done.set(exercise.id, exercise.name);
  return (name: string) => {
    const typed = words(name);
    const mine = [...done.entries()]
      .filter(([, shown]) => {
        const text = ` ${words(shown).join(' ')}`;
        return typed.length > 0 && typed.every((word) => text.includes(` ${word}`));
      })
      .map(([id, shown]) => ({ id, name: shown }));
    const found = search(name).exercises.filter((item) => !mine.some((m) => m.id === item.id));
    return [...mine, ...found].slice(0, 3);
  };
}

export function LogPastWorkoutScreen() {
  const size = useScreenSize();
  const goTo = useGoTo();
  const { units } = useTodayWorkout();
  const today = todayKey();
  const find = useFinder();
  const [draft, setDraft] = useState<PastWorkout>(() => ({ key: newLoggedKey(), day: addDays(today, -1), name: '', groups: [], unit: units, exercises: [] }));
  const [text, setText] = useState('');
  const [lines, setLines] = useState<ParsedLine[] | null>(null);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [message, setMessage] = useState('');
  const corrected = useCorrectedWith(draft);

  const change = (next: PastWorkout) => {
    setMessage('');
    setDraft(next);
  };
  const check = () => {
    setMessage('');
    setPicked({});
    setLines(text.trim() ? parseWorkoutText(text, draft.unit, find) : []);
  };
  const usable = (lines ?? []).filter(lineUsable);
  const useLines = () => {
    if (!lines) return;
    let next = draft;
    for (const exercise of exercisesFromLines(lines, picked)) next = addExercise(next, exercise.id, exercise.name, exercise.sets);
    change(next);
    setText('');
    setLines(null);
  };
  const save = () => {
    const problem = draftProblem(draft, today);
    if (problem) {
      setMessage(problem);
      return;
    }
    savePast(withGroups(cleanDraft(draft)));
    goTo(screens.pastWorkouts.path);
  };

  return (
    <Layout
      wide={size !== 'phone'}
      testID={`screen-${screens.logPastWorkout.number}`}
      main={
        <>
          <DayPicker day={draft.day} today={today} onChange={(day) => change({ ...draft, day })} />
          <View style={editorStyles.card} testID="past-type">
            <Text accessibilityRole="header" style={editorStyles.cardTitle}>
              Type it
            </Text>
            <Text style={type.small}>
              One exercise a line: the name, then each set as weight x reps. Weights are in {draft.unit}; bw is bodyweight; 60x8x3 is three sets.
            </Text>
            <TextInput
              accessibilityLabel="Type the workout, one exercise a line"
              value={text}
              multiline
              numberOfLines={4}
              placeholder={'Bench 60x8, 60x8, 62.5x6\nSquat 100x5x3\nPull-up bw x 10, bw x 8'}
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              testID="past-text"
              onChangeText={(next) => {
                setText(next);
                setLines(null);
              }}
              style={styles.textBox}
            />
            <Button label="Check" testID="past-check" onPress={check} />
            {lines ? <Preview lines={lines} unit={draft.unit} picked={picked} onPick={(line, id) => setPicked({ ...picked, [line]: id })} /> : null}
            {lines && usable.length > 0 ? (
              <Button
                label={usable.length === 1 ? 'Add this exercise' : `Add these ${usable.length} exercises`}
                variant="primary"
                testID="past-use-lines"
                onPress={useLines}
              />
            ) : null}
          </View>
          <ExercisesEditor draft={draft} onChange={change} />
          <AddExercise draft={draft} onChange={change} />
          <View style={editorStyles.card}>
            <TextField label="Workout name (optional)" value={draft.name} maxLength={80} placeholder={pastTitle(withGroups({ ...draft, name: '' }))} onChangeText={(name) => change({ ...draft, name })} testID="past-name" />
          </View>
        </>
      }
      side={
        <>
          <RecordsCard draft={draft} corrected={corrected} units={units} />
          {message ? (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={editorStyles.message} testID="past-message">
              {message}
            </Text>
          ) : null}
          <View style={editorStyles.actions}>
            <Button label="Save workout" variant="primary" testID="past-save" onPress={save} />
            <Button label="Cancel" testID="past-cancel" onPress={() => goTo(screens.pastWorkouts.path)} />
          </View>
        </>
      }
    />
  );
}

/** What Check read: each line's exercise (with the other matches to pick) and sets, or what is wrong with it. */
function Preview({ lines, unit, picked, onPick }: { lines: ParsedLine[]; unit: 'lb' | 'kg'; picked: Record<number, string>; onPick: (line: number, id: string) => void }) {
  if (lines.length === 0) {
    return (
      <Text style={editorStyles.message} testID="past-preview-empty">
        Type at least one exercise first.
      </Text>
    );
  }
  return (
    <View style={styles.preview} testID="past-preview" accessibilityLiveRegion="polite">
      {lines.map((line) => {
        const chosen = line.matches.find((item) => item.id === picked[line.line]) ?? line.matches[0];
        return (
          <View key={line.line} style={styles.previewLine} testID={`past-line-${line.line}`}>
            <Text style={type.label}>
              Line {line.line}: {line.text}
            </Text>
            {lineUsable(line) ? (
              <>
                <Text style={styles.previewName} testID={`past-line-${line.line}-name`}>
                  {chosen.name}
                </Text>
                <Text style={type.body} testID={`past-line-${line.line}-sets`}>
                  {setsPreview(line.sets, unit)}
                </Text>
                {line.matches.length > 1 ? (
                  <View style={styles.chips}>
                    {line.matches.map((match) => (
                      <Chip key={match.id} label={match.name} selected={match.id === chosen.id} testID={`past-line-${line.line}-pick-${match.id}`} onPress={() => onPick(line.line, match.id)} />
                    ))}
                  </View>
                ) : null}
              </>
            ) : null}
            {line.problem ? (
              <Text style={editorStyles.message} testID={`past-line-${line.line}-problem`}>
                {line.problem}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  textBox: {
    minHeight: 120,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    padding: spacing.md,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  preview: { gap: spacing.md },
  previewLine: { gap: spacing.xs, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  previewName: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
