/**
 * Step 2 of Pick exercises, the exercise list (GYM-06, GYM-44, GYM-51, GYM-83, GYM-123, GYM-206).
 * Tap a row to pick it for today, tap again to remove it. The star favorites it and never picks it.
 * The top 50 exercises (GYM-235) come first in their group, after starred ones, then the next 200 of the top 250 (GYM-240),
 * each with its still picture (GYM-237, GYM-242). The rest say Icon there until they have downloaded (GYM-420, GYM-425).
 */

import { Image } from 'expo-image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { DayRow } from '@/components/day-row';
import { Icon, Star } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useDownload } from '@/exercises/model-source';
import { usePicture, wantStill } from '@/exercises/stills';
import { topRank } from '@/exercises/top50';
import { nextRank } from '@/exercises/top250';
import { BannerAd } from '@/home/banner-ad';
import { dayAfterChecks, joinGroups, muscleGroups } from '@/home/groups';
import { exercisesBackToMuscleGroup } from '@/shell/back-trail';
import { open, useGoBack } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import { libraryAll, matcher, nameMatches } from '@/search-all/filter';
import { GroupFilter } from '@/search-all/group-filter';

import { Dropdown } from './dropdown';
import { ExerciseDetails } from './exercise-details';
import { FindBox } from './find-box';
import { pickFirstPage } from './first-page-switch';
import { equipmentNames, exerciseById, exercisesIn, type Exercise } from './library';
import { clearPicks, picksToAdd, togglePick, toggleStarred } from './picks';
import { StartAsk } from './start-ask';
import { addToWorkout, startNewWorkout, startWorkout } from './your-workout/actions';
import { yourWorkoutPage } from './your-workout/page-switch';

/** Top 50 exercises sort by their rank, then the next 200 of the top 250 (GYM-240) by theirs; every other exercise after them. */
function order(id: string): number {
  const rank = topRank(id);
  if (rank >= 0) return rank;
  const next = nextRank(id);
  return next < 0 ? Number.MAX_SAFE_INTEGER : 50 + next;
}

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** The muscle groups that have exercises to list. */
const listedGroups = muscleGroups;

/** How many rows show at first, and how many more each "Show more" adds. */
const pageSize = 40;

function Row({ exercise, picked, starred, onDetails }: { exercise: Exercise; picked: boolean; starred: boolean; onDetails: (exercise: Exercise) => void }) {
  const session = useSession();
  const toggle = () => togglePick(session.pickedExercises, exercise.id);
  const picture = usePicture(exercise.id);
  const { state, percent } = useDownload(exercise.id);
  // Downloaded without being opened: its picture is taken now (GYM-435).
  const needsPicture = state === 'saved' && picture === undefined;
  useEffect(() => {
    if (needsPicture) wantStill(exercise.id);
  }, [needsPicture, exercise.id]);
  const status = state === 'waiting' || state === 'downloading' ? `${percent}%` : state === 'failed' ? 'Not saved' : 'Icon';
  return (
    <View style={[styles.row, picked && styles.rowPicked]} testID={`ex-row-${exercise.id}`}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`${exercise.name}. ${exercise.group}, ${equipmentNames[exercise.equipment]}`}
        accessibilityState={{ checked: picked }}
        aria-checked={picked}
        testID={`ex-pick-${exercise.id}`}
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
        {picture !== undefined ? (
          <View aria-hidden style={styles.picture} testID={`ex-picture-${exercise.id}`}>
            <Image source={picture} style={styles.pictureImage} contentFit="cover" accessible={false} />
          </View>
        ) : (
          // Its picture comes here once the exercise has downloaded (GYM-425, GYM-420); until then how that is going (GYM-435).
          <View aria-hidden style={[styles.picture, styles.noPicture]} testID={`ex-no-picture-${exercise.id}`}>
            <Text style={[type.small, styles.status]}>{status}</Text>
          </View>
        )}
        <View style={styles.words}>
          {picked ? (
            <View style={styles.band}>
              <Text style={styles.bandText}>Picked for today</Text>
            </View>
          ) : null}
          <Text numberOfLines={2} style={styles.name}>
            {exercise.name}
          </Text>
          <Text numberOfLines={1} style={type.small}>
            {exercise.group} · {equipmentNames[exercise.equipment]}
          </Text>
        </View>
      </Pressable>
      <View style={styles.side}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={starred ? `Remove ${exercise.name} from favorites` : `Add ${exercise.name} to favorites`}
          testID={`ex-star-${exercise.id}`}
          onPress={() => setSession({ starredExercises: toggleStarred(session.starredExercises, exercise.id) })}
          style={({ pressed }) => [styles.star, pressed && styles.pressed]}>
          <Star on={starred} size={22} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Details of ${exercise.name}`}
          testID={`ex-details-${exercise.id}`}
          onPress={() => onDetails(exercise)}
          style={({ pressed }) => [styles.how, pressed && styles.pressed]}>
          <Icon name="expand" size={18} color={colors.accent} />
          <Text style={styles.howText}>Details</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Picked only and Starred only: on is orange. */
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
  const goBack = useGoBack();
  // The muscle groups checked in the filter (GYM-347). Until the person changes them (null) they follow today's.
  // None checked means every exercise (GYM-372), which is also how the step starts with no muscle group picked.
  const [ownChecks, setOwnChecks] = useState<string[] | null>(() => (session.selectedGroups.length === 0 ? [] : null));
  // The day's groups unchecked here, so checking one again puts it back.
  const [takenOff, setTakenOff] = useState<string[]>([]);
  const [equipment, setEquipment] = useState('all');
  const [starredOnly, setStarredOnly] = useState(false);
  const [pickedOnly, setPickedOnly] = useState(false);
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
  const phone = useScreenSize() === 'phone';
  const listable = session.selectedGroups;
  const checked = ownChecks ?? (finding ? [] : listable);
  const everything = ownChecks ? ownChecks.length === 0 : finding;
  const checksDiffer = ownChecks !== null && !everything && (ownChecks.length !== listable.length || ownChecks.some((name) => !listable.includes(name)));
  const inUse = [checksDiffer && !pickedOnly, equipment !== 'all', starredOnly, pickedOnly].filter(Boolean).length;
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
    if (equipment !== 'all') list = list.filter((exercise) => String(exercise.equipment) === equipment);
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
    if (finding && !pickedOnly) {
      const rank = new Map(list.map((e) => [e.id, (session.starredExercises.includes(e.id) ? 0 : 4) + (nameMatches(e, find) ? 0 : 2) + (listable.includes(e.group) ? 0 : 1)]));
      list = [...list].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
    }
    return list;
  }, [ownChecks, everything, equipment, starredOnly, pickedOnly, find, finding, listable, session.pickedExercises, session.loadedExercises, session.starredExercises]);

  const equipmentOptions = [
    { key: 'all', label: 'All equipment' },
    ...equipmentNames.slice(0, 5).map((name, index) => ({ key: String(index), label: name })),
  ];
  const reset = (change: () => void) => {
    change();
    setShown(pageSize);
  };

  // Unchecking a muscle takes it off the day, unless one of its exercises is picked (GYM-372).
  const changeChecks = (next: string[]) => {
    const day = dayAfterChecks(session.selectedGroups, checked, next, takenOff, session.pickedToday);
    setSession({ selectedGroups: day.selected });
    setTakenOff(day.takenOff);
    setOwnChecks(next);
  };

  return (
    <View style={styles.step} testID="pick-exercises-step">
      {/* One row (Ryan, 2026-12-22, GYM-341): today's muscles, Change, and the way back to the muscles. */}
      {/* Opened from the Muscle group page (GYM-308, GYM-309), Back returns to that page; otherwise to the Muscle groups step. */}
      <DayRow
        testID="today-bar"
        line={joinGroups(session.selectedGroups) || (everything ? 'All muscle groups' : '')}
        onChange={() => (pickFirstPage() ? setSession({ pickStep: 'groups' }) : goBack(screens.muscleGroup.path))}
        onBack={() => (exercisesBackToMuscleGroup(session.exercisesFrom, session.trail) ? goBack(screens.muscleGroup.path) : setSession({ pickStep: 'groups' }))}
      />

      {/* The filters start closed, so starred exercises are near the top. Closing them keeps what is set. */}
      <FindBox value={find} onChange={(text) => reset(() => onFind(text))} filtersOpen={filtersOpen} onFilters={setFiltersOpen} filtersOn={inUse} />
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
          {filtered.slice(0, shown).map((exercise) => (
            <Row
              key={exercise.id}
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
  searchAll: { flexGrow: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, padding: spacing.md },
  list: { gap: spacing.sm },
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
  main: { flex: 1, minWidth: 0, minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, paddingRight: spacing.md, paddingLeft: spacing.sm },
  picture: { width: 64, height: 64, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surface },
  status: { textAlign: 'center' },
  noPicture: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: colors.line },
  pictureImage: { width: '100%', height: '100%' },
  words: { flex: 1, minWidth: 0, gap: 2 },
  band: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, backgroundColor: colors.accent, marginBottom: 2 },
  bandText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  side: { alignItems: 'center', justifyContent: 'center', paddingRight: spacing.xs },
  star: { width: touchTarget + 4, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  how: { flexDirection: 'row', gap: spacing.xs, minHeight: touchTarget, minWidth: touchTarget + 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs },
  howText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.accent, textAlign: 'center' },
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
