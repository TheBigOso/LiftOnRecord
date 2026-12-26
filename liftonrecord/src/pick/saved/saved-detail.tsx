/**
 * Screen 4b, Saved workout (GYM-249). Tapping a saved workout on Pick exercises opens this page instead of loading
 * it at once: its name, muscle groups, exercises with their sets, reps and weights, and when it was last done, with
 * Start, Edit and Share. Start loads it as today's workout exactly as tapping the row did before (GYM-125, GYM-126):
 * blocked while a workout is in progress, asks first when exercises are already picked, then opens the Workout page (GYM-327).
 * Works from the stand-in list (switch off) and from the server list (switch on) through saved-store.ts.
 */

import { useLocalSearchParams } from 'expo-router';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { open, useGoTo } from '@/shell/navigate';
import { savedWorkoutsPath, screens } from '@/shell/routes';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { exerciseName } from '@/workout/store';

import { lastDoneText, setsLine } from './detail-text';
import { dayText, findSaved, loadSaved, markStarted, savedTitle, setViewing, useSaved } from './saved-store';
import { shareSaved } from './share';
import { yourWorkoutPage } from '../your-workout/page-switch';

/** The id from ?id=, else the workout last opened. */
export function useViewingId(): string {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const fromAddress = Array.isArray(params.id) ? params.id[0] : params.id;
  const store = useSaved();
  useEffect(() => {
    if (fromAddress) setViewing(fromAddress);
  }, [fromAddress]);
  return fromAddress || store.viewing;
}

/** Shown when the workout is not in the list: removed, from an old link, or nothing was opened. */
export function SavedMissing({ testID }: { testID: string }) {
  const goTo = useGoTo();
  return (
    <View style={styles.card} testID={testID} accessibilityRole="alert">
      <Text accessibilityRole="header" style={type.heading}>
        This workout is not in your saved workouts
      </Text>
      <Text style={type.body}>It may have been removed. Removed workouts stay in Profile, under Recently removed workouts, for 30 days.</Text>
      <Button label="See saved workouts" variant="primary" testID="saved-detail-to-list" onPress={() => goTo(savedWorkoutsPath)} />
    </View>
  );
}

export function SavedLoading() {
  return (
    <View style={styles.card} testID="saved-detail-loading">
      <Text accessibilityLiveRegion="polite" style={type.body}>
        Loading your saved workout.
      </Text>
    </View>
  );
}

export function SavedDetailScreen() {
  const size = useScreenSize();
  const wide = size !== 'phone';
  const store = useSaved();
  const session = useSession();
  const units = useTodayWorkout().units;
  const goTo = useGoTo();
  const id = useViewingId();
  const workout = findSaved(id, store);
  // The question and the message belong to the workout they were raised on: another workout shows neither.
  const [askingFor, setAskingFor] = useState('');
  const [said, setSaid] = useState({ id: '', text: '' });
  const asking = askingFor !== '' && askingFor === id;
  const message = said.id === id ? said.text : '';
  const setAsking = (on: boolean) => setAskingFor(on ? id : '');
  const setMessage = (text: string) => setSaid({ id, text });
  const askRef = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (asking && Platform.OS === 'web') {
      const element = askRef.current as unknown as HTMLElement | null;
      element?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    }
  }, [asking]);

  const start = (replace = false) => {
    if (!workout) return;
    const result = loadSaved(workout, session, replace);
    if (result === 'blocked') {
      setAsking(false);
      setMessage('Finish or stop your workout first.');
    } else if (result === 'ask') {
      setMessage('');
      setAsking(true);
    } else {
      setAsking(false);
      setMessage('');
      markStarted(id);
      // loadSaved has already opened the next page (GYM-327, GYM-362).
      if (yourWorkoutPage()) goTo(screens.pickExercises.path);
    }
  };

  const share = async () => {
    if (!workout) return;
    setAsking(false);
    setMessage((await shareSaved(workout)).message);
  };

  const picked = session.pickedExercises.length;
  let body: React.ReactNode;
  if (!workout) {
    body = store.loaded ? <SavedMissing testID="saved-detail-missing" /> : <SavedLoading />;
  } else {
    const title = savedTitle(workout);
    const count = workout.exercises.length;
    const meta = [`${count} ${count === 1 ? 'exercise' : 'exercises'}`, lastDoneText(store.lastDone[id]), `Saved ${dayText(workout.savedOn)}`];
    body = (
      <>
        <View style={styles.head}>
          {id === 'coach' ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>From your AI coach</Text>
            </View>
          ) : null}
          <Text accessibilityRole="header" style={styles.name} testID="saved-detail-name">
            {title}
          </Text>
          <Text style={styles.groups} testID="saved-detail-groups">
            {workout.groups.join(', ')}
          </Text>
          <View style={styles.metaRow} testID="saved-detail-meta">
            {meta.map((part, index) => (
              <Text key={part} style={[styles.meta, index === 1 && styles.metaStrong]} testID={index === 1 ? 'saved-detail-last-done' : undefined}>
                {part}
              </Text>
            ))}
          </View>
        </View>
        <View style={[styles.actions, wide && styles.actionsWide]}>
          <Button label="Start" variant="primary" testID="saved-start" style={[styles.start, wide && styles.actionWide]} onPress={() => start()} />
          <View style={[styles.pair, wide && styles.pairWide]}>
            <Button label="Edit" testID="saved-edit" style={[styles.half, wide && styles.actionWide]} onPress={() => open(`${screens.savedWorkoutEdit.path}?id=${encodeURIComponent(id)}`)} />
            <Button label="Share" testID="saved-share" style={[styles.half, wide && styles.actionWide]} onPress={() => void share()} />
          </View>
        </View>
        {asking ? (
          <View ref={askRef} accessibilityRole="alert" style={styles.ask} testID="saved-ask-replace">
            <Text style={type.heading}>Replace today’s picks?</Text>
            <Text style={type.small}>
              Starting {title} replaces the {picked === 1 ? '1 exercise' : `${picked} exercises`} picked today, with {picked === 1 ? 'its' : 'their'} sets.
            </Text>
            <View style={styles.askButtons}>
              <Button label="Replace" variant="primary" testID="saved-replace" style={styles.askButton} onPress={() => start(true)} />
              <Button label="Cancel" testID="saved-replace-cancel" style={styles.askButton} onPress={() => setAsking(false)} />
            </View>
          </View>
        ) : null}
        {message ? (
          <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message} testID="saved-message">
            {message}
          </Text>
        ) : null}
        <View style={styles.section}>
          <Text accessibilityRole="header" style={type.heading}>
            Exercises
          </Text>
          {count === 0 ? (
            <Text style={type.small} testID="saved-detail-no-exercises">
              No exercises in this workout. Tap Edit to add some.
            </Text>
          ) : (
            <View style={styles.list} testID="saved-detail-exercises">
              {workout.exercises.map((exercise, index) => (
                <View key={exercise.id} style={styles.row} testID={`saved-detail-exercise-${exercise.id}`}>
                  <Text style={styles.number}>{index + 1}</Text>
                  <View style={styles.rowText}>
                    <Text style={styles.exerciseName}>{exerciseName(exercise.id)}</Text>
                    <Text style={type.small}>{setsLine(exercise.sets, workout.units, units)}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </>
    );
  }

  return (
    <View style={styles.root} testID={`screen-${screens.savedWorkout.number}`}>
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>{body}</View>
      </ScrollView>
    </View>
  );
}

export const detailStyles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: colors.accentText,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 120 },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  stack: { gap: spacing.xl, width: '100%', maxWidth: 880, alignSelf: 'center' },
  card: detailStyles.card,
  head: { gap: spacing.xs },
  tag: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.accentLine, marginBottom: spacing.xs },
  tagText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.text },
  name: { ...type.title, fontSize: 32, lineHeight: 36 },
  groups: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.xs },
  meta: { ...type.small },
  metaStrong: { color: colors.text },
  actions: { gap: spacing.sm },
  actionsWide: { flexDirection: 'row', flexWrap: 'wrap' },
  start: { width: '100%' },
  actionWide: { width: 'auto', minWidth: 160, flexGrow: 0 },
  pair: { flexDirection: 'row', gap: spacing.sm },
  pairWide: { flexGrow: 0 },
  half: { flexGrow: 1, flexBasis: 0 },
  ask: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  askButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  askButton: { flexGrow: 1, flexBasis: 120 },
  message: detailStyles.message,
  section: { gap: spacing.sm },
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: -1,
  },
  number: { width: 24, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 21, color: colors.textMuted },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  exerciseName: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
});
