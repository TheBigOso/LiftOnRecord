/**
 * Save workout, under a finished workout on its day (Ryan, 2026-12-26, GYM-395). It does the same as Save as a workout
 * on the page after Finish. Whether it is saved is read from Saved workouts itself, so it is still right after the app
 * was closed, and the button comes back when the saved workout is removed.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, spacing } from '@/constants/theme';
import { savedTitle, useSaved, type SavedWorkout } from '@/pick/saved/saved-store';
import { saveCopy } from '@/stats/actions';
import type { StatsWorkout } from '@/stats/data';

const pounds = (weight: number, units: 'lb' | 'kg') => (units === 'kg' ? weight * 2.20462 : weight);

/** The same exercises in the same order, with every checked set in it. Only checked sets come back from the server. */
function sameWorkout(saved: SavedWorkout, workout: StatsWorkout, units: 'lb' | 'kg'): boolean {
  if (saved.exercises.length !== workout.exercises.length) return false;
  return workout.exercises.every((exercise, index) => {
    const other = saved.exercises[index];
    if (other.id !== exercise.id) return false;
    const left = [...other.sets];
    return exercise.sets
      .filter((set) => set.done)
      .every((set) => {
        const at = left.findIndex((item) => item.reps === set.reps && item.minutes === set.minutes && !!item.half === !!set.half && Math.abs(pounds(item.weight, saved.units) - pounds(set.weight, units)) < 0.2);
        if (at < 0) return false;
        left.splice(at, 1);
        return true;
      });
  });
}

export function SaveWorkoutButton({ workout, units, index }: { workout: StatsWorkout; units: 'lb' | 'kg'; index: number }) {
  const { saved } = useSaved();
  // Nothing checked off is nothing to save.
  if (!workout.exercises.some((exercise) => exercise.sets.some((set) => set.done))) return null;
  const kept = saved.find((item) => sameWorkout(item, workout, units));
  return (
    <View style={styles.wrap}>
      {kept ? (
        <Text accessibilityLiveRegion="polite" style={styles.saved} testID={`day-saved-as-${index}`}>
          ✓ Saved as {savedTitle(kept)}
        </Text>
      ) : (
        <Button label="Save workout" variant="primary" testID={`day-save-${index}`} onPress={() => saveCopy(workout, units)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.sm },
  saved: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent, paddingVertical: spacing.md },
});
