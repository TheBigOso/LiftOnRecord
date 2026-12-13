/**
 * Screen 4a, Search all exercises (GYM-70, GYM-129, GYM-130, GYM-131): a sheet over Pick exercises with the
 * whole library. Search narrows it, the Muscle groups drop-down filters it, and the list runs Starred, then
 * Recent, then A to Z. Tapping a row adds it to today's picks or takes it off; the star only favorites it.
 * Close and "Done, back to my picks" go back to Pick exercises with every pick kept.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import type { TextFieldHandle } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { muscleGroups } from '@/home/groups';
import { comingSoonNames, equipmentNames, type Exercise } from '@/pick/library';
import { useMyGym } from '@/pick/my-gym';
import { togglePick, toggleStarred } from '@/pick/picks';
import { useGoBack } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import { libraryCount, sheetList } from './filter';
import { GroupFilter } from './group-filter';

/** How many A to Z rows show at first, and how many more each "Show more" adds. */
const pageSize = 50;

function Row({ exercise, picked, starred }: { exercise: Exercise; picked: boolean; starred: boolean }) {
  const session = useSession();
  const toggle = () => togglePick(session.pickedExercises, exercise.id);
  return (
    <View style={[styles.row, picked && styles.rowPicked]} testID={`sa-row-${exercise.id}`}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`Pick ${exercise.name}. ${exercise.group}, ${equipmentNames[exercise.equipment]}`}
        accessibilityState={{ checked: picked }}
        aria-checked={picked}
        testID={`sa-pick-${exercise.id}`}
        onPress={toggle}
        // react-native-web presses on Enter already; Space needs to be handled here.
        {...({
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (event.key === ' ') {
              event.preventDefault();
              toggle();
            }
          },
        } as object)}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <View style={styles.texts}>
          <Text numberOfLines={2} style={styles.name}>
            {exercise.name}
          </Text>
          <Text numberOfLines={1} style={type.small}>
            {exercise.group} · {equipmentNames[exercise.equipment]}
          </Text>
        </View>
        {picked ? (
          <View style={styles.checkMark} testID={`sa-picked-${exercise.id}`}>
            <Text style={styles.checkText}>✓</Text>
          </View>
        ) : (
          <Text style={styles.arrow}>›</Text>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Star ${exercise.name}`}
        accessibilityState={{ selected: starred }}
        aria-pressed={starred}
        testID={`sa-star-${exercise.id}`}
        onPress={() => setSession({ starredExercises: toggleStarred(session.starredExercises, exercise.id) })}
        style={({ pressed }) => [styles.star, pressed && styles.pressed]}>
        <Icon name="star" size={22} color={starred ? colors.accent : colors.textMuted} />
      </Pressable>
    </View>
  );
}

function Part({ title, list, testID, picked, starred }: { title: string; list: Exercise[]; testID: string; picked: string[]; starred: string[] }) {
  if (list.length === 0) return null;
  return (
    <View style={styles.part} testID={testID}>
      <Text accessibilityRole="header" style={styles.partTitle}>
        {title}
      </Text>
      {list.map((exercise) => (
        <Row key={exercise.id} exercise={exercise} picked={picked.includes(exercise.id)} starred={starred.includes(exercise.id)} />
      ))}
    </View>
  );
}

export function SearchSheet() {
  const screen = screens.searchExercises;
  const size = useScreenSize();
  const insets = useSafeAreaInsets();
  const goBack = useGoBack();
  const session = useSession();
  const input = useRef<TextFieldHandle>(null);
  const [text, setText] = useState('');
  const [shown, setShown] = useState(pageSize);
  // Today's groups start checked. With none picked yet, the whole library shows (an open question for Ryan).
  const today = session.selectedGroups.filter((group) => (muscleGroups as readonly string[]).includes(group));
  const [checked, setChecked] = useState<string[]>(() => (today.length > 0 ? today : [...muscleGroups]));
  const total = libraryCount().toLocaleString('en-US');

  // My gym (GYM-910) hides exercises that need kit the person turned off; the list follows any change.
  const myGym = useMyGym();
  const list = useMemo(
    () => sheetList(text, checked, session.starredExercises, session.history),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [text, checked, session.starredExercises, session.history, myGym]
  );
  const nothing = list.starred.length + list.recent.length + list.rest.length === 0;
  // Cardio and Stretching have no moves yet: checked, they say so, as on the exercise list (Ryan, 2026-12-07).
  const soon = comingSoonNames.filter((group) => checked.includes(group));
  const onlySoon = soon.length > 0 && soon.length === checked.length;
  const count = session.pickedExercises.length;

  const close = () => {
    // Back to the step of Pick exercises the sheet was opened from (GYM-248): the exercise list.
    goBack(screen.back.path);
    // The sheet is its own screen, so focus would fall to the page body: give it back to the button that opened it.
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      setTimeout(() => {
        const opener = document.querySelector<HTMLElement>('[data-testid="screen-4"] [data-testid="search-all"]');
        opener?.focus();
      }, 120);
    }
  };

  // On the web, keyboard focus starts in the search box when the sheet opens.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const timer = setTimeout(() => input.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, []);

  // On the web Escape closes the sheet, like Close.
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current();
    };
    // Capture phase: the search box stops keydown from bubbling, and focus starts there.
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);

  return (
    <View
      style={[styles.area, size === 'phone' ? { paddingTop: insets.top, paddingBottom: insets.bottom } : styles.areaWide]}
      testID={`screen-${screen.number}`}>
      <View style={[styles.sheet, size !== 'phone' && styles.sheetWide]}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[type.title, styles.title]}>
            {screen.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Close and go back to ${screen.back.label}`}
            testID="sheet-close"
            onPress={close}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
            <Icon name="close" />
          </Pressable>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.searchWrap}>
            <Text style={type.label} testID="sa-label">
              Search all {total} exercises
            </Text>
            <View style={styles.field}>
              <Icon name="search" size={20} color={colors.textMuted} />
              <TextInput
                ref={input}
                testID="sa-search"
                accessibilityLabel={`Search all ${total} exercises`}
                placeholder="Exercise name or muscle"
                placeholderTextColor={colors.textMuted}
                value={text}
                onChangeText={(value) => {
                  setText(value);
                  setShown(pageSize);
                }}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                style={styles.input}
              />
              {text ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  testID="sa-search-clear"
                  onPress={() => {
                    setText('');
                    setShown(pageSize);
                    input.current?.focus();
                  }}
                  style={styles.clear}>
                  <Text style={styles.clearMark}>✕</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <GroupFilter
            checked={checked}
            today={today}
            onChange={(next) => {
              setChecked(next);
              setShown(pageSize);
            }}
          />

          {soon.length > 0 ? (
            <View style={styles.soon} testID="sa-coming-soon">
              <Text style={type.small}>
                {soon.join(' and ')} {soon.length === 1 ? 'is' : 'are'} coming soon.
              </Text>
            </View>
          ) : null}
          {nothing && onlySoon ? null : nothing ? (
            <Text accessibilityLiveRegion="polite" style={styles.none} testID="sa-empty">
              No exercise matches. Try another word or muscle group.
            </Text>
          ) : (
            <View style={styles.list} testID="sa-list">
              <Part title="Starred" list={list.starred} testID="sa-starred" picked={session.pickedExercises} starred={session.starredExercises} />
              <Part title="Recent" list={list.recent} testID="sa-recent" picked={session.pickedExercises} starred={session.starredExercises} />
              <Part
                title={`All ${total} exercises, A to Z`}
                list={list.rest.slice(0, shown)}
                testID="sa-all"
                picked={session.pickedExercises}
                starred={session.starredExercises}
              />
              {list.rest.length > shown ? (
                <Button
                  label={`Show more (${list.rest.length - shown} left)`}
                  variant="secondary"
                  testID="sa-show-more"
                  onPress={() => setShown(shown + pageSize)}
                />
              ) : null}
            </View>
          )}
        </ScrollView>

        <View style={styles.bar} testID="sa-bar">
          <Text accessibilityLiveRegion="polite" style={styles.count} testID="sa-count">
            {count} picked for today. Tap an exercise to add or remove it.
          </Text>
          <Button label="Done, back to my picks" variant="primary" testID="sa-done" onPress={close} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, backgroundColor: colors.background },
  areaWide: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { flex: 1, width: '100%', backgroundColor: colors.background },
  sheetWide: {
    flex: 1,
    maxWidth: 640,
    maxHeight: 860,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  title: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  scroll: { flex: 1 },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.md },
  searchWrap: { gap: 4 },
  field: {
    minHeight: touchTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, fontFamily: fonts.body, fontSize: 16, color: colors.text },
  clear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  clearMark: { fontSize: 16, color: colors.textMuted },
  soon: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, padding: spacing.md },
  list: { gap: spacing.lg },
  part: { gap: spacing.sm },
  partTitle: { fontFamily: fonts.displaySemiBold, fontSize: 19, color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  rowPicked: { borderColor: colors.accent, borderWidth: 2 },
  main: { flex: 1, minWidth: 0, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, paddingLeft: spacing.md },
  texts: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  arrow: { width: 26, textAlign: 'center', fontSize: 24, color: colors.textMuted },
  checkMark: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 18, color: colors.onAccent },
  star: { width: touchTarget + 4, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  bar: {
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,122,26,0.55)',
    backgroundColor: '#141414',
  },
  count: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: '#FFA35C' },
  pressed: { opacity: 0.7 },
});
