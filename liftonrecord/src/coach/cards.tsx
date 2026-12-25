/**
 * The cards at the top of screen 10: the locked card for Free (GYM-94), the critique of today's workout (GYM-78)
 * and Your next workout with Use this next time, Change it, Undo, and Finish and go Home (GYM-177, GYM-178).
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useGoTo, useOpenGoPro } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useTodayWorkout } from '@/state/today-workout';
import { useSession } from '@/state/session';

import { acceptProposal, numbersText, send, startChange, undoAccept } from './actions';
import { critique, notMedicalAdvice } from './stand-in';
import { liveCoach, proposal, useCoach } from './store';

export function LockedCard() {
  const openGoPro = useOpenGoPro();
  return (
    <View style={[styles.card, styles.locked]} testID="coach-locked">
      <View style={styles.lockIcon}>
        <Icon name="lock" color={colors.accent} />
      </View>
      <Text accessibilityRole="header" style={type.title}>
        AI coach is part of Pro
      </Text>
      <Text style={type.body}>
        With Pro the AI coach reads your logs, routine and favorites. It critiques your workouts, sets up your next one, answers
        questions and checks your form from a video.
      </Text>
      <Button label="Go Pro" variant="primary" testID="coach-go-pro" onPress={openGoPro} />
    </View>
  );
}

/** Server builds: the critique comes from the coach, asked for with one tap (critique goes into the prompt). */
function LiveCritiqueCard() {
  const coach = useCoach();
  return (
    <View style={styles.card} testID="coach-critique">
      <Text accessibilityRole="header" style={styles.cardTitle}>
        Critique of today&apos;s workout
      </Text>
      <Text style={type.body}>The AI coach looks at the workout you just finished: what went well and what to change.</Text>
      <Button
        label="Get the critique"
        variant="primary"
        testID="coach-critique-ask"
        onPress={() => {
          if (!coach.sending) send('Critique the workout I just finished.', { quick: true });
        }}
      />
    </View>
  );
}

export function CritiqueCard() {
  if (liveCoach()) return <LiveCritiqueCard />;
  return <StandInCritiqueCard />;
}

function StandInCritiqueCard() {
  const today = useTodayWorkout();
  const session = useSession();
  const last = today.finished[0];
  const name = last ? last.name || last.groups.join(', ') || 'Today\'s workout' : session.history[0] ? 'Your last workout' : 'Today\'s workout';
  const words = critique(name);
  return (
    <View style={styles.card} testID="coach-critique">
      <Text accessibilityRole="header" style={styles.cardTitle}>
        Critique of today&apos;s workout
      </Text>
      <Text style={styles.subhead}>What went well</Text>
      <Text style={type.body}>{words.good}</Text>
      <Text style={styles.subhead}>What to change</Text>
      <Text style={type.body}>{words.change}</Text>
      <Text style={styles.advice}>{notMedicalAdvice}</Text>
    </View>
  );
}

export function NextWorkoutCard() {
  const coach = useCoach();
  const today = useTodayWorkout();
  const goTo = useGoTo();
  const items = proposal(coach);
  // Server builds: no card until the coach has proposed a next workout.
  if (items.length === 0) return null;
  return (
    <View style={styles.card} testID="coach-next">
      <Text accessibilityRole="header" style={styles.cardTitle}>
        Your next workout
      </Text>
      <View style={styles.rows} accessibilityRole="list">
        {items.map((exercise) => (
          <View key={exercise.id} style={styles.row} testID={`coach-next-row-${exercise.id}`} accessibilityRole="listitem">
            <View style={styles.rowHead}>
              <Text style={styles.rowName}>{exercise.name}</Text>
              <Text style={styles.rowNumbers}>{numbersText(exercise, today.units)}</Text>
            </View>
            <Text style={type.small}>{exercise.reason}</Text>
          </View>
        ))}
      </View>
      {coach.saved ? (
        <>
          <View style={styles.saved} testID="coach-saved-notice" accessibilityLiveRegion="polite">
            <Text style={[type.bodyBold, styles.savedText]}>Saved for next time in Saved workouts in Pick exercises.</Text>
            <Button label="Undo" variant="secondary" testID="coach-undo-accept" onPress={undoAccept} style={styles.undo} />
          </View>
          {/* Ryan: Change it stays after Use this next time; a change updates the saved copy too (GYM-178). */}
          <View style={styles.buttons}>
            <Button label="Change it" variant="secondary" testID="coach-change" onPress={startChange} style={styles.grow} />
          </View>
        </>
      ) : (
        <View style={styles.buttons}>
          <Button label="Use this next time" variant="primary" testID="coach-accept" onPress={acceptProposal} style={styles.grow} />
          <Button label="Change it" variant="secondary" testID="coach-change" onPress={startChange} style={styles.grow} />
        </View>
      )}
      <TextLink label="Finish and go Home" testID="coach-finish" onPress={() => goTo(screens.home.path)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  locked: { gap: spacing.md, maxWidth: 560, width: '100%', alignSelf: 'center' },
  lockIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: type.heading,
  subhead: { ...type.label, color: colors.accent, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: spacing.xs },
  advice: { ...type.small, marginTop: spacing.xs },
  rows: { gap: spacing.sm },
  row: { gap: 2, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  rowHead: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.md },
  rowName: { ...type.bodyBold, flexShrink: 1 },
  rowNumbers: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  grow: { flexGrow: 1, flexBasis: 200 },
  saved: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    marginTop: spacing.xs,
  },
  savedText: { flexGrow: 1, flexShrink: 1, flexBasis: 180 },
  undo: { minHeight: 44 },
});
