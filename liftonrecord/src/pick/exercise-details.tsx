/**
 * One exercise in more detail, over the exercise list (Ryan, 2026-12-26, GYM-389): the 3D model, how to do it, the
 * articles, the videos and the person's own stats. The list stays mounted underneath, so closing it returns to the same
 * search, filters, picks and place in the list. The bar at the bottom selects it, says that it is selected, and adds it to
 * the workout from here (GYM-480). It is the Workout page's own parts, so both always say the same.
 */

import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, spacing, type } from '@/constants/theme';
import { isRecovery } from '@/exercises/recovery';
import { useOpenGoPro } from '@/shell/navigate';
import { OverSheet } from '@/shell/over-sheet';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { clipLength, hasModel, ModelBox, startingModel, type ModelState } from '@/workout/model-box';
import { WhyItWorks, YourStats } from '@/workout/sections';
import { HowTo } from '@/workout/today-tiles';
import { Section } from '@/workout/ui';
import { WatchItDone } from '@/workout/watch-it-done';

import { ExerciseBar } from './exercise-bar';
import { numberedLine, type Exercise } from './library';
import { picksToAdd, togglePick } from './picks';

export function ExerciseDetails({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  return (
    <OverSheet
      title={exercise.name}
      closeLabel={`Close ${exercise.name} and go back to the exercise list`}
      testID="exercise-details"
      testPrefix="details"
      onClose={onClose}>
      <View style={styles.sheet}>
        <Details exercise={exercise} />
        <SelectBar exercise={exercise} />
      </View>
    </OverSheet>
  );
}

/** Always in sight: pick the exercise, then see that it is picked, with Add exercise right under it (GYM-480). */
function SelectBar({ exercise: { id } }: { exercise: Exercise }) {
  const session = useSession();
  const picked = session.pickedExercises.includes(id);
  const inWorkout = picked && session.workoutInProgress && !picksToAdd(session).includes(id);
  const toggle = () => togglePick(session.pickedExercises, id);
  return (
    <View style={styles.select} testID="details-select">
      {picked ? (
        <View style={styles.picked}>
          <Text accessibilityLiveRegion="polite" style={styles.pickedText} testID="details-picked">
            ✓ {inWorkout ? 'In your workout' : 'Picked for today'}
          </Text>
          <Button label="Remove" variant="quiet" testID="details-pick" style={styles.remove} onPress={toggle} />
        </View>
      ) : (
        <Button label="Pick this exercise" variant="primary" testID="details-pick" onPress={toggle} />
      )}
      {picked ? <ExerciseBar slim inDetails /> : null}
    </View>
  );
}

function Details({ exercise }: { exercise: Exercise }) {
  const { id, name, group } = exercise;
  const session = useSession();
  const today = useTodayWorkout();
  const openGoPro = useOpenGoPro();
  const [model, setModel] = useState<ModelState>(startingModel);
  const [howOpen, setHowOpen] = useState(true);

  // An exercise with no model yet shows a stand-in clip that moves while Play is on, as on the Workout page.
  const standIn = !hasModel(id);
  useEffect(() => {
    if (!model.playing || !standIn) return;
    const timer = setInterval(() => setModel((m) => ({ ...m, at: (m.at + (m.speed === '1x' ? 0.5 : 0.25)) % clipLength })), 500);
    return () => clearInterval(timer);
  }, [model.playing, standIn]);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.body} testID="details-scroll">
      <Text style={type.small} testID="details-line">
        {numberedLine(exercise)}
      </Text>
      <ModelBox slug={id} name={name} group={group} model={model} onModel={(change) => setModel((m) => ({ ...m, ...change }))} />
      {/* A sauna has no steps, muscles or videos (GYM-472). */}
      {isRecovery(id) ? null : (
        <>
          <HowTo id={id} name={name} open={howOpen} onToggle={() => setHowOpen(!howOpen)} onJump={(at) => setModel((m) => ({ ...m, at }))} />
          <WhyItWorks id={id} name={name} />
          {/* Watch it done is off the Workout page for now (GYM-332). Ryan asked for the videos here (2026-12-26). */}
          <Section title="Watch it done" testID="details-videos">
            <WatchItDone exerciseId={id} name={name} />
          </Section>
        </>
      )}
      <YourStats plan={session.plan} id={id} name={name} units={today.units} rows={today.sets[id] ?? []} onGoPro={openGoPro} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.lg, padding: spacing.lg, paddingBottom: spacing.xxl },
  sheet: { flex: 1, minHeight: 0 },
  scroll: { flex: 1 },
  select: { gap: spacing.sm, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: '#141414' },
  picked: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  pickedText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accentText },
  remove: { minWidth: 96, paddingHorizontal: spacing.md },
});
