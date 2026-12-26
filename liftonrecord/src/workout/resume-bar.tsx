/**
 * The "Workout in progress, Resume" bar (GYM-92, GYM-48). It shows above the bottom bar on every
 * screen but Home and the Workout screen itself while a workout is in progress, and names the
 * exercise and the next set, for example "Close-grip press, set 3 of 5". Resume opens the
 * Workout screen on that exercise. The frame places it in ResumeBarSlot (src/shell/shell.tsx).
 */

import { usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screenForPath, screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';
import { setsFor, useTodayWorkout } from '@/state/today-workout';

import { exerciseById } from '@/pick/library';

import { pplTagFor } from './ppl-chip';
import { upNextIndex } from './sets';
import { exerciseName, lastTime } from './store';

/** Screens that never show the bar: Home has its own Resume (GYM-92), and the Workout screen is the workout. */
const hiddenOn: string[] = [screens.home.path, screens.workout.path, screens.signIn.path, screens.ad.path];

export function ResumeBar() {
  const session = useSession();
  const today = useTodayWorkout();
  const pathname = usePathname();
  const goTo = useGoTo();
  const screen = screenForPath(pathname);
  if (!session.workoutInProgress || !screen || hiddenOn.includes(screen.path)) return null;

  const picks = session.pickedExercises;
  const current = picks.includes(today.currentExercise) ? today.currentExercise : picks[0];
  let line = 'Workout in progress';
  if (current) {
    const rows = setsFor(current, lastTime(session, current, today.units, today.finished), today);
    const next = upNextIndex(rows);
    line = next === -1 ? `${exerciseName(current)}, all sets done` : `${exerciseName(current)}, set ${next + 1} of ${rows.length}`;
  }
  const groups = [...new Set(picks.map((id) => exerciseById(id)?.group).filter((group): group is string => Boolean(group)))];
  const ppl = pplTagFor(session.showPplTags, session.selectedGroups.length > 0 ? session.selectedGroups : groups, picks);
  const resume = () => {
    setSession({ openedExercise: '' });
    goTo(screens.workout.path);
  };
  return (
    <View style={styles.bar} testID="resume-bar">
      <View style={styles.text}>
        <Text style={type.label} testID="resume-bar-label">
          {ppl ? `${ppl} workout in progress` : 'Workout in progress'}
        </Text>
        <Text numberOfLines={1} style={type.bodyBold} testID="resume-bar-line">
          {line}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Resume workout: ${line}`}
        testID="resume-bar-resume"
        onPress={resume}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Text style={styles.buttonText}>Resume</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: colors.accent,
  },
  text: { flex: 1, minWidth: 0 },
  button: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
  pressed: { opacity: 0.7 },
});
