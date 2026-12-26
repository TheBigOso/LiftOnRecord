/**
 * Screen 4, Pick exercises (GYM-06, GYM-51, GYM-83, GYM-81). Slice 1: the frame, the step switch
 * and the muscle groups step. Slice 2: the exercise list. Your workout (GYM-90, GYM-89) lives in
 * ./your-workout and is switched off (GYM-327, ./your-workout/page-switch.ts).
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize } from '@/constants/theme';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useScreenSize } from '@/hooks/use-screen-size';
import { Button } from '@/components/button';
import { NextBar } from '@/home/next-bar';
import { MuscleGroups } from '@/home/muscle-groups';
import { SearchBox } from '@/home/search-box';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { getSession, setSession, useSession, type Session } from '@/state/session';

import { ExerciseBar, ExerciseStep } from './exercise-step';
import { pickFirstPage } from './first-page-switch';
import { GiveMeWorkoutCard } from './give-me-workout-card';
import { useSaved } from './saved/saved-store';
import { WorkoutIdeas } from './ideas/workout-ideas-list';
import { SavedWorkouts } from './saved/saved-workouts';
import { StepSwitch } from './step-switch';
import { yourWorkoutPage } from './your-workout/page-switch';
import { YourWorkoutBar, YourWorkoutStep } from './your-workout/your-workout-step';

function stepShown(step: Session['pickStep']): Session['pickStep'] {
  if (step === 'workout' && !yourWorkoutPage()) return 'exercises';
  if (step === 'groups' && !pickFirstPage()) return 'exercises';
  return step;
}

export function PickScreen() {
  const size = useScreenSize();
  // The bar floats over the page, so it steps aside while the search box is being typed in (GYM-360).
  const keyboardOpen = useKeyboardOpen();
  const wide = size !== 'phone';
  const session = useSession();
  // Your workout (GYM-327) and the first page (GYM-362) are off: anything still asking for one gets the exercise step.
  const pickStep = stepShown(session.pickStep);
  // What is typed in the exercise step's search box (GYM-329). The bar at the bottom slims down while it has text.
  const [find, setFind] = useState('');
  const savedAsking = useSaved().asking;
  // The "pick a group first" message shows only while the picks are still the empty set it was raised for.
  const [asked, setAsked] = useState(false);
  const message = asked && session.selectedGroups.length === 0 ? 'Pick a muscle group first.' : '';
  // Leaving Pick exercises puts it back on the first step and empties the search box for the next visit. The step it was
  // left on is kept, so Back from the screen it opened (How to do it, Start workout, Search all) returns there (GYM-248).
  useFocusEffect(
    useCallback(() => () => setSession({ pickStepLeft: stepShown(getSession().pickStep), pickStep: 'groups', searchText: '' }), [])
  );

  // Start workout (Ryan, 2026-12-14, GYM-309): the Muscle group page, then Pick exercises, then the Workout page (GYM-327).
  const goTo = useGoTo();
  const startWorkout = () => {
    setSession({ startWorkoutFlow: true });
    goTo(screens.muscleGroup.path);
  };

  // Each step starts at its top, so the starred exercises are in sight however far down Muscle groups was (GYM-341).
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => scroller.current?.scrollTo({ y: 0, animated: false }), [pickStep]);

  const next = () => {
    // With exercises already picked (by the coach, say) the exercise step opens without a muscle group too.
    if (session.selectedGroups.length === 0 && session.pickedExercises.length === 0) {
      setAsked(true);
      return;
    }
    setAsked(false);
    setSession({ pickStep: 'exercises', exercisesFrom: 'groups' });
  };

  return (
    <View style={styles.root} testID={`screen-${screens.pickExercises.number}`}>
      <ScrollView ref={scroller} contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>
          {/* The Groups and Exercises line is gone (Ryan, 2026-12-22, GYM-341). The three-step one comes back with Your workout. */}
          {yourWorkoutPage() ? <StepSwitch /> : null}
          {pickStep === 'groups' ? (
            <>
              {size === 'phone' ? <SearchBox /> : null}
              <Button label="Start workout" variant="primary" testID="start-workout-flow" onPress={startWorkout} />
              <GiveMeWorkoutCard />
              <SavedWorkouts />
              <WorkoutIdeas />
              <MuscleGroups maxColumns={wide ? 3 : 2} />
              {message ? (
                <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message} testID="pick-message">
                  {message}
                </Text>
              ) : null}
            </>
          ) : pickStep === 'exercises' ? (
            <ExerciseStep find={find} onFind={setFind} />
          ) : (
            <YourWorkoutStep />
          )}
        </View>
      </ScrollView>
      {keyboardOpen ? null : pickStep === 'groups' && session.searchText.trim() === '' && !savedAsking ? (
        <View style={[styles.barSlot, wide && styles.barSlotWide]} pointerEvents="box-none">
          <NextBar onPick={next} />
        </View>
      ) : pickStep === 'exercises' ? (
        <View style={[styles.barSlot, wide && styles.barSlotWide]} pointerEvents="box-none">
          <ExerciseBar slim={find.trim() !== ''} />
        </View>
      ) : pickStep === 'workout' ? (
        <View style={[styles.barSlot, wide && styles.barSlotWide]} pointerEvents="box-none">
          <YourWorkoutBar />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 190 },
  bodyWide: { padding: spacing.xl, paddingBottom: 190 },
  stack: { gap: spacing.xl },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  barSlot: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  barSlotWide: { left: spacing.xl, right: spacing.xl, bottom: spacing.xl },
});
