/**
 * Step 3 of Pick exercises, Your workout (GYM-90, GYM-89, GYM-192, GYM-83, GYM-92).
 * Every picked exercise is a card, in the order picked; one card is open at a time and the first starts open.
 * The gear opens the Standard sets and reps panel. The bar at the bottom has Add more and Start workout.
 */

import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { TextField } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { open } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';
import { setTodayWorkout, useTodayWorkout } from '@/state/today-workout';

import { exerciseById } from '../library';
import { addToWorkout, startNewWorkout, startWorkout } from './actions';
import { ExerciseCard } from './exercise-card';
import { StandardPanel } from './standard-panel';
import { setView, useView } from './store';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** What a workout left unnamed is listed as: its muscle groups and the date (GYM-192). */
function unnamedTitle(picks: string[]): string {
  const groups: string[] = [];
  for (const id of picks) {
    const group = exerciseById(id)?.group;
    if (group && !groups.includes(group)) groups.push(group);
  }
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (groups.length === 0) return date;
  const names = groups.length > 1 ? `${groups.slice(0, -1).join(', ')} and ${groups[groups.length - 1]}` : groups[0];
  return `${names}, ${date}`;
}

export function YourWorkoutStep() {
  const session = useSession();
  const workout = useTodayWorkout();
  const view = useView();
  const picks = session.pickedExercises;
  const openId = view.openCard === null ? null : view.openCard && picks.includes(view.openCard) ? view.openCard : picks[0];

  return (
    <View style={styles.step} testID="pick-workout-step">
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={[type.title, styles.title]}>
          Your workout
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Standard sets and reps"
          testID="standard-gear"
          onPress={() => setView({ panelOpen: true })}
          style={({ pressed }) => [styles.gear, pressed && styles.pressed]}>
          <Icon name="gear" color={colors.onAccent} />
        </Pressable>
      </View>
      <Button label="Back to Pick exercises" variant="secondary" testID="back-to-exercises" onPress={() => setSession({ pickStep: 'exercises' })} />
      <TextField
        label="Workout name (optional)"
        testID="workout-name"
        value={workout.name}
        maxLength={60}
        placeholder={unnamedTitle(picks)}
        onChangeText={(name) => setTodayWorkout({ name })}
      />
      {picks.length === 0 ? (
        <View style={styles.empty} testID="workout-empty">
          <Text style={type.bodyBold}>Nothing picked yet.</Text>
          <Text style={type.small}>Add exercises from the list to build today&apos;s workout.</Text>
        </View>
      ) : (
        <View style={styles.cards} testID="workout-cards">
          {picks.map((id) => (
            <ExerciseCard
              key={id}
              id={id}
              open={openId === id}
              onToggle={() => setView({ openCard: openId === id ? null : id, openSet: null })}
            />
          ))}
        </View>
      )}
      {testBuild ? (
        <PlaceholderButton
          label={`Open ${screens.workout.number} ${screens.workout.name}`}
          testID={`open-${screens.workout.number}`}
          onPress={() => open(screens.workout.path)}
        />
      ) : null}
      <StandardPanel />
    </View>
  );
}

/** The bar at the bottom of Your workout: Add more and Start workout. */
export function YourWorkoutBar() {
  const session = useSession();
  const picks = session.pickedExercises;
  const count = picks.length;
  const [asking, setAsking] = useState(false);
  const startRef = useRef<{ focus?: () => void } | null>(null);
  // Cancel or Escape closes the question and puts keyboard focus back on Start workout (validation, GYM-90).
  const cancelAsk = () => {
    setAsking(false);
    if (Platform.OS === 'web') setTimeout(() => startRef.current?.focus?.(), 0);
  };
  useEffect(() => {
    if (!asking || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setAsking(false);
      setTimeout(() => startRef.current?.focus?.(), 0);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [asking]);
  // A workout already going: ask whether these join it or a new one starts (Ryan, 2026-12-08).
  const start = () => {
    if (session.workoutInProgress) setAsking(true);
    else startWorkout(picks, session.history);
  };
  return (
    <View style={styles.bar} testID="workout-bar">
      {asking && count > 0 ? (
        <View style={styles.ask} testID="start-ask" role="alertdialog" aria-label="You have a workout going">
          <Text style={type.bodyBold}>You have a workout going. Add these to it, or start a new one?</Text>
          <View style={styles.askRow}>
            <Button
              label="Add to my workout"
              variant="primary"
              testID="start-ask-add"
              style={styles.askButton}
              onPress={() => {
                setAsking(false);
                addToWorkout(picks, session.history);
              }}
            />
            <Button
              label="Start new"
              variant="secondary"
              testID="start-ask-new"
              style={styles.askButton}
              onPress={() => {
                setAsking(false);
                startNewWorkout(session);
              }}
            />
            <Button label="Cancel" variant="quiet" testID="start-ask-cancel" style={styles.askButton} onPress={cancelAsk} />
          </View>
        </View>
      ) : null}
      <Text accessibilityLiveRegion="polite" style={styles.count} testID="workout-count">
        {count === 1 ? '1 exercise' : `${count} exercises`} in today&apos;s workout
      </Text>
      <View style={styles.barRow}>
        <Button label="Add more" variant="secondary" testID="add-more" style={styles.addMore} onPress={() => setSession({ pickStep: 'exercises' })} />
        <Pressable
          ref={startRef as never}
          accessibilityRole="button"
          accessibilityLabel="Start workout"
          accessibilityState={{ disabled: count === 0 }}
          disabled={count === 0}
          testID="start-workout-pick"
          onPress={start}
          style={({ pressed }) => [styles.go, count === 0 && styles.goOff, pressed && count > 0 && styles.pressed]}>
          <Text style={[styles.goText, count === 0 && { color: colors.textMuted }]}>Start workout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, minWidth: 0 },
  gear: {
    width: touchTarget + 4,
    height: touchTarget + 4,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { gap: spacing.xs, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  cards: { gap: spacing.sm },
  pressed: { opacity: 0.7 },
  bar: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg + 4,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,122,26,0.55)',
  },
  count: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: '#FFA35C' },
  barRow: { flexDirection: 'row', gap: spacing.sm },
  ask: { gap: spacing.sm, paddingBottom: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  askRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // 200 wide: on a phone each button takes its own line, so Add to my workout is never cut.
  askButton: { flexGrow: 1, flexBasis: 200, paddingHorizontal: spacing.md },
  addMore: { flexBasis: 120, flexShrink: 0, paddingHorizontal: spacing.md },
  go: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.accent, paddingHorizontal: spacing.md },
  goOff: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line },
  goText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
});
