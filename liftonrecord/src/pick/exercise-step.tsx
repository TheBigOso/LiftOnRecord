/**
 * Step 2 of Pick exercises, the exercise list (GYM-06, GYM-44, GYM-51, GYM-83, GYM-123, GYM-206).
 * Tap a row to pick it for today, tap again to remove it. The star favorites it and never picks it.
 * The top 50 exercises (GYM-235) come first in their group, after starred ones, then the next 200 of the top 250 (GYM-240),
 * the rest after them. Every exercise has its picture (GYM-446), with the state of its download on it (GYM-435).
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';
import { DownloadQuestion } from '@/exercises/download-question';
import { useScreenSize } from '@/hooks/use-screen-size';
import { BannerAd } from '@/home/banner-ad';
import { useWorkoutDays } from '@/home/day-workouts';
import { lastDone, matchesEquipment, neverTried } from '@/home/fresh-ideas';
import { allCategories, dayAfterChecks } from '@/home/groups';
import { open } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import { finder, libraryAll, matcher } from '@/search-all/filter';
import { GroupFilter } from '@/search-all/group-filter';

import { Dropdown } from './dropdown';
import { ExerciseDetails } from './exercise-details';
import { ExerciseRow, ExerciseTile } from './exercise-row';
import { FindBox } from './find-box';
import { keyboardStays } from './keyboard-away';
import { equipmentOptions } from './equipment';
import { exerciseById, exercisesIn, isIn, type Exercise } from './library';
import { listSizeFor, tileLines } from './list-size';
import { order } from './order';
import { clearPicks, countWithExtras, picksToAdd } from './picks';
import { StartAsk } from './start-ask';
import { addToWorkout, startNewWorkout, startWorkout } from './your-workout/actions';
import { yourWorkoutPage } from './your-workout/page-switch';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** The muscle groups and extra categories (GYM-418) that have exercises to list. */
const listedGroups = allCategories;

/** How many rows show at first, and how many more each "Show more" adds. */
const pageSize = 40;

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

export function ExerciseStep({ find, onFind }: { find: string; onFind: (text: string) => void }) {
  const session = useSession();
  // The muscle groups checked in the filter (GYM-347). Until the person changes them (null) they follow today's.
  // None checked means every exercise (GYM-372), which is also how the step starts with no muscle group picked.
  const [ownChecks, setOwnChecks] = useState<string[] | null>(() => (session.selectedGroups.length === 0 ? [] : null));
  // The day's groups unchecked here, so checking one again puts it back.
  const [takenOff, setTakenOff] = useState<string[]>([]);
  const [equipment, setEquipment] = useState('all');
  const [starredOnly, setStarredOnly] = useState(false);
  const [pickedOnly, setPickedOnly] = useState(false);
  // Only exercises never done, from the person's own workouts (GYM-908).
  const [neverOnly, setNeverOnly] = useState(false);
  const { today, days } = useWorkoutDays();
  const last = useMemo(() => lastDone(days, today), [days, today]);
  // What is typed in the search box (GYM-329). It looks through the whole library until the checks are changed.
  const finding = find.trim() !== '';
  // Leaving the step empties the box for the next visit.
  useEffect(() => () => onFind(''), [onFind]);
  const [shown, setShown] = useState(pageSize);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // The exercise open in more detail over the list (GYM-389).
  const [details, setDetails] = useState<Exercise | null>(null);
  const openDetails = useCallback((exercise: Exercise) => {
    Keyboard.dismiss();
    setDetails(exercise);
  }, []);
  const closeDetails = useCallback(() => setDetails(null), []);
  const screen = useScreenSize();
  const phone = screen === 'phone';
  // How big the exercises are: Workout settings (GYM-448).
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
    if (finding && !pickedOnly) {
      const found = finder(find);
      const rank = new Map(list.map((e) => [e.id, (session.starredExercises.includes(e.id) ? 0 : 4) + [0, 2, 8, 10][Math.max(found(e), 0)] + (isIn(e, listable) ? 0 : 1)]));
      list = [...list].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
    }
    return list;
  }, [ownChecks, everything, equipment, starredOnly, pickedOnly, neverOnly, last, find, finding, listable, session.pickedExercises, session.loadedExercises, session.starredExercises]);

  const reset = (change: () => void) => {
    change();
    setShown(pageSize);
  };

  // Unchecking a muscle takes it off the day, unless one of its exercises is picked (GYM-372).
  const changeChecks = (next: string[]) => {
    const day = dayAfterChecks(session.selectedGroups, checked, next, takenOff, countWithExtras(session.pickedExercises));
    setSession({ selectedGroups: day.selected });
    setTakenOff(day.takenOff);
    setOwnChecks(next);
  };

  return (
    <View style={styles.step} testID="pick-exercises-step">
      {/* The filters start closed, so starred exercises are near the top. Closing them keeps what is set. */}
      <View {...keyboardStays}>
        <FindBox value={find} onChange={(text) => reset(() => onFind(text))} filtersOpen={filtersOpen} onFilters={setFiltersOpen} filtersOn={inUse} />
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
                onChange={(next) => reset(() => changeChecks(next))}
              />
            )}
            <Dropdown label="Equipment" testID="filter-equipment" options={equipmentOptions} value={equipment} onChange={(key) => reset(() => setEquipment(key))} />
          </View>
          <View style={styles.chips}>
            <OnlyChip label="Picked only" testID="picked-only" on={pickedOnly} onPress={() => reset(() => setPickedOnly(!pickedOnly))} />
            <OnlyChip label="Starred only" testID="starred-only" on={starredOnly} onPress={() => reset(() => setStarredOnly(!starredOnly))} />
            <OnlyChip label="Never tried" testID="never-tried" on={neverOnly} onPress={() => reset(() => setNeverOnly(!neverOnly))} />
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
                <View key={line[0].id} style={styles.tiles}>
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
              ))
            : filtered.slice(0, shown).map((exercise) => (
                <ExerciseRow
                  key={exercise.id}
                  size={listSize}
                  exercise={exercise}
                  picked={session.pickedExercises.includes(exercise.id)}
                  starred={session.starredExercises.includes(exercise.id)}
                  onDetails={openDetails}
                />
              ))}
          {filtered.length > shown ? (
            <Button
              label={`Show more (${filtered.length - shown} left)`}
              variant="secondary"
              testID="show-more"
              onPress={() => setShown(shown + pageSize)}
            />
          ) : null}
        </View>
      )}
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

/**
 * The bar at the bottom of the exercise step: how many are picked, Clear, and Add exercise (GYM-385), which starts
 * the workout with these picks (GYM-327). With a workout already going and something new picked it asks first: add these
 * to it, or start new. With nothing new picked it says Back to workout and goes there, so unchecking is the cancel (GYM-386).
 * While someone is searching it is one slim row without Clear, so it does not cover the results (GYM-329).
 */
export function ExerciseBar({ slim }: { slim: boolean }) {
  const session = useSession();
  const picks = session.pickedExercises;
  const count = picks.length;
  const [asking, setAsking] = useState(false);
  const cancelAsk = useCallback(() => setAsking(false), []);
  const added = picksToAdd(session);
  const goingBack = session.workoutInProgress && added.length === 0;
  // Unchecking the last new pick puts the question away for good.
  if (asking && goingBack) setAsking(false);
  const label = goingBack ? 'Back to workout' : 'Add exercise';
  const go = () => {
    if (count === 0) return;
    if (yourWorkoutPage()) setSession({ pickStep: 'workout' });
    else if (goingBack) addToWorkout(picks, session.history, []);
    else if (session.workoutInProgress) setAsking(true);
    else startWorkout(picks, session.history);
  };
  const clear = () => {
    if (count === 0) return;
    clearPicks();
  };
  return (
    <View style={[styles.bar, slim && styles.barSlim]} testID="exercise-bar">
      <DownloadQuestion />
      {asking && count > 0 && session.workoutInProgress ? (
        <StartAsk
          onAdd={() => {
            setAsking(false);
            addToWorkout(picks, session.history, added);
          }}
          onNew={() => {
            setAsking(false);
            startNewWorkout(session);
          }}
          onCancel={cancelAsk}
          cancelButton={false}
        />
      ) : null}
      <View style={slim ? styles.barSlimRow : styles.barFull}>
        <View style={[styles.barRow, slim && styles.barRowSlim]}>
          <Text accessibilityLiveRegion="polite" testID="picked-count" style={styles.count}>
            {count === 1 ? '1 exercise' : `${count} exercises`} picked
          </Text>
          {slim ? null : <Button label="Clear" variant="quiet" testID="clear-picks" style={styles.change} onPress={clear} />}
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
  step: { gap: spacing.md },
  change: { minWidth: 88, paddingHorizontal: spacing.md },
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
  barSlimRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  barRowSlim: { flex: 1, minWidth: 0 },
  goSlim: { minHeight: touchTarget },
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  count: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: '#FFA35C' },
  go: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.accent, paddingHorizontal: spacing.xl },
  goOff: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line },
  goText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
});
