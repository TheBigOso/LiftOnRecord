/**
 * The Today card of Home (GYM-98, GYM-118, GYM-119, GYM-92, GYM-254).
 * GYM-302 (Ryan, 2026-12-14): Home shows it with `resumeOnly`, so it is only the Resume card: a workout in
 * progress (Resume, Stop), a workout left unfinished on an earlier day (Resume, Finish it now), or the short line
 * that says what a stop saved. With nothing to resume and nothing to say it draws nothing: no goal row, no
 * "Build today's workout" and no Start workout button, because the muscle group picker is off Home.
 * It shows the goal, then either "Build today's workout" with Start workout, or the workout in progress.
 * It is Home's one main action, so its heading is the biggest line on Home. On a wide screen (`wide`) the
 * words sit on the left and the buttons on the right. Orange is kept for what can be tapped.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { openPickExercises } from '@/pick/enter';
import { setSession, useSession } from '@/state/session';
import { stopWorkout } from '@/workout/store';

import { comingSoonGroups, groupsWithoutPicks, joinGroups, pickedCount, planSummary } from './groups';

export function TodayCard({ wide = false, resumeOnly = false }: { wide?: boolean; resumeOnly?: boolean }) {
  const session = useSession();
  const goTo = useGoTo();
  const message = session.todayMessage;
  const picked = pickedCount(session.pickedToday);
  const missing = groupsWithoutPicks(session.selectedGroups, session.pickedToday);

  // The question only stands while a selected group still has nothing picked.
  const asking = session.addExercisesAsk && missing.length > 0;
  const onlyComingSoon =
    session.selectedGroups.length > 0 && session.selectedGroups.every((group) => comingSoonGroups.includes(group));

  const startNow = (note = '') => {
    setSession({ workoutInProgress: true, addExercisesAsk: false, todayMessage: note });
    goTo(screens.workout.path);
  };

  const start = () => {
    // A selected muscle group with nothing picked asks first (GYM-119).
    if (missing.length > 0) {
      setSession({ addExercisesAsk: true, todayMessage: '' });
      return;
    }
    // Only Cardio and Stretching selected: no question, the plan starts and a short line says why (GYM-119).
    startNow(onlyComingSoon ? 'Cardio and Stretching are coming soon.' : '');
  };

  // The sets already checked off are saved to Stats, then the workout ends (GYM-92.2).
  const stop = () => stopWorkout(session);

  const resuming = session.workoutInProgress || session.unfinishedEarlier;
  if (resumeOnly && !resuming && !message) return null;

  return (
    <View style={styles.card} testID="today-card">
      {resumeOnly ? null : (
        <View style={styles.goalRow}>
          <View style={styles.goalTag}>
            <Text style={styles.goalText} testID="goal-tag">
              Your goal: {session.goal}
            </Text>
          </View>
          <TextLink label="Change" testID="goal-change" onPress={() => goTo(`${screens.workoutSettings.path}?from=/`)} />
        </View>
      )}

      {session.unfinishedEarlier && !session.workoutInProgress ? (
        <View style={[styles.block, wide && styles.blockWide]} testID="unfinished-card">
          <View style={[styles.text, wide && styles.textWide]}>
            <Text accessibilityRole="header" style={type.hero}>
              Unfinished workout
            </Text>
            <Text style={styles.sub}>A workout from an earlier day was never finished. Resume it, or finish it now.</Text>
          </View>
          <View style={[styles.actions, wide && styles.actionsWide]}>
            <Button
              label="Resume workout"
              variant="primary"
              testID="unfinished-resume"
              onPress={() => {
                setSession({ unfinishedEarlier: false, workoutInProgress: true });
                goTo(screens.workout.path);
              }}
            />
            {/* Saves the sets already checked off, then closes the old workout (GYM-92.2). */}
            <Button
              label="Finish it now"
              variant="secondary"
              testID="unfinished-finish"
              onPress={() => stopWorkout(session, { how: 'finished' })}
            />
          </View>
        </View>
      ) : session.workoutInProgress ? (
        <View style={[styles.block, wide && styles.blockWide]} testID="workout-in-progress">
          <View style={[styles.text, wide && styles.textWide]}>
            <Text accessibilityRole="header" style={type.hero}>
              Workout in progress
            </Text>
            <Text style={styles.sub}>
              {resumeOnly ? 'You have a workout going.' : 'You have a workout going. The muscle groups you picked for it are already selected.'}
            </Text>
          </View>
          <View style={[styles.actions, wide && styles.actionsWide]}>
            <Button label="Resume workout" variant="primary" testID="resume-workout" onPress={() => goTo(screens.workout.path)} />
            <Button label="Stop workout" variant="quiet" testID="stop-workout" style={styles.stop} onPress={stop} />
          </View>
        </View>
      ) : resumeOnly ? null : (
        <View style={[styles.block, wide && !asking && styles.blockWide]}>
          <View style={[styles.text, wide && !asking && styles.textWide]}>
            <Text accessibilityRole="header" style={type.hero}>
              {picked > 0 ? 'Your workout today' : 'Build today’s workout'}
            </Text>
            <Text style={styles.sub} testID="today-sub">
              {picked > 0
                ? planSummary(session.pickedToday)
                : wide
                  ? 'Pick your muscle groups to build today’s workout.'
                  : 'Pick your muscle groups below to build today’s workout.'}
            </Text>
          </View>
          {picked > 0 && !asking ? (
            <View style={[styles.actions, wide && styles.actionsWide]}>
              <Button label="Start workout" variant="primary" testID="start-workout" onPress={start} />
            </View>
          ) : null}
          {picked === 0 && !asking ? (
            // Beside the words on wider screens, like Start workout (GYM-254).
            <View style={[styles.actions, wide && styles.actionsWide]}>
              <Button
                label="Give me a workout"
                variant="secondary"
                testID="home-give-me-workout"
                onPress={() => {
                  // Opens Pick exercises with a workout already made from the groups trained least recently (GYM-905).
                  setSession({ giveMeAsk: true, pickStep: 'groups' });
                  goTo(screens.pickExercises.path);
                }}
              />
            </View>
          ) : null}
          {asking ? (
            <View accessibilityRole="alert" style={styles.ask} testID="add-exercises-ask">
              <Text style={type.heading}>Add exercises first?</Text>
              <Text style={type.small}>
                You selected {joinGroups(missing)}. Add exercises for {missing.length > 1 ? 'them' : 'it'} before you start?
              </Text>
              <Button
                label="Add exercises"
                variant="primary"
                testID="ask-add-exercises"
                onPress={() => {
                  setSession({ addExercisesAsk: false });
                  openPickExercises(session.selectedGroups);
                  goTo(screens.pickExercises.path);
                }}
              />
              <Button label="Start now" variant="secondary" testID="ask-start-now" onPress={() => startNow()} />
              <Button label="Cancel" variant="quiet" testID="ask-cancel" onPress={() => setSession({ addExercisesAsk: false })} />
            </View>
          ) : null}
        </View>
      )}

      <Text
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        testID="today-message"
        style={message ? styles.message : styles.messageEmpty}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  // The goal is a fact, not a button, so it is white on black; Change beside it is the orange part.
  goalTag: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexShrink: 1,
  },
  goalText: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.text },
  block: { gap: spacing.lg },
  blockWide: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  text: { gap: spacing.sm },
  textWide: { flex: 1, minWidth: 0 },
  sub: { ...type.body, color: colors.textMuted },
  actions: { gap: spacing.sm },
  actionsWide: { width: 280, flexShrink: 0 },
  stop: { borderWidth: 1, borderColor: colors.line },
  ask: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.text,
    backgroundColor: colors.surfaceRaised,
  },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  messageEmpty: { height: 0 },
});
