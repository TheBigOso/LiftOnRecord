/**
 * Screen 4, Pick exercises (GYM-06, GYM-51, GYM-83, GYM-81). Slice 1: the frame, the step switch
 * and the muscle groups step. Slice 2: the exercise list. Your workout (GYM-90, GYM-89) lives in
 * ./your-workout and is switched off (GYM-327, ./your-workout/page-switch.ts).
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '@/constants/theme';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useScreenSize } from '@/hooks/use-screen-size';
import { Button } from '@/components/button';
import { NextBar } from '@/home/next-bar';
import { MuscleGroups } from '@/home/muscle-groups';
import { SearchBox } from '@/home/search-box';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { getSession, setSession, useSession } from '@/state/session';

import { ExerciseBar } from './exercise-bar';
import { ExerciseStep } from './exercise-step';
import { noteTopRow, topRowMoved } from './keep-row';
import { keyboardAway } from './keyboard-away';
import { listSizeFor } from './list-size';
import { GiveMeWorkoutCard } from './give-me-workout-card';
import { getDown, setDown, useListPlace } from './list-place';
import { useSaved } from './saved/saved-store';
import { WorkoutIdeas } from './ideas/workout-ideas-list';
import { SavedWorkouts } from './saved/saved-workouts';
import { stepShown } from './step-shown';
import { StepSwitch } from './step-switch';
import { yourWorkoutPage } from './your-workout/page-switch';
import { YourWorkoutBar, YourWorkoutStep } from './your-workout/your-workout-step';

export function PickScreen() {
  const size = useScreenSize();
  // The bar floats over the page, so it steps aside while the search box is being typed in (GYM-360).
  const keyboardOpen = useKeyboardOpen();
  const wide = size !== 'phone';
  const session = useSession();
  // Your workout (GYM-327) and the first page (GYM-362) are off: anything still asking for one gets the exercise step.
  const pickStep = stepShown(session.pickStep);
  // What is typed in the exercise step's search box (GYM-329). The bar at the bottom slims down while it has text.
  const { find, toTop } = useListPlace();
  const savedAsking = useSaved().asking;
  // Leaving Pick exercises puts it back on the first step. The step it was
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
  // The exercise list opens where it was left instead (GYM-481), as soon as enough of it is drawn to reach that far.
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const waiting = useRef<number | null>(null);
  const heights = useRef({ page: 0, view: 0 });
  const onList = pickStep === 'exercises';
  const restore = useCallback(() => {
    const y = waiting.current;
    if (y === null || (y > 0 && heights.current.page - heights.current.view < y - 1)) return;
    waiting.current = null;
    scroller.current?.scrollTo({ y, animated: false });
  }, []);
  useEffect(() => {
    if (!onList) scroller.current?.scrollTo({ y: 0, animated: false });
  }, [onList]);
  // In another size the rows are taller or lower: the exercise at the top stays there (GYM-494).
  const listSize = listSizeFor(session.exerciseListSize);
  const view = useRef<ComponentRef<typeof View>>(null);
  const content = useRef<ComponentRef<typeof View>>(null);
  const resting = useRef<ReturnType<typeof setTimeout> | null>(null);
  const padding = wide ? spacing.xl : spacing.lg;
  const noteTop = useCallback(() => noteTopRow(view.current, listSize), [listSize]);
  const keepTop = useCallback(() => {
    const moved = topRowMoved(content.current, listSize);
    if (moved === null) return;
    const y = Math.round(moved + padding);
    waiting.current = null;
    if (resting.current) clearTimeout(resting.current);
    setDown(y);
    const go = () => scroller.current?.scrollTo({ y, animated: false });
    go();
    // Once more when the new rows are on the screen: until then a phone may not scroll that far.
    requestAnimationFrame(go);
  }, [listSize, padding]);
  useLayoutEffect(keepTop, [keepTop]);
  useEffect(
    () => () => {
      if (resting.current) clearTimeout(resting.current);
    },
    []
  );
  // Only the page in sight says where the list is: one that stays loaded under another page keeps quiet.
  const inSight = useRef(false);
  useFocusEffect(
    useCallback(() => {
      inSight.current = true;
      waiting.current = onList ? getDown() : null;
      restore();
      // The size may have been changed in Workout settings meanwhile.
      const sized = requestAnimationFrame(keepTop);
      // A list that got shorter meanwhile never reaches that far: then its end is as close as it gets.
      const giveUp = setTimeout(() => {
        if (waiting.current !== null) scroller.current?.scrollToEnd({ animated: false });
        waiting.current = null;
      }, 1500);
      return () => {
        clearTimeout(giveUp);
        cancelAnimationFrame(sized);
        inSight.current = false;
      };
    }, [onList, restore, keepTop])
  );
  useEffect(() => {
    if (toTop === 0 || !onList) return;
    waiting.current = getDown();
    restore();
  }, [toTop, onList, restore]);

  // With no muscle group picked the exercise step lists every exercise (Ryan, 2026-12-26, GYM-372).
  const next = () => setSession({ pickStep: 'exercises', exercisesFrom: 'groups' });

  return (
    <View ref={view} style={styles.root} testID={`screen-${screens.pickExercises.number}`} {...(pickStep === 'exercises' ? keyboardAway : {})}>
      <ScrollView
        ref={scroller}
        contentContainerStyle={[styles.body, wide && styles.bodyWide]}
        scrollEventThrottle={64}
        onScroll={({ nativeEvent }) => {
          if (!inSight.current || !onList || waiting.current !== null) return;
          setDown(nativeEvent.contentOffset.y);
          if (resting.current) clearTimeout(resting.current);
          resting.current = setTimeout(noteTop, 150);
        }}
        onScrollBeginDrag={() => {
          // The person's own scrolling wins over a place still waiting for the list to be drawn.
          waiting.current = null;
        }}
        onLayout={({ nativeEvent }) => {
          heights.current.view = nativeEvent.layout.height;
          restore();
        }}
        onContentSizeChange={(_width, height) => {
          heights.current.page = height;
          restore();
        }}
        // With the keyboard up, the first tap on a filter or a result counts (GYM-371).
        keyboardShouldPersistTaps="handled">
        <View ref={content} style={styles.stack}>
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
            </>
          ) : pickStep === 'exercises' ? (
            <ExerciseStep onSettings={noteTop} />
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
  barSlot: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  barSlotWide: { left: spacing.xl, right: spacing.xl, bottom: spacing.xl },
});
