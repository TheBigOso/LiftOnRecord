/**
 * The Home search box and its results (GYM-13, GYM-96, GYM-120, GYM-123).
 * Results show as you type: muscle groups first, then exercises.
 * A group result adds that group to the groups already picked and opens Pick exercises.
 * An exercise result opens that exercise on the Workout screen.
 */

import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { Icon } from '@/components/icon';
import type { TextFieldHandle } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { openPickExercises } from '@/pick/enter';
import { useMyGym } from '@/pick/my-gym';
import { setSession, useSession } from '@/state/session';

import { search, warmSearch } from './search';

export const searchLabel = 'Search muscle groups and exercises';

export function SearchBox({ floating = false }: { floating?: boolean }) {
  const session = useSession();
  const goTo = useGoTo();
  const [focused, setFocused] = useState(false);
  const input = useRef<TextFieldHandle>(null);
  const { height } = useWindowDimensions();
  const text = session.searchText;
  // My gym (GYM-910): exercises that need kit turned off are left out here too, and the list follows a change.
  useMyGym();
  const results = search(text, { myGym: true });
  const typing = text.trim().length > 0;
  const none = typing && results.groups.length === 0 && results.exercises.length === 0;

  const pickGroup = (group: string) => {
    // The group joins the ones already picked; nothing is replaced.
    const selected = session.selectedGroups.includes(group) ? session.selectedGroups : [...session.selectedGroups, group];
    setSession({ selectedGroups: selected, searchText: '', addExercisesAsk: false, todayMessage: '' });
    openPickExercises(selected);
    goTo(screens.pickExercises.path);
  };

  const openExercise = (id: string) => {
    setSession({ openedExercise: id, searchText: '' });
    goTo(screens.workout.path);
  };

  return (
    <View style={[styles.wrap, floating && styles.wrapFloating]} testID="search-box">
      <View style={[styles.field, focused && styles.fieldFocused]}>
        <Icon name="search" size={20} color={colors.textMuted} />
        <TextInput
          ref={input}
          testID="home-search"
          accessibilityLabel={searchLabel}
          placeholder={searchLabel}
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={(value) => setSession({ searchText: value })}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          // Escape empties the box, which closes the results.
          onKeyPress={(event) => {
            if (event.nativeEvent.key === 'Escape') setSession({ searchText: '' });
          }}
          onFocus={() => {
            setFocused(true);
            warmSearch();
          }}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {typing ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            testID="search-clear"
            onPress={() => {
              setSession({ searchText: '' });
              input.current?.focus();
            }}
            style={styles.clear}>
            <Text style={styles.clearMark}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {typing ? (
        <View
          testID="search-results"
          accessibilityLiveRegion="polite"
          style={[styles.panel, floating && styles.panelFloating, floating && { maxHeight: Math.max(160, Math.min(460, height - 90)) }]}>
          {results.groups.length > 0 ? <Text style={styles.heading}>Muscle groups</Text> : null}
          {results.groups.map((group) => (
            <Pressable
              key={group}
              accessibilityRole="button"
              accessibilityLabel={`${group}, muscle group`}
              testID={`result-group-${group}`}
              onPress={() => pickGroup(group)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Text style={styles.rowText}>{group}</Text>
            </Pressable>
          ))}
          {results.exercises.length > 0 ? <Text style={styles.heading}>Exercises</Text> : null}
          {results.exercises.map((exercise) => (
            <Pressable
              key={exercise.id}
              accessibilityRole="button"
              accessibilityLabel={`${exercise.name}, exercise`}
              testID={`result-exercise-${exercise.id}`}
              onPress={() => openExercise(exercise.id)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Text style={styles.rowText} numberOfLines={2}>
                {exercise.name}
              </Text>
            </Pressable>
          ))}
          {results.moreExercises > 0 ? (
            <Text style={type.small} testID="search-more">
              {results.moreExercises} more. Type more of the name to narrow it down.
            </Text>
          ) : null}
          {none ? (
            <Text style={styles.none} testID="search-none">
              Nothing found
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, zIndex: 20 },
  // Up to 420 wide, but it gives way so the screen title never wraps in a narrow window.
  wrapFloating: { position: 'relative', width: 420, flexShrink: 50, minWidth: 200 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingLeft: spacing.md,
  },
  fieldFocused: { borderColor: colors.accent, borderWidth: 2 },
  // The field draws its own focus ring, so the browser's box inside it is turned off.
  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
    outlineStyle: 'none',
  } as object,
  clear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  clearMark: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.textMuted },
  panel: {
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  panelFloating: {
    position: 'absolute',
    top: 58,
    left: 0,
    right: 0,
    maxHeight: 460,
    overflow: 'scroll',
    backgroundColor: colors.surface,
    zIndex: 30,
  },
  heading: { ...type.label, paddingHorizontal: spacing.sm, paddingTop: spacing.xs },
  row: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.sm },
  rowText: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  none: { fontFamily: fonts.body, fontSize: 16, color: colors.textMuted, padding: spacing.md },
  pressed: { opacity: 0.7 },
});
