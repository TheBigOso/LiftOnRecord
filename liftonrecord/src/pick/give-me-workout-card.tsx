/**
 * Give me a workout on Pick exercises' muscle group step (GYM-905, #905; Ryan, 2026-12-11: "Pick the muscles that I
 * didn't use previously"). One tap picks the muscle groups trained least recently and fills them with exercises not
 * done lately. The groups can be ticked on or off, Shuffle rerolls the list and Swap changes one exercise. Use this
 * workout opens it on the Workout page, where the person still taps Start (GYM-327). Runs on the phone: no server or AI call.
 */

import { Image } from 'expo-image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { pictureFor, topRank } from '@/exercises/top50';
import { nextPictureFor, nextRank } from '@/exercises/top250';
import { useWorkoutDays } from '@/home/day-workouts';
import { joinGroups } from '@/home/groups';
import { getSession, setSession, useSession } from '@/state/session';
import { setTodayWorkout } from '@/state/today-workout';
import { Chip } from '@/workout/ui';

import {
  giveWorkout,
  leastRecentGroups,
  planFor,
  swapOne,
  workoutGroups,
  type Candidate,
  type DoneWorkout,
  type GivenWorkout,
  type Length,
} from './give-me-workout';
import { equipmentNames, exerciseById, exercisesIn } from './library';
import { setPicked } from './picks';
import { showLoaded } from './show-loaded';
import { StartAsk } from './start-ask';
import { addGivenToWorkout, startGivenAsNew } from './your-workout/actions';
import { yourWorkoutPage } from './your-workout/page-switch';

const lengths: Length[] = [20, 40, 60];

/** The person's own log as Give me a workout reads it: each finished workout's day, groups and exercises. */
function useDoneWorkouts(): { today: string; history: DoneWorkout[] } {
  const { today, days } = useWorkoutDays();
  const history = useMemo(
    () => [...days.values()].flat().map((workout) => ({ day: workout.day, groups: workout.groups, exerciseIds: workout.exercises.map((item) => item.id) })),
    [days]
  );
  return { today, history };
}

function candidatesFor(groups: readonly string[]): Candidate[] {
  return exercisesIn(groups).map((item) => ({ id: item.id, name: item.name, group: item.group, popular: topRank(item.id) >= 0 || nextRank(item.id) >= 0 }));
}

export function GiveMeWorkoutCard() {
  const session = useSession();
  const { today, history } = useDoneWorkouts();
  const [length, setLength] = useState<Length>(40);
  const [roll, setRoll] = useState(0);
  const [given, setGiven] = useState<GivenWorkout | null>(null);
  const [swaps, setSwaps] = useState(0);

  const make = (groups: string[], nextRoll: number, minutes: Length = length) => {
    const plan = planFor(minutes);
    setRoll(nextRoll);
    setGiven(giveWorkout({ candidates: candidatesFor(groups), groups, perGroup: plan.perGroup, history, today, roll: nextRoll }));
  };
  const start = (minutes: Length = length) => make(leastRecentGroups(history, today, planFor(minutes).groups), 0, minutes);

  // Home's Give me a workout button opens this step with the workout already made: the workout is made while rendering
  // (React's way to adjust state from outside it), then the ask is cleared once.
  const [askTaken, setAskTaken] = useState(false);
  if (session.giveMeAsk && !askTaken) {
    setAskTaken(true);
    start();
  } else if (!session.giveMeAsk && askTaken) {
    setAskTaken(false);
  }
  useEffect(() => {
    if (askTaken && getSession().giveMeAsk) setSession({ giveMeAsk: false });
  }, [askTaken]);

  const toggleGroup = (group: string) => {
    if (!given) return;
    const next = given.groups.includes(group) ? given.groups.filter((item) => item !== group) : [...given.groups, group];
    make(workoutGroups.filter((item) => next.includes(item)), roll);
  };
  const swap = (index: number) => {
    if (!given) return;
    setSwaps(swaps + 1);
    setGiven({ ...given, exercises: swapOne({ current: given.exercises, index, candidates: candidatesFor([given.exercises[index].group]), history, today, roll: roll * 1000 + swaps + 1 }) });
  };
  const ids = given?.exercises.map((item) => item.id) ?? [];
  const [asking, setAsking] = useState(false);
  const cancelAsk = useCallback(() => setAsking(false), []);
  const use = () => {
    if (!given || given.exercises.length === 0) return;
    if (!yourWorkoutPage() && session.workoutInProgress) {
      setAsking(true);
      return;
    }
    setPicked(ids);
    // A plan loaded earlier may have left its name; this workout has none (GYM-327).
    if (!session.workoutInProgress) setTodayWorkout({ name: '', currentExercise: '' });
    showLoaded(given.groups);
  };

  return (
    <View style={styles.card} testID="give-me-workout-card">
      <View style={styles.text}>
        <Text accessibilityRole="header" style={type.heading}>
          Give me a workout
        </Text>
        <Text style={type.small}>Picks the muscle groups you haven’t trained lately and fills them with exercises you haven’t done in a while.</Text>
      </View>
      <View style={styles.chips} accessibilityLabel="How long">
        {lengths.map((minutes) => (
          <Chip
            key={minutes}
            label={`${minutes} min`}
            selected={length === minutes}
            testID={`gmw-length-${minutes}`}
            onPress={() => {
              setLength(minutes);
              if (given) start(minutes);
            }}
          />
        ))}
      </View>
      {given === null ? (
        <Button label="Give me a workout" variant="primary" testID="give-me-workout" onPress={() => start()} />
      ) : (
        <View style={styles.result} testID="gmw-result" accessibilityLiveRegion="polite">
          <Text style={styles.title} testID="gmw-title">
            {given.groups.length > 0 ? joinGroups(given.groups) : 'No muscle groups'} · {given.exercises.length} {given.exercises.length === 1 ? 'exercise' : 'exercises'}
          </Text>
          <Text style={type.label}>Muscle groups (trained least recently are picked first)</Text>
          <View style={styles.chips}>
            {workoutGroups.map((group) => (
              <Chip
                key={group}
                label={group}
                selected={given.groups.includes(group)}
                testID={`gmw-group-${group.toLowerCase()}`}
                onPress={() => toggleGroup(group)}
              />
            ))}
          </View>
          {given.short.length > 0 ? (
            <Text style={styles.note} testID="gmw-short">
              Not many exercises fit {joinGroups(given.short)}, so this shows what there is.
            </Text>
          ) : null}
          <View style={styles.list}>
            {given.exercises.map((item, index) => {
              const picture = pictureFor(item.id) ?? nextPictureFor(item.id);
              const equipment = exerciseById(item.id)?.equipment;
              return (
                <View key={item.id} style={styles.row} testID={`gmw-row-${index}`}>
                  {picture !== undefined ? (
                    <View aria-hidden style={styles.picture}>
                      <Image source={picture} style={styles.pictureImage} contentFit="cover" accessible={false} />
                    </View>
                  ) : null}
                  <View style={styles.words}>
                    <Text numberOfLines={2} style={styles.name} testID={`gmw-name-${index}`}>
                      {item.name}
                    </Text>
                    <Text numberOfLines={1} style={type.small}>
                      {item.group}
                      {equipment !== undefined ? ` · ${equipmentNames[equipment]}` : ''}
                    </Text>
                  </View>
                  <Button label="Swap" variant="quiet" testID={`gmw-swap-${index}`} style={styles.swap} onPress={() => swap(index)} />
                </View>
              );
            })}
          </View>
          {asking && session.workoutInProgress && ids.length > 0 ? (
            <StartAsk
              onAdd={() => {
                setAsking(false);
                addGivenToWorkout(ids, given.groups);
              }}
              onNew={() => {
                setAsking(false);
                startGivenAsNew(ids, given.groups);
              }}
              onCancel={cancelAsk}
            />
          ) : null}
          <View style={styles.actions}>
            <Button label="Shuffle" variant="secondary" testID="gmw-shuffle" style={styles.action} onPress={() => given && make(given.groups, roll + 1)} />
            <Button label="Use this workout" variant="primary" testID="gmw-use" style={styles.action} onPress={use} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg + 4, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, gap: spacing.md },
  text: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  result: { gap: spacing.md },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  note: { ...type.small, color: colors.accentText },
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surfaceRaised, borderRadius: radius.md, padding: spacing.sm },
  picture: { width: 52, height: 52, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surface },
  pictureImage: { width: '100%', height: '100%' },
  words: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  swap: { flexShrink: 0 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { flexGrow: 1 },
});
