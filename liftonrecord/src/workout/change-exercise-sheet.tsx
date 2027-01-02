/**
 * Change exercise (GYM-463, issue 1214). Ryan, 2026-12-31: a friend told him his machine has another name, "but I already
 * have all these reps and sets and everything attached to it." A list to find the right exercise in; tapping it moves
 * every set over. The same sheet is used on the Exercise page and for a finished workout, where it first asks which
 * exercise when there is more than one.
 */

import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { usePictureState } from '@/exercises/stills';
import { setsLine } from '@/home/calendar';
import { exerciseById, numberedLine, type Exercise } from '@/pick/library';
import { order } from '@/pick/order';
import { finder, libraryAll, matcher } from '@/search-all/filter';
import { OverSheet } from '@/shell/over-sheet';
import { useTodayWorkout, type FinishedWorkout } from '@/state/today-workout';

import { changeInFinished, useChangedInFinished, type Changed } from './change-exercise-store';
import { exerciseName } from './store';

/** How many show at first, and how many more each "Show more" adds. */
const pageSize = 40;

function SmallPicture({ id }: { id: string }) {
  const picture = usePictureState(id);
  return (
    <View aria-hidden style={styles.picture}>
      {picture ? <Image source={picture} style={styles.pictureImage} contentFit="cover" accessible={false} /> : null}
    </View>
  );
}

function Row({ id, name, line, testID, onPress }: { id: string; name: string; line: string; testID: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${line}`} testID={testID} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <SmallPicture id={id} />
      <View style={styles.words}>
        <Text style={styles.name}>{name}</Text>
        <Text style={type.small}>{line}</Text>
      </View>
    </Pressable>
  );
}

type FindProps = { from: string; there: string[]; onChange: (to: string) => void };

/** The list over the Exercise page. */
export function ChangeExerciseSheet({ onClose, ...find }: FindProps & { onClose: () => void }) {
  return (
    <OverSheet title="Change exercise" closeLabel="Close and keep the exercise" testID="change-exercise" testPrefix="change" onClose={onClose}>
      <FindRight {...find} />
    </OverSheet>
  );
}

/** Finds the right exercise. `there` are the exercises already in the workout, which are asked about first. */
function FindRight({ from, there, onChange }: FindProps) {
  const [find, setFind] = useState('');
  const [asking, setAsking] = useState<Exercise | null>(null);
  if (asking) {
    return (
      <View style={styles.body} testID="change-join">
        <Text style={type.bodyBold}>{asking.name} is already in this workout.</Text>
        <Text style={type.body}>The checked sets of {exerciseName(from)} go together with the sets it has.</Text>
        <Button label="Put the sets together" variant="primary" testID="change-join-yes" onPress={() => onChange(asking.id)} />
        <Button label="Pick another exercise" variant="secondary" testID="change-join-no" onPress={() => setAsking(null)} />
      </View>
    );
  }
  return (
    <ExerciseFinder
      intro={`Tap the right exercise. The sets of ${exerciseName(from)} move to it.`}
      from={from}
      there={there}
      find={find}
      onFind={setFind}
      onPick={(exercise) => {
        if (there.includes(exercise.id)) setAsking(exercise);
        else onChange(exercise.id);
      }}
    />
  );
}

/**
 * The list of exercises with its search box. With `from` it leaves that one out and lists the most like it first;
 * without it, every exercise, the most common first. Ones already in the workout (`there`) say so.
 */
export function ExerciseFinder({ intro, from, there, find, onFind, onPick }: { intro: string; from?: string; there: string[]; find: string; onFind: (text: string) => void; onPick: (exercise: Exercise) => void }) {
  const [shown, setShown] = useState(pageSize);
  const wrong = from === undefined ? undefined : exerciseById(from);
  const typed = find.trim() !== '';
  const list = useMemo(() => {
    const near = (exercise: Exercise) => (wrong ? (exercise.group === wrong.group ? 0 : 2) + (exercise.equipment === wrong.equipment ? 0 : 1) : 0);
    const all = libraryAll().filter((exercise) => exercise.id !== from);
    const found = typed ? all.filter(matcher(find)) : all.filter((exercise) => !wrong || exercise.group === wrong.group);
    // A name that matches comes before a nickname that does, and both before one with a typo (GYM-911); then the most like the wrong one, then the most common.
    const how = finder(typed ? find : '');
    const rank = new Map(found.map((exercise) => [exercise.id, 4 * Math.max(how(exercise), 0) + near(exercise)]));
    return found.sort((a, b) => rank.get(a.id)! - rank.get(b.id)! || order(a.id) - order(b.id));
  }, [find, typed, from, wrong]);
  return (
    <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" testID="change-scroll">
      <Text style={type.body}>{intro}</Text>
      <View style={styles.field}>
        <Icon name="search" size={20} color={colors.textMuted} />
        <TextInput
          testID="change-find"
          accessibilityLabel="Search exercises by name"
          placeholder="Search exercises by name"
          placeholderTextColor={colors.textMuted}
          value={find}
          onChangeText={(text) => {
            onFind(text);
            setShown(pageSize);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.input}
        />
      </View>
      {list.length === 0 ? (
        <Text style={type.body} testID="change-none" accessibilityLiveRegion="polite">
          No exercises match “{find.trim()}”.
        </Text>
      ) : (
        list.slice(0, shown).map((exercise) => (
          <Row
            key={exercise.id}
            id={exercise.id}
            name={exercise.name}
            line={`${numberedLine(exercise)}${there.includes(exercise.id) ? ' · In this workout' : ''}`}
            testID={`change-to-${exercise.id}`}
            onPress={() => onPick(exercise)}
          />
        ))
      )}
      {list.length > shown ? <Button label={`Show more (${list.length - shown} left)`} variant="secondary" testID="change-more" onPress={() => setShown(shown + pageSize)} /> : null}
    </ScrollView>
  );
}

/** What was just changed, with Undo. */
export function ChangedLine({ changed, testID }: { changed: Changed; testID: string }) {
  return (
    <View style={styles.changed} testID={testID} accessibilityLiveRegion="polite">
      <Text style={[type.small, styles.words]}>
        Changed from {exerciseName(changed.from)} to {exerciseName(changed.to)}.
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`Undo, back to ${exerciseName(changed.from)}`} testID={`${testID}-undo`} onPress={changed.undo} style={({ pressed }) => [styles.undo, pressed && styles.pressed]}>
        <Text style={styles.link}>Undo</Text>
      </Pressable>
    </View>
  );
}

/** On a server build the finished workout is also kept on the server, which has no way to change it yet. */
const canChange = process.env.EXPO_PUBLIC_USE_SERVER !== '1';

/** The button for a finished workout: on the page after Finish, and under a workout on its day. */
export function ChangeInFinished({ workout, testID }: { workout: FinishedWorkout; testID: string }) {
  const { units } = useTodayWorkout();
  const changed = useChangedInFinished(workout);
  const [step, setStep] = useState<'closed' | 'which' | number>('closed');
  if (!canChange || workout.exercises.length === 0) return null;
  const close = () => setStep('closed');
  const wrong = typeof step === 'number' ? workout.exercises[step] : undefined;
  return (
    <View style={styles.wrap}>
      <Button label="Change an exercise" variant="secondary" testID={testID} onPress={() => setStep(workout.exercises.length === 1 ? 0 : 'which')} />
      {changed ? <ChangedLine changed={changed} testID={`${testID}-changed`} /> : null}
      {/* One sheet for both steps: a sheet that goes away closes itself, which would end the second step too. */}
      {step === 'closed' ? null : (
        <OverSheet title="Change an exercise" closeLabel="Close and keep the workout" testID="change-exercise" testPrefix="change" onClose={close}>
          {wrong ? (
            <FindRight
              from={wrong.id}
              there={workout.exercises.map((exercise) => exercise.id)}
              onChange={(to) => {
                close();
                changeInFinished(workout, step as number, to);
              }}
            />
          ) : (
            <ScrollView contentContainerStyle={styles.body} testID="change-which">
              <Text style={type.body}>Which one is wrong?</Text>
              {workout.exercises.map((exercise, index) => (
                <Row
                  key={`${exercise.id}-${index}`}
                  id={exercise.id}
                  name={exerciseName(exercise.id)}
                  line={setsLine(exercise.sets, workout.units ?? units)}
                  testID={`change-from-${exercise.id}`}
                  onPress={() => setStep(index)}
                />
              ))}
            </ScrollView>
          )}
        </OverSheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  body: { gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.xxl },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget + 4,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, fontFamily: fonts.body, fontSize: 16, color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 72,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  picture: { width: 56, height: 56, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surfaceRaised },
  pictureImage: { width: '100%', height: '100%' },
  words: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  changed: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  undo: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  link: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  pressed: { opacity: 0.7 },
});
