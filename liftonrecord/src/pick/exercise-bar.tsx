/**
 * The bar at the bottom of the exercise step: how many are picked, which ones (GYM-482), Clear, and Add exercise
 * (GYM-385), which starts the workout with these picks (GYM-327). With a workout already going and something new picked it
 * asks first: add these to it, or start new. With nothing new picked it says Back to workout and goes there, so unchecking
 * is the cancel (GYM-386). During a workout the number and the names are only the new ones.
 * While someone is searching it is one slim row without Clear, so it does not cover the results (GYM-329).
 * The details page shows the same slim row, so an exercise can be added from there too (GYM-480).
 */

import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';
import { DataWarning } from '@/exercises/data-warning';
import { useSheetLeave } from '@/shell/sheet-leave';
import { setSession, useSession } from '@/state/session';

import { exerciseById } from './library';
import { searchDone } from './list-place';
import { clearPicks, picksToAdd, togglePick } from './picks';
import { StartAsk } from './start-ask';
import { addToWorkout, startNewWorkout, startWorkout } from './your-workout/actions';
import { yourWorkoutPage } from './your-workout/page-switch';

const nameOf = (id: string) => exerciseById(id)?.name ?? id;

/** The names of two or more picks on one line, the rest as "+3 more". A tap shows all of them, each with its Remove. */
function PickedNames({ ids, slim, open, onOpen }: { ids: string[]; slim: boolean; open: boolean; onOpen: (open: boolean) => void }) {
  const named = ids.slice(0, slim ? 1 : 2);
  const more = ids.length - named.length;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${open ? 'Hide' : 'Show'} the picked exercises: ${ids.map(nameOf).join(', ')}`}
      accessibilityState={{ expanded: open }}
      aria-expanded={open}
      testID="picked-names"
      hitSlop={{ top: 20, bottom: 8 }}
      onPress={() => onOpen(!open)}
      style={({ pressed }) => [styles.names, pressed && styles.pressed]}>
      <Text numberOfLines={slim ? 1 : 2} style={styles.namesText}>
        {named.map(nameOf).join(', ')}
      </Text>
      <Text style={styles.more}>{open ? 'Hide' : more > 0 ? `+${more} more` : 'Show'}</Text>
    </Pressable>
  );
}

export function ExerciseBar({ slim, inDetails = false }: { slim: boolean; inDetails?: boolean }) {
  const session = useSession();
  const leaveSheet = useSheetLeave();
  const picks = session.pickedExercises;
  const count = picks.length;
  const [asking, setAsking] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const cancelAsk = useCallback(() => setAsking(false), []);
  const added = picksToAdd(session);
  const goingBack = session.workoutInProgress && added.length === 0;
  // What the button would add: every pick, or during a workout only the new ones (GYM-482).
  const adding = session.workoutInProgress ? added : picks;
  const several = adding.length > 1;
  // Unchecking the last new pick puts the question away for good.
  if (asking && goingBack) setAsking(false);
  if (listOpen && !several) setListOpen(false);
  const label = goingBack ? 'Back to workout' : several ? `Add ${adding.length} exercises` : 'Add exercise';
  const counted = session.workoutInProgress && !goingBack ? `${adding.length} new` : `${count}`;
  const exercises = (session.workoutInProgress && !goingBack ? adding.length : count) === 1 ? 'exercise' : 'exercises';
  /** The details page closes before the workout opens, and the search has done its work (GYM-481). */
  const leave = () => {
    setAsking(false);
    setListOpen(false);
    leaveSheet?.();
    if (!goingBack) searchDone();
  };
  const go = () => {
    if (count === 0) return;
    if (session.workoutInProgress && !goingBack && !yourWorkoutPage()) {
      setAsking(true);
      return;
    }
    leave();
    if (yourWorkoutPage()) setSession({ pickStep: 'workout' });
    else if (goingBack) addToWorkout(picks, session.history, []);
    else startWorkout(picks, session.history);
  };
  const clear = () => {
    if (count === 0) return;
    clearPicks();
  };
  return (
    <View style={[styles.bar, slim && styles.barSlim, inDetails && styles.barInDetails]} testID="exercise-bar">
      {inDetails ? null : <DataWarning />}
      {asking && count > 0 && session.workoutInProgress ? (
        <StartAsk
          adding={adding.length}
          onAdd={() => {
            leave();
            addToWorkout(picks, session.history, added);
          }}
          onNew={() => {
            leave();
            startNewWorkout(session);
          }}
          onCancel={cancelAsk}
          cancelButton={false}
        />
      ) : null}
      {listOpen && several ? (
        <ScrollView style={styles.all} testID="picked-list" keyboardShouldPersistTaps="handled">
          {adding.map((id) => (
            <View key={id} style={styles.one}>
              <Text style={styles.oneName}>{nameOf(id)}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${nameOf(id)}`}
                testID={`picked-remove-${id}`}
                onPress={() => togglePick(picks, id)}
                style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
                <Text style={styles.removeMark}>✕</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : null}
      <View style={slim ? styles.barSlimRow : styles.barFull}>
        <View style={slim ? styles.barRowSlim : styles.stack}>
          <View style={styles.barRow}>
            <Text accessibilityLiveRegion="polite" testID="picked-count" style={styles.count}>
              {counted} {exercises} picked
            </Text>
            {slim ? null : <Button label="Clear" variant="quiet" testID="clear-picks" style={styles.change} onPress={clear} />}
          </View>
          {several ? <PickedNames ids={adding} slim={slim} open={listOpen} onOpen={setListOpen} /> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ disabled: count === 0 }}
          disabled={count === 0}
          testID="lets-go"
          onPress={go}
          style={({ pressed }) => [styles.go, slim && styles.goSlim, count === 0 && styles.goOff, pressed && count > 0 && styles.pressed]}>
          <Text style={[styles.goText, count === 0 && { color: colors.textMuted }]}>{label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg + 4,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,122,26,0.55)',
  },
  barFull: { gap: spacing.sm },
  barSlim: { paddingVertical: spacing.sm },
  /** The details page has its own edge around it. */
  barInDetails: { padding: 0, paddingVertical: 0, borderWidth: 0, borderRadius: 0 },
  barSlimRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  barRowSlim: { flex: 1, minWidth: 0 },
  stack: { gap: 2 },
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  change: { minWidth: 88, paddingHorizontal: spacing.md },
  count: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: '#FFA35C' },
  names: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  namesText: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.text },
  more: { flexShrink: 0, fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.accentText },
  all: { maxHeight: 220, flexGrow: 0, borderBottomWidth: 1, borderBottomColor: colors.line },
  one: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  oneName: { flex: 1, minWidth: 0, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text, paddingVertical: spacing.xs },
  remove: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  removeMark: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.textMuted },
  go: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.accent, paddingHorizontal: spacing.xl },
  goSlim: { minHeight: touchTarget, paddingHorizontal: spacing.lg },
  goOff: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line },
  goText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
  pressed: { opacity: 0.7 },
});
