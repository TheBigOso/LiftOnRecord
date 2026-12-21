/**
 * The Saved workouts list at the top of the muscle groups step on Pick exercises
 * (GYM-81.4, GYM-125, GYM-126, GYM-127, GYM-128, GYM-177). Tap a row to open its detail screen (GYM-249), where
 * Start loads it (and asks first when exercises are already picked). Remove asks first.
 * The AI coach workout, when there is one, is the first row.
 * Each row has a small body picture of the groups it trains (GYM-929).
 */

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { BodyPicture } from '@/body/body-picture-view';
import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';

import { PplChip, pplTagFor, usePplTagsOn } from '@/workout/ppl-chip';

import { lastDoneText } from './detail-text';
import { removeSaved, savedTitle, setSavedAsking, setViewing, useSaved, type SavedWorkout } from './saved-store';

type Ask = { kind: 'remove'; id: string } | null;

export function SavedWorkouts() {
  const store = useSaved();
  const [ask, setAsk] = useState<Ask>(null);
  const tagsOn = usePplTagsOn();
  const rows: { workout: SavedWorkout; coach: boolean }[] = [
    ...(store.coachWorkout ? [{ workout: store.coachWorkout, coach: true }] : []),
    ...store.saved.map((workout) => ({ workout, coach: false })),
  ];

  // Opens the detail screen (GYM-249). The id goes in the address and in the store, so its back button finds it.
  const openDetail = (workout: SavedWorkout) => {
    setAsk(null);
    setViewing(workout.id);
    open(`${screens.savedWorkout.path}?id=${encodeURIComponent(workout.id)}`);
  };

  // While a question is open the Next bar is hidden, and on the web the question scrolls into view.
  const askRef = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    setSavedAsking(ask !== null);
    if (ask && Platform.OS === 'web') {
      const element = askRef.current as unknown as HTMLElement | null;
      element?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    }
  }, [ask]);
  useEffect(() => () => setSavedAsking(false), []);

  return (
    <View style={styles.section} testID="saved-workouts">
      <Text accessibilityRole="header" style={type.title}>
        Saved workouts
      </Text>
      {rows.length === 0 ? (
        <Text style={type.small} testID="saved-empty">
          No saved workouts yet. Finish a workout and tap Save as a workout to keep it here.
        </Text>
      ) : (
        <View style={styles.list}>
          {rows.map(({ workout, coach }) => {
            const title = savedTitle(workout);
            const count = workout.exercises.length;
            const detail = `${count} ${count === 1 ? 'exercise' : 'exercises'} · ${workout.groups.join(', ')} · ${lastDoneText(store.lastDone[workout.id])}`;
            const asking = ask?.id === workout.id ? ask.kind : null;
            const ppl = pplTagFor(tagsOn, workout.groups, workout.exercises.map((exercise) => exercise.id));
            return (
              <View key={workout.id} style={styles.item}>
                <View style={[styles.row, coach && styles.rowCoach]} testID={`saved-row-${workout.id}`}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${title}${ppl ? `, ${ppl}` : ''}. ${detail}${coach ? '. From your AI coach' : ''}`}
                    testID={`saved-load-${workout.id}`}
                    onPress={() => openDetail(workout)}
                    style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
                    {coach ? (
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>From your AI coach</Text>
                      </View>
                    ) : null}
                    <View style={styles.mainRow}>
                      <View style={styles.mainText}>
                        <Text numberOfLines={2} style={styles.name}>
                          {title}
                        </Text>
                        <PplChip tag={ppl} testID={`saved-ppl-${workout.id}`} />
                        <Text numberOfLines={2} style={type.small}>
                          {detail}
                        </Text>
                      </View>
                      <BodyPicture groups={workout.groups} testID={`saved-body-${workout.id}`} />
                    </View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${title}`}
                    testID={`saved-remove-${workout.id}`}
                    onPress={() => setAsk({ kind: 'remove', id: workout.id })}
                    style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
                {asking === 'remove' ? (
                  <View ref={askRef} accessibilityRole="alert" style={styles.ask} testID="saved-ask-remove">
                    <Text style={type.heading}>Remove {title}?</Text>
                    <Text style={type.small}>It leaves your saved workouts. Today’s picks stay as they are.</Text>
                    <View style={styles.askButtons}>
                      <Button
                        label="Remove"
                        variant="primary"
                        testID="saved-remove-confirm"
                        style={styles.askButton}
                        onPress={() => {
                          setAsk(null);
                          removeSaved(workout.id);
                        }}
                      />
                      <Button label="Cancel" variant="secondary" testID="saved-remove-cancel" style={styles.askButton} onPress={() => setAsk(null)} />
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  list: { gap: spacing.sm },
  item: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  rowCoach: { borderColor: colors.accentLine },
  main: { flex: 1, minWidth: 0, minHeight: 64, justifyContent: 'center', gap: 2, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  tag: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, backgroundColor: colors.accent, marginBottom: 2 },
  tagText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  mainRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  mainText: { flex: 1, minWidth: 0, gap: 2 },
  remove: {
    minWidth: touchTarget + 40,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  removeText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted },
  ask: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  askButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  askButton: { flexGrow: 1, flexBasis: 120 },
  pressed: { opacity: 0.7 },
});
