/**
 * What the coach can see (GYM-180, GYM-98), tablet and computer only: the last session, the routine and the
 * favorites count, and that the coach never sees progress photos. Information only, plus the Privacy settings
 * link, which opens the same place as the Privacy line in the Menu (GYM-95).
 */

import { StyleSheet, Text, View } from 'react-native';

import { TextLink } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';
import { whenDone } from '@/home/history';
import { lastSessionNumbers } from '@/home/last-session';
import { useGoTo } from '@/shell/navigate';
import { menuLines } from '@/shell/routes';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';

function Line({ label, value, testID }: { label: string; value: string; testID: string }) {
  return (
    <View style={styles.line} testID={testID}>
      <Text style={type.label}>{label}</Text>
      <Text style={type.bodyBold}>{value}</Text>
    </View>
  );
}

export function SidePanel() {
  const session = useSession();
  const today = useTodayWorkout();
  const goTo = useGoTo();
  const last = lastSessionNumbers(session.history, today.units);
  const privacy = menuLines.find((line) => line.key === 'privacy')!;
  const favorites = session.starredExercises.length;
  return (
    <View style={styles.panel} testID="coach-panel">
      <Text accessibilityRole="header" style={type.heading}>
        What the coach can see
      </Text>
      <Line
        label="Last session"
        testID="coach-panel-last"
        value={last ? `${whenDone(last.daysAgo)}, ${last.sets} sets` : 'No workouts yet'}
      />
      <Line
        label="Routine"
        testID="coach-panel-routine"
        value={`Focus: ${session.goal}. ${today.standardSets} sets of ${today.standardReps}`}
      />
      <Line label="Favorites" testID="coach-panel-favorites" value={favorites === 1 ? '1 exercise' : `${favorites} exercises`} />
      <Text style={type.small}>The AI coach never sees your progress photos.</Text>
      <TextLink label="Privacy settings" testID="coach-privacy" onPress={() => goTo(privacy.path)} />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  line: { gap: 2 },
});
