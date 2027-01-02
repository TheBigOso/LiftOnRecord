/**
 * Step 2 of Pick exercises, the exercise list (GYM-06, GYM-44, GYM-51, GYM-83, GYM-123, GYM-206).
 * Tap a row to pick it for today, tap again to remove it. The star favorites it and never picks it.
 * The top 50 exercises (GYM-235) come first in their group, after starred ones, then the next 200 of the top 250 (GYM-240),
 * the rest after them. Every exercise has its picture (GYM-446), with the state of its download on it (GYM-435).
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';
import { numberTyped } from '@/exercises/number-search';
import { numberOf } from '@/exercises/numbers';
import { useScreenSize } from '@/hooks/use-screen-size';
import { BannerAd } from '@/home/banner-ad';
import { useWorkoutDays } from '@/home/day-workouts';
import { lastDone, matchesEquipment, neverTried } from '@/home/fresh-ideas';
import { allCategories, dayAfterChecks } from '@/home/groups';
import { open } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { getSession, setSession, useSession } from '@/state/session';

import { finder, libraryAll, matcher } from '@/search-all/filter';
import { GroupFilter } from '@/search-all/group-filter';

import { Dropdown } from './dropdown';
import { ExerciseDetails } from './exercise-details';
import { ExerciseRow, ExerciseTile } from './exercise-row';
import { FindBox } from './find-box';
import { RowSpot } from './keep-row';
import { keyboardStays } from './keyboard-away';
import { equipmentOptions } from './equipment';
import { exerciseById, exercisesIn, isIn, type Exercise } from './library';
import { chosenGroups, enterList, pageSize, setPlace, useListPlace } from './list-place';
import { ListSettings } from './list-settings';
import { listSizeFor, tileLines } from './list-size';
import { order } from './order';
import { countWithExtras } from './picks';
import { yourWorkoutPage } from './your-workout/page-switch';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** The muscle groups and extra categories (GYM-418) that have exercises to list. */
const listedGroups = allCategories;

/** Picked only, Starred only and Never tried: on is orange. */
function OnlyChip({ label, on, testID, onPress }: { label: string; on: boolean; testID: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      aria-pressed={on}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[styles.chipText, on && { color: colors.onAccent }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ExerciseStep({ onSettings }: { onSettings: () => void }) {
  const session = useSession();
  // The search, the filters and how many rows show stay as they were left, whichever way the person comes back (GYM-481).
  const { find, findGroups, ownChecks, takenOff, equipment, starredOnly, pickedOnly, neverOnly, filtersOpen, shown } = useListPlace();
  useFocusEffect(
    useCallback(() => {
      enterList(chosenGroups(getSession()));
      return () => setPlace({ groups: chosenGroups(getSession()) });
    }, [])
  );
  const { today, days } = useWorkoutDays();
  const last = useMemo(() => lastDone(days, today), [days, today]);
  // What is typed in the search box (GYM-329). It looks through the whole library until the checks are changed.
  const finding = find.trim() !== '';
  // The exercise open in more detail over the list (GYM-389).
  const [details, setDetails] = useState<Exercise | null>(null);
  const openDetails = useCallback((exercise: Exercise) => {
    Keyboard.dismiss();
    setDetails(exercise);
  }, []);
  const closeDetails = useCallback(() => setDetails(null), []);
  // The gear's settings over the list (GYM-493).
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const screen = useScreenSize();
  const phone = screen === 'phone';
  // How big the exercises are: Workout settings (GYM-448) or the gear (GYM-494).
  const listSize = listSizeFor(session.exerciseListSize);
  const across = phone ? 2 : screen === 'tablet' ? 4 : 5;
  const listable = session.selectedGroups;
  const checked = ownChecks ?? (finding ? [] : listable);
  const everything = checked.length === 0;
  const checksDiffer = ownChecks !== null && !everything && (ownChecks.length !== listable.length || ownChecks.some((name) => !listable.includes(name)));
  const inUse = [checksDiffer && !pickedOnly, equipment !== 'all', starredOnly, pickedOnly, neverOnly].filter(Boolean).length;
  const filtered = useMemo(() => {
    let list: Exercise[];
    if (pickedOnly) {
      list = session.pickedExercises.map((id) => exerciseById(id)).filter((e): e is Exercise => Boolean(e));
    } else {
      list = everything ? libraryAll() : exercisesIn(ownChecks ?? listable);
      // A loaded saved workout shows all its exercises, also when one of its muscle groups was taken off (GYM-362).
      if (!ownChecks && !everything) {
        const listed = new Set(list.map((exercise) => exercise.id));
        list = [...list, ...session.loadedExercises.filter((id) => !listed.has(id)).map((id) => exerciseById(id)).filter((e): e is Exercise => Boolean(e))];
      }
    }
    if (finding) list = list.filter(matcher(find));
    if (equipment !== 'all') list = list.filter((exercise) => matchesEquipment(exercise.uses, equipment));
    if (neverOnly) list = neverTried(list, last);
    if (starredOnly) list = list.filter((exercise) => session.starredExercises.includes(exercise.id));
    if (!pickedOnly) {
      // The top 250 first, most common first (the sort keeps the A to Z order of the rest), then starred ones above all.
      list = [...list].sort((a, b) => order(a.id) - order(b.id));
      const star = list.filter((exercise) => session.starredExercises.includes(exercise.id));
      list = [...star, ...list.filter((exercise) => !session.starredExercises.includes(exercise.id))];
      // A loaded saved workout's exercises come before everything, in its own order (GYM-362).
      const at = (id: string) => (session.loadedExercises.includes(id) ? session.loadedExercises.indexOf(id) : session.loadedExercises.length);
      if (session.loadedExercises.length > 0) list = [...list].sort((a, b) => at(a.id) - at(b.id));
    }
    // Search results: starred first (GYM-427), then matches in the name before matches in a nickname, and today's muscle groups first in each.
    // Found only by forgiving a typo: after all of those (GYM-911).
    const number = numberTyped(find);
    if (number !== null) {
      // By number (GYM-483): exactly that one first, then the numbers that start with it, in order.
      list = [...list].sort((a, b) => numberOf(a.id)! - numberOf(b.id)!);
    } else if (finding && !pickedOnly) {
      const found = finder(find);
      const rank = new Map(list.map((e) => [e.id, (session.starredExercises.includes(e.id) ? 0 : 4) + [0, 2, 8, 10][Math.max(found(e), 0)] + (isIn(e, findGroups) ? 0 : 1)]));
      list = [...list].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
    }
    return list;
  }, [ownChecks, everything, equipment, starredOnly, pickedOnly, neverOnly, last, find, finding, findGroups, listable, session.pickedExercises, session.loadedExercises, session.starredExercises]);

  const openSettings = () => {
    onSettings();
    setSettingsOpen(true);
  };

  /** A new search or filter starts the list at its first rows again. */
  const reset = (change: Parameters<typeof setPlace>[0]) => setPlace({ ...change, shown: pageSize });

  // Unchecking a muscle takes it off the day, unless one of its exercises is picked (GYM-372).
  const changeChecks = (next: string[]) => {
    const day = dayAfterChecks(session.selectedGroups, checked, next, takenOff, countWithExtras(session.pickedExercises));
    setSession({ selectedGroups: day.selected });
    reset({ takenOff: day.takenOff, ownChecks: next });
  };

  return (
    <View style={styles.step} testID="pick-exercises-step">
      {/* The filters start closed, so starred exercises are near the top. Closing them keeps what is set. */}
      <View {...keyboardStays}>
        <FindBox value={find} onChange={(text) => reset({ find: text, findGroups: session.selectedGroups })} filtersOpen={filtersOpen} onFilters={(open) => setPlace({ filtersOpen: open })} filtersOn={inUse} onSettings={openSettings} />
      </View>
      {filtersOpen ? (
        <View style={styles.step} testID="filters-area">
          <View style={styles.filters}>
            {/* Picked only lists every pick across all groups, so the group filter steps aside while it is on. */}
            {pickedOnly ? null : (
              <GroupFilter
                inRow
                noneIsAll={everything || checked.length > 0}
                testID="filter-group"
                groups={listedGroups}
                checked={checked}
                today={session.selectedGroups}
                onChange={changeChecks}
              />
            )}
            <Dropdown label="Equipment" testID="filter-equipment" options={equipmentOptions} value={equipment} onChange={(key) => reset({ equipment: key })} />
          </View>
          <View style={styles.chips}>
            <OnlyChip label="Picked only" testID="picked-only" on={pickedOnly} onPress={() => reset({ pickedOnly: !pickedOnly })} />
            <OnlyChip label="Starred only" testID="starred-only" on={starredOnly} onPress={() => reset({ starredOnly: !starredOnly })} />
            <OnlyChip label="Never tried" testID="never-tried" on={neverOnly} onPress={() => reset({ neverOnly: !neverOnly })} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search all exercises"
              testID="search-all"
              onPress={() => open(screens.searchExercises.path)}
              style={({ pressed }) => [styles.chip, styles.searchAll, pressed && styles.pressed]}>
              <Text numberOfLines={1} style={styles.chipText}>
                {phone ? 'Search all' : 'Search all exercises'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <BannerAd />

      {filtered.length === 0 ? (
        listable.length === 0 && !ownChecks && !pickedOnly && !finding ? null : (
          <Text accessibilityLiveRegion="polite" style={styles.none} testID="nothing-matches">
            {finding ? `No exercises match “${find.trim()}”.` : pickedOnly ? 'Nothing picked yet.' : 'No exercises match these filters.'}
          </Text>
        )
      ) : (
        <View style={styles.list} testID="exercise-list">
          {listSize === 'tiles'
            ? tileLines(filtered.slice(0, shown), across).map((line) => (
                <RowSpot key={line[0].id} ids={line.map((exercise) => exercise.id).join(' ')}>
                  <View style={styles.tiles}>
                    {line.map((exercise) => (
                      <ExerciseTile
                        key={exercise.id}
                        exercise={exercise}
                        picked={session.pickedExercises.includes(exercise.id)}
                        starred={session.starredExercises.includes(exercise.id)}
                        onDetails={openDetails}
                      />
                    ))}
                    {/* Keeps the tiles of a line that is not full as wide as the others. */}
                    {line.length < across ? <View style={{ flex: across - line.length, marginLeft: spacing.sm * (across - line.length - 1) }} /> : null}
                  </View>
                </RowSpot>
              ))
            : filtered.slice(0, shown).map((exercise) => (
                <RowSpot key={exercise.id} ids={exercise.id}>
                  <ExerciseRow
                    size={listSize}
                    exercise={exercise}
                    picked={session.pickedExercises.includes(exercise.id)}
                    starred={session.starredExercises.includes(exercise.id)}
                    onDetails={openDetails}
                  />
                </RowSpot>
              ))}
          {filtered.length > shown ? (
            <Button
              label={`Show more (${filtered.length - shown} left)`}
              variant="secondary"
              testID="show-more"
              onPress={() => setPlace({ shown: shown + pageSize })}
            />
          ) : null}
        </View>
      )}
      {settingsOpen ? <ListSettings onClose={closeSettings} /> : null}
      {details ? <ExerciseDetails exercise={details} onClose={closeDetails} /> : null}
      {/* Test builds only: the Workout page with these picks, not started. It sat on Your workout before GYM-327. */}
      {testBuild && !yourWorkoutPage() ? (
        <PlaceholderButton
          label={`Open ${screens.workout.number} ${screens.workout.name}`}
          testID={`open-${screens.workout.number}`}
          onPress={() => open(screens.workout.path)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { gap: spacing.md },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, alignItems: 'flex-start' },
  chip: {
    minHeight: touchTarget + 4,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  searchAll: { flexGrow: 1, alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, padding: spacing.md },
  list: { gap: spacing.sm },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  pressed: { opacity: 0.7 },
});
