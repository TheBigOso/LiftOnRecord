/**
 * Saved workouts on Home (GYM-86, GYM-305, GYM-362). Ryan, 2026-12-23: "under saved workouts, I should be able to
 * click it, and then it should expand, and show everything I did for that day, and then I could press a button".
 * Tapping a row opens it in place: each exercise with its sets, reps and weight, and Load workout. Loading selects the
 * workout's muscle groups on the Muscle group page; Next there shows its exercises, already picked (loadSaved).
 * Edit, Share and Remove are here too, because the list page they were on is hidden (src/pick/first-page-switch.ts).
 * It lists three at most, and See all opens the rest in place.
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { setsLine } from '@/pick/saved/detail-text';
import { loadSaved, markStarted, removeSaved, savedTitle, useSaved, type SavedWorkout } from '@/pick/saved/saved-store';
import { shareSaved } from '@/pick/saved/share';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { exerciseName } from '@/workout/store';

import { hasMore, savedLine, savedOnHomeRows } from './home-layout';

export function SavedOnHome() {
  const store = useSaved();
  const [all, setAll] = useState(false);
  const [opened, setOpened] = useState('');
  const total = store.saved.length + (store.coachWorkout ? 1 : 0);
  const rows = all ? savedOnHomeRows(store, total) : savedOnHomeRows(store);
  return (
    <View style={styles.section} testID="home-saved">
      <View style={styles.headRow}>
        <Text accessibilityRole="header" style={type.title}>
          Saved workouts
        </Text>
        {hasMore(total) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={all ? 'Show fewer saved workouts' : `See all ${total} saved workouts`}
            accessibilityState={{ expanded: all }}
            aria-expanded={all}
            testID="home-saved-all"
            onPress={() => setAll(!all)}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <Text style={styles.linkText}>{all ? 'Show fewer' : 'See all'}</Text>
          </Pressable>
        ) : null}
      </View>
      {rows.length === 0 ? (
        <Text style={type.small} testID="home-saved-empty">
          Finish a workout and tap Save as a workout to keep it here.
        </Text>
      ) : (
        rows.map((workout) => {
          const title = savedTitle(workout);
          const line = savedLine(workout);
          const expanded = opened === workout.id;
          return (
            <View key={workout.id} style={[styles.card, expanded && styles.cardOpen]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${title}. ${line}`}
                accessibilityState={{ expanded }}
                aria-expanded={expanded}
                testID={`home-saved-${workout.id}`}
                onPress={() => setOpened(expanded ? '' : workout.id)}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                <View style={styles.rowText}>
                  <Text style={styles.name} numberOfLines={2}>
                    {title}
                  </Text>
                  <Text style={type.small} numberOfLines={2}>
                    {line}
                  </Text>
                </View>
                <Text style={styles.caret}>{expanded ? '▲' : '▼'}</Text>
              </Pressable>
              {expanded ? <SavedOpen workout={workout} title={title} /> : null}
            </View>
          );
        })
      )}
    </View>
  );
}

/** What an opened row shows: every exercise with its sets, Load workout, and Edit, Share and Remove. */
function SavedOpen({ workout, title }: { workout: SavedWorkout; title: string }) {
  const session = useSession();
  const { units } = useTodayWorkout();
  const [ask, setAsk] = useState<'replace' | 'remove' | null>(null);
  const [message, setMessage] = useState('');
  const picked = session.pickedExercises.length;

  const load = (replace = false) => {
    const result = loadSaved(workout, session, replace);
    setMessage(result === 'blocked' ? 'Finish or stop your workout first.' : '');
    setAsk(result === 'ask' ? 'replace' : null);
    if (result === 'loaded') markStarted(workout.id);
  };
  const share = async () => {
    setAsk(null);
    setMessage((await shareSaved(workout)).message);
  };

  return (
    <View style={styles.open} testID="saved-open">
      {workout.exercises.map((exercise) => (
        <View key={exercise.id} style={styles.exercise} testID={`saved-open-exercise-${exercise.id}`}>
          <Text style={styles.exerciseName}>{exerciseName(exercise.id)}</Text>
          <Text style={type.small}>{setsLine(exercise.sets, workout.units, units)}</Text>
        </View>
      ))}
      {ask === 'replace' ? (
        <View accessibilityRole="alert" style={styles.ask} testID="saved-open-ask-replace">
          <Text style={type.heading}>Replace today’s picks?</Text>
          <Text style={type.small}>
            Loading {title} replaces the {picked === 1 ? '1 exercise' : `${picked} exercises`} picked today, with {picked === 1 ? 'its' : 'their'} sets.
          </Text>
          <View style={styles.buttons}>
            <Button label="Replace" variant="primary" testID="saved-open-replace" style={styles.button} onPress={() => load(true)} />
            <Button label="Cancel" variant="secondary" testID="saved-open-replace-cancel" style={styles.button} onPress={() => setAsk(null)} />
          </View>
        </View>
      ) : (
        <Button label="Load workout" variant="primary" testID="saved-open-load" onPress={() => load()} />
      )}
      {message ? (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={type.small} testID="saved-open-message">
          {message}
        </Text>
      ) : null}
      {ask === 'remove' ? (
        <View accessibilityRole="alert" style={styles.ask} testID="saved-open-ask-remove">
          <Text style={type.heading}>Remove {title}?</Text>
          <Text style={type.small}>It leaves your saved workouts. Profile keeps it for 30 days, under Recently removed workouts.</Text>
          <View style={styles.buttons}>
            <Button label="Remove" variant="primary" testID="saved-open-remove-confirm" style={styles.button} onPress={() => removeSaved(workout.id)} />
            <Button label="Cancel" variant="secondary" testID="saved-open-remove-cancel" style={styles.button} onPress={() => setAsk(null)} />
          </View>
        </View>
      ) : (
        <View style={styles.links}>
          <TextButton label="Edit" name={title} testID="saved-open-edit" onPress={() => open(`${screens.savedWorkoutEdit.path}?id=${encodeURIComponent(workout.id)}`)} />
          <TextButton label="Share" name={title} testID="saved-open-share" onPress={() => void share()} />
          <TextButton label="Remove" name={title} testID="saved-open-remove" onPress={() => setAsk('remove')} />
        </View>
      )}
    </View>
  );
}

function TextButton({ label, name, testID, onPress }: { label: string; name: string; testID: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${name}`}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}>
      <Text style={styles.textButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: touchTarget },
  link: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  card: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  cardOpen: { borderColor: colors.accent },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
  rowText: { flex: 1, minWidth: 0, gap: spacing.xs },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  caret: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.textMuted },
  open: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  exercise: { gap: 2, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  exerciseName: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  ask: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.surfaceRaised },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  button: { flexGrow: 1, flexBasis: 120 },
  links: { flexDirection: 'row' },
  textButton: { flex: 1, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  textButtonText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted },
  pressed: { opacity: 0.7 },
});
