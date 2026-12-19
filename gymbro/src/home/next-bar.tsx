/**
 * The bar at the bottom of Home: how many muscle groups are picked, Clear, and Next (GYM-86, GYM-92).
 * With a workout in progress, Next asks whether to resume it or stop it first.
 * Orange is kept for the buttons (GYM-254): the count and the frame are white and grey.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { openPickExercises } from '@/pick/enter';
import { setSession, useSession } from '@/state/session';
import { stopWorkout } from '@/workout/store';

/**
 * On Home the bar opens Pick exercises. On Pick exercises (`onPick`) it moves to the exercise step instead.
 * `canOpen` is asked before Pick exercises opens; false keeps the person where they are (the Muscle group page, GYM-308).
 */
export function NextBar({ onPick, canOpen }: { onPick?: () => void; canOpen?: () => boolean }) {
  const session = useSession();
  const goTo = useGoTo();
  const asking = !onPick && session.resumeOrStopAsk && session.workoutInProgress;
  const count = session.selectedGroups.length;

  const next = () => {
    if (onPick) {
      onPick();
      return;
    }
    if (canOpen && !canOpen()) return;
    if (session.workoutInProgress) {
      setSession({ resumeOrStopAsk: true });
      return;
    }
    openPickExercises(session.selectedGroups);
    goTo(screens.pickExercises.path);
  };

  return (
    <View style={styles.bar} testID="next-bar">
      <View style={styles.row}>
        <View style={styles.counts}>
          <Text accessibilityLiveRegion="polite" testID="groups-count" style={styles.count}>
            {count === 1 ? '1 muscle group' : `${count} muscle groups`} picked
          </Text>
          {count > 0 ? (
            <Text numberOfLines={1} style={type.label} testID="groups-list">
              {session.selectedGroups.join(', ')}
            </Text>
          ) : null}
        </View>
        <Button
          label="Clear"
          variant="quiet"
          testID="clear-groups"
          style={styles.clear}
          onPress={() => setSession({ selectedGroups: [], todayMessage: '' })}
        />
      </View>
      {asking ? (
        <View accessibilityRole="alert" style={styles.ask} testID="resume-or-stop-ask">
          <Text style={type.heading}>You have a workout in progress</Text>
          <Text style={type.small}>Do you want to resume your workout, or stop it and pick new exercises?</Text>
          <Button
            label="Resume my workout"
            variant="primary"
            testID="ask-resume"
            onPress={() => {
              setSession({ resumeOrStopAsk: false });
              goTo(screens.workout.path);
            }}
          />
          <Button
            label="Stop it and pick new exercises"
            variant="quiet"
            testID="ask-stop"
            style={styles.stop}
            onPress={() => {
              // The checked sets are saved to Stats before the workout ends (GYM-92.2).
              stopWorkout(session);
              openPickExercises(session.selectedGroups);
              goTo(screens.pickExercises.path);
            }}
          />
          <Button label="Cancel" variant="quiet" testID="ask-resume-cancel" onPress={() => setSession({ resumeOrStopAsk: false })} />
        </View>
      ) : (
        <Button label="Next: pick your exercises" variant="primary" testID="next-pick" onPress={next} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceFloating,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  counts: { flex: 1, minWidth: 0 },
  count: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  clear: { minWidth: 88, paddingHorizontal: spacing.md },
  ask: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.text,
    backgroundColor: colors.surfaceRaised,
  },
  stop: { borderWidth: 1, borderColor: colors.line },
});
