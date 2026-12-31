/**
 * Screen 11, Workout settings (GYM-194, GYM-195, GYM-180, GYM-181, GYM-182, GYM-183, GYM-98).
 * One goal of five and one style of six. Save, Back and any other way of leaving save both.
 * The title and the Back button sit in the frame's top bar (src/shell/shell.tsx).
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';

import { listSizeFor, listSizes } from '@/pick/list-size';
import { SwitchRow } from '@/profile/ui';
import { setSession, useSession } from '@/state/session';

import { goalFor, goals, styleFor, styles as workoutStyles } from './options';
import { useReturn } from './came-from';
import { pickGoal, pickStyle, saveWorkoutSettings, startEditing, useWorkoutSettings } from './store';

/** On the web, Space and Enter pick a radio card the way a keyboard person expects. */
function keyboardPick(pick: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: unknown) => {
      const key = event as { key: string; preventDefault: () => void };
      if (key.key === ' ' || key.key === 'Enter') {
        key.preventDefault();
        pick();
      }
    },
  };
}

export function WorkoutSettingsScreen() {
  const settings = useWorkoutSettings();
  const session = useSession();
  const size = useScreenSize();
  const wide = size !== 'phone';
  const goBack = useReturn();
  const leaving = useRef(false);

  // Opening shows what is saved. Leaving any way (Back, a main button, the menu, the browser) saves (GYM-181).
  useFocusEffect(
    useCallback(() => {
      leaving.current = false;
      startEditing();
      return () => {
        saveWorkoutSettings('leave');
      };
    }, [])
  );

  const save = () => {
    if (leaving.current) return;
    if (!saveWorkoutSettings('save')) return;
    leaving.current = true;
    // Back to where the person came from, never Pick exercises unless they came from there (GYM-182).
    goBack();
  };

  const goal = goalFor(settings.draftGoal);
  const style = styleFor(settings.draftStyle);

  const goalCards = (
    <View accessibilityRole="radiogroup" aria-label="What are you looking for?" style={styles.goalGrid} testID="goal-cards">
      {goals.map((item) => {
        const on = item.key === settings.draftGoal;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityLabel={item.label}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            testID={`goal-${item.key}`}
            onPress={() => pickGoal(item.key)}
            {...(keyboardPick(() => pickGoal(item.key)) as object)}
            style={({ pressed }) => [styles.goalCard, wide && styles.goalCardWide, on && styles.on, pressed && styles.pressed]}>
            <Text numberOfLines={1} style={[styles.goalName, on && styles.onText]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const styleChips = (
    <View accessibilityRole="radiogroup" aria-label="Style" style={styles.chips} testID="style-chips">
      {workoutStyles.map((item) => {
        const on = item.key === settings.draftStyle;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityLabel={`${item.label}, ${item.numbers}`}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            testID={`style-${item.key}`}
            onPress={() => pickStyle(item.key)}
            {...(keyboardPick(() => pickStyle(item.key)) as object)}
            style={({ pressed }) => [styles.chip, on && styles.on, pressed && styles.pressed]}>
            <Text numberOfLines={1} style={[styles.chipText, on && styles.onText]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  // How big the exercises on Pick exercises are (GYM-448). Not part of Save: it changes right away.
  const listSize = listSizeFor(session.exerciseListSize);
  const listSizeChips = (
    <View accessibilityRole="radiogroup" aria-label="Exercise list" style={styles.chips} testID="list-size-chips">
      {listSizes.map((item) => {
        const on = item.key === listSize;
        const pick = () => setSession({ exerciseListSize: item.key });
        return (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityLabel={`${item.label}. ${item.about}`}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            testID={`list-size-${item.key}`}
            onPress={pick}
            {...(keyboardPick(pick) as object)}
            style={({ pressed }) => [styles.chip, on && styles.on, pressed && styles.pressed]}>
            <Text numberOfLines={1} style={[styles.chipText, on && styles.onText]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const styleNumbers = (
    <View style={styles.numbers} testID="style-numbers">
      {workoutStyles.map((item) => {
        const on = item.key === settings.draftStyle;
        return (
          <Text key={item.key} style={[type.small, on && styles.numberOn]} testID={`style-line-${item.key}`}>
            {item.label}, {item.numbers}.
          </Text>
        );
      })}
      <Text style={[type.small, styles.numbersNote]} testID="style-note">
        Your style sets your standard sets and reps. You can still change any exercise.
      </Text>
    </View>
  );

  // Not on a phone. Nothing happens when pressed. Numbers from GYM-183 and GYM-180.
  const changesCard = (
    <View style={styles.card} testID="changes-card">
      <Text accessibilityRole="header" style={type.heading}>
        What this changes
      </Text>
      <Text style={type.body} testID="changes-text">
        With {goal.inline} and {style.label.toLowerCase()}, every picked exercise starts at {style.numbers}
        , with {goal.rest} rest between sets.
      </Text>
      <Text style={type.small}>The app does not plan your days. You pick the muscle groups each time.</Text>
    </View>
  );

  const saveBlock = (
    <View style={styles.saveBlock}>
      {settings.unsaved && (
        <Text accessibilityRole="alert" style={styles.error} testID="settings-error">
          {settings.note}
        </Text>
      )}
      <Button label="Save" variant="primary" testID="settings-save" onPress={save} />
      <Text style={[type.small, styles.center]} testID="settings-save-note">
        Saved when you tap Save or leave this screen.
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.body} testID="screen-11">
      <View style={[styles.page, wide && styles.pageWide]}>
        <View style={styles.main}>
          <Text style={type.body} testID="settings-intro">
            Change these anytime.
          </Text>

          <View style={styles.section}>
            <Text accessibilityRole="header" style={type.heading}>
              What are you looking for?
            </Text>
            {goalCards}
          </View>

          <View style={styles.section}>
            <Text accessibilityRole="header" style={type.heading}>
              Style
            </Text>
            {styleChips}
            {styleNumbers}
          </View>

          <View style={styles.section} testID="list-size-section">
            <Text accessibilityRole="header" style={type.heading}>
              Exercise list
            </Text>
            {listSizeChips}
            <Text accessibilityLiveRegion="polite" style={type.small} testID="list-size-about">
              {listSizes.find((item) => item.key === listSize)?.about} Changes right away.
            </Text>
          </View>

          <View style={styles.section} testID="ppl-section">
            <Text accessibilityRole="header" style={type.heading}>
              Tags
            </Text>
            <View style={styles.card}>
              <SwitchRow
                label="Show Push, Pull, Legs tags"
                hint="Adds a small Push, Pull or Legs tag to saved workouts and the workout in progress bar. Mixed workouts get none. Changes right away."
                on={session.showPplTags}
                onChange={(next) => setSession({ showPplTags: next })}
                testID="ppl-switch"
              />
            </View>
          </View>

          <View style={styles.section} testID="model-section">
            <Text accessibilityRole="header" style={type.heading}>
              3D model
            </Text>
            <View style={styles.card}>
              <SwitchRow
                label="Tap the 3D model to play it"
                hint="Tap again to pause. Off: only the Play button starts it. Changes right away."
                on={session.tapToPlay}
                onChange={(next) => setSession({ tapToPlay: next })}
                testID="tap-to-play-switch"
              />
            </View>
          </View>

          {!wide && saveBlock}
        </View>
        {wide && (
          <View style={styles.side}>
            {changesCard}
            {saveBlock}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  page: { width: '100%', maxWidth: 1080, gap: spacing.xl },
  pageWide: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 1, minWidth: 0, gap: spacing.xl },
  side: { width: 300, gap: spacing.lg },
  section: { gap: spacing.md },
  goalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  goalCard: {
    flexGrow: 1,
    flexBasis: 136,
    minHeight: 56,
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  goalCardWide: { flexBasis: 180 },
  goalName: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    maxWidth: '100%',
  },
  chipText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  on: { backgroundColor: colors.accent, borderColor: colors.accent },
  onText: { color: colors.onAccent, fontFamily: fonts.bodyBold },
  pressed: { opacity: 0.7 },
  numbers: { gap: spacing.xs },
  numberOn: { color: colors.accent, fontFamily: fonts.bodySemiBold },
  numbersNote: { marginTop: spacing.sm, color: colors.text },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  saveBlock: { gap: spacing.sm },
  center: { textAlign: 'center' },
  error: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: colors.text,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
});
