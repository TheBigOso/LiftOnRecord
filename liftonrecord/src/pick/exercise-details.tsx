/**
 * One exercise in more detail, over the exercise list (Ryan, 2026-12-26, GYM-389): the 3D model, how to do it, the
 * articles, the videos and the person's own stats. The list stays mounted underneath, so closing it returns to the same
 * search, filters, picks and place in the list. It is the Workout page's own parts, so both always say the same.
 */

import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { spacing, type } from '@/constants/theme';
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

import { kindLine, type Exercise } from './library';
import { togglePick } from './picks';

export function ExerciseDetails({ exercise, onClose }: { exercise: Exercise; onClose: () => void }) {
  return (
    <OverSheet
      title={exercise.name}
      closeLabel={`Close ${exercise.name} and go back to the exercise list`}
      testID="exercise-details"
      testPrefix="details"
      onClose={onClose}>
      <Details exercise={exercise} />
    </OverSheet>
  );
}

function Details({ exercise }: { exercise: Exercise }) {
  const { id, name, group } = exercise;
  const session = useSession();
  const today = useTodayWorkout();
  const openGoPro = useOpenGoPro();
  const [model, setModel] = useState<ModelState>(startingModel);
  const [howOpen, setHowOpen] = useState(true);
  const picked = session.pickedExercises.includes(id);

  // An exercise with no model yet shows a stand-in clip that moves while Play is on, as on the Workout page.
  const standIn = !hasModel(id);
  useEffect(() => {
    if (!model.playing || !standIn) return;
    const timer = setInterval(() => setModel((m) => ({ ...m, at: (m.at + (m.speed === '1x' ? 0.5 : 0.25)) % clipLength })), 500);
    return () => clearInterval(timer);
  }, [model.playing, standIn]);

  return (
    <ScrollView contentContainerStyle={styles.body} testID="details-scroll">
      <View style={styles.top}>
        <Text style={type.small}>
          {kindLine(exercise)}
        </Text>
        <Button
          label={picked ? 'Remove from today' : 'Pick this exercise'}
          variant={picked ? 'secondary' : 'primary'}
          testID="details-pick"
          onPress={() => togglePick(session.pickedExercises, id)}
        />
      </View>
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
  top: { gap: spacing.sm },
});
