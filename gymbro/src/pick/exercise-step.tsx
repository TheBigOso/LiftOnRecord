/**
 * Step 2 of Pick exercises, the exercise list (GYM-06, GYM-44, GYM-51, GYM-83, GYM-123, GYM-206).
 * Tap a row to pick it for today, tap again to remove it. The star favorites it and never picks it.
 * The top 50 exercises (GYM-235) come first in their group, after starred ones, then the next 200 of the top 250 (GYM-240),
 * each with its still picture (GYM-237, GYM-242).
 */

import { Image } from 'expo-image';
import { useEffect, useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { pictureFor, topRank } from '@/exercises/top50';
import { nextRank } from '@/exercises/top250';
import { BannerAd } from '@/home/banner-ad';
import { joinGroups } from '@/home/groups';
import { exercisesBackToMuscleGroup } from '@/shell/back-trail';
import { open, useGoBack } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';
import { setTodayWorkout } from '@/state/today-workout';

import { libraryAll, matcher, nameMatches } from '@/search-all/filter';

import { Dropdown } from './dropdown';
import { FindBox } from './find-box';
import { comingSoonNames, equipmentNames, exerciseById, exercisesIn, type Exercise } from './library';
import { togglePick, toggleStarred } from './picks';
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

/** How many rows show at first, and how many more each "Show more" adds. */
const pageSize = 40;

function Row({ exercise, picked, starred }: { exercise: Exercise; picked: boolean; starred: boolean }) {
  const session = useSession();
  const goToWorkout = () => {
    setSession({ openedExercise: exercise.id });
    open(screens.workout.path);
  };
  const toggle = () => togglePick(session.pickedExercises, exercise.id);
  const picture = pictureFor(exercise.id);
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
        style={({ pressed }) => [styles.main, picture !== undefined && styles.mainWithPicture, pressed && styles.pressed]}>
        {picture !== undefined ? (
          <View aria-hidden style={styles.picture} testID={`ex-picture-${exercise.id}`}>
            <Image source={picture} style={styles.pictureImage} contentFit="cover" accessible={false} />
          </View>
        ) : null}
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
          <Icon name="star" size={22} color={starred ? colors.accent : colors.textMuted} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`How to do ${exercise.name}`}
          testID={`ex-how-${exercise.id}`}
          onPress={goToWorkout}
          style={({ pressed }) => [styles.how, pressed && styles.pressed]}>
          <Text style={styles.howText}>How to do it</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function ExerciseStep({ find, onFind }: { find: string; onFind: (text: string) => void }) {
  const session = useSession();
  const goBack = useGoBack();
  const [group, setGroup] = useState('all');
  const [equipment, setEquipment] = useState('all');
  const [starredOnly, setStarredOnly] = useState(false);
  const [pickedOnly, setPickedOnly] = useState(false);
  // What is typed in the search box (GYM-329). It looks through the whole library unless one muscle group is chosen.
  const finding = find.trim() !== '';
  // Leaving the step empties the box for the next visit.
  useEffect(() => () => onFind(''), [onFind]);
  const [shown, setShown] = useState(pageSize);

  const listable = useMemo(() => session.selectedGroups.filter((name) => !comingSoonNames.includes(name)), [session.selectedGroups]);
  const soon = session.selectedGroups.filter((name) => comingSoonNames.includes(name));
  const filtered = useMemo(() => {
    let list: Exercise[];
    if (pickedOnly) {
      list = session.pickedExercises.map((id) => exerciseById(id)).filter((e): e is Exercise => Boolean(e));
    } else {
      list = group !== 'all' ? exercisesIn([group]) : finding ? libraryAll() : exercisesIn(listable);
    }
    if (finding) list = list.filter(matcher(find));
    if (equipment !== 'all') list = list.filter((exercise) => String(exercise.equipment) === equipment);
    if (starredOnly) list = list.filter((exercise) => session.starredExercises.includes(exercise.id));
    if (!pickedOnly) {
      // The top 250 first, most common first (the sort keeps the A to Z order of the rest), then starred ones above all.
      list = [...list].sort((a, b) => order(a.id) - order(b.id));
      const star = list.filter((exercise) => session.starredExercises.includes(exercise.id));
      list = [...star, ...list.filter((exercise) => !session.starredExercises.includes(exercise.id))];
    }
    // Search results: matches in the name before matches in a nickname, and today's muscle groups first in each.
    if (finding && !pickedOnly) {
      const rank = new Map(list.map((e) => [e.id, (nameMatches(e, find) ? 0 : 2) + (listable.includes(e.group) ? 0 : 1)]));
      list = [...list].sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
    }
    return list;
  }, [group, equipment, starredOnly, pickedOnly, find, finding, listable, session.pickedExercises, session.starredExercises]);

  const groupOptions = [{ key: 'all', label: finding ? 'All muscle groups' : listable.length > 1 ? 'All today’s groups' : 'All' }, ...listable.map((name) => ({ key: name, label: name }))];
  const equipmentOptions = [
    { key: 'all', label: 'All equipment' },
    ...equipmentNames.slice(0, 5).map((name, index) => ({ key: String(index), label: name })),
  ];
  const reset = (change: () => void) => {
    change();
    setShown(pageSize);
  };

  return (
    <View style={styles.step} testID="pick-exercises-step">
      <View style={styles.todayBar} testID="today-bar">
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={type.label}>Today</Text>
          <Text numberOfLines={2} style={styles.todayText} testID="today-groups">
            {/* The same wording as the Exercise page: "Chest and Back", not "Chest, Back" (GYM-281 validation, finding 2). */}
            {session.selectedGroups.length > 0 ? joinGroups(session.selectedGroups) : 'No muscle groups picked yet'}
          </Text>
        </View>
        <Button label="Change" variant="quiet" testID="change-groups" style={styles.change} onPress={() => setSession({ pickStep: 'groups' })} />
      </View>
      {/* The same wording as the Exercise page's button (GYM-281 validation, finding 2). */}
      {/* Opened from the Muscle group page (GYM-308, GYM-309), Back returns to that page; otherwise to the Muscle groups step. */}
      <Button
        label="Back to muscle groups"
        icon="backDouble"
        variant="secondary"
        testID="back-to-groups"
        onPress={() => (exercisesBackToMuscleGroup(session.exercisesFrom, session.trail) ? goBack(screens.muscleGroup.path) : setSession({ pickStep: 'groups' }))}
      />

      <View style={styles.filters}>
        {/* Picked only lists every pick across all groups, so the group filter steps aside while it is on. */}
        {pickedOnly ? null : (
          <Dropdown label="Muscle group" testID="filter-group" options={groupOptions} value={group} onChange={(key) => reset(() => setGroup(key))} />
        )}
        <Dropdown label="Equipment" testID="filter-equipment" options={equipmentOptions} value={equipment} onChange={(key) => reset(() => setEquipment(key))} />
      </View>
      <FindBox value={find} onChange={(text) => reset(() => onFind(text))} />
      <View style={styles.filters}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Picked only"
          accessibilityState={{ selected: pickedOnly }}
          aria-pressed={pickedOnly}
          testID="picked-only"
          onPress={() => reset(() => setPickedOnly(!pickedOnly))}
          style={({ pressed }) => [styles.chip, pickedOnly && styles.chipOn, pressed && styles.pressed]}>
          <Text style={[styles.chipText, pickedOnly && { color: colors.onAccent }]}>Picked only</Text>
        </Pressable>
        <Button label="Search all exercises" variant="secondary" testID="search-all" style={styles.searchAll} onPress={() => open(screens.searchExercises.path)} />
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel="Starred only"
        accessibilityState={{ checked: starredOnly }}
        aria-checked={starredOnly}
        testID="starred-only"
        onPress={() => reset(() => setStarredOnly(!starredOnly))}
        style={({ pressed }) => [styles.switchRow, pressed && styles.pressed]}>
        <View style={[styles.track, starredOnly && styles.trackOn]}>
          <View style={[styles.knob, starredOnly && styles.knobOn]} />
        </View>
        <Text style={styles.switchText}>Starred only</Text>
      </Pressable>

      <BannerAd />

      {soon.length > 0 && !pickedOnly && !finding ? (
        <View style={styles.soon} testID="coming-soon">
          <Text style={type.small}>{soon.join(' and ')} {soon.length === 1 ? 'is' : 'are'} coming soon.</Text>
        </View>
      ) : null}
      {session.selectedGroups.length === 0 && !pickedOnly && !finding ? (
        <Text style={type.small} testID="no-groups">Pick a muscle group first to see its exercises.</Text>
      ) : filtered.length === 0 ? (
        listable.length === 0 && !pickedOnly && !finding ? null : (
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
 * The bar at the bottom of the exercise step: how many are picked, Clear, and Let's go to the workout, which starts
 * the workout with these picks (GYM-327). With a workout already going it asks first: add these to it, or start new.
 * While someone is searching it is one slim row without Clear, so it does not cover the results (GYM-329).
 */
export function ExerciseBar({ slim }: { slim: boolean }) {
  const session = useSession();
  const picks = session.pickedExercises;
  const count = picks.length;
  const [asking, setAsking] = useState(false);
  const cancelAsk = useCallback(() => setAsking(false), []);
  const go = () => {
    if (count === 0) return;
    if (yourWorkoutPage()) setSession({ pickStep: 'workout' });
    else if (session.workoutInProgress) setAsking(true);
    else startWorkout(picks, session.history);
  };
  const clear = () => {
    if (count === 0) return;
    setSession({ pickedExercises: [], pickedToday: {} });
    // The name came with a loaded plan. With its exercises gone, the next workout must not carry it (GYM-327).
    if (!session.workoutInProgress) setTodayWorkout({ name: '' });
  };
  return (
    <View style={[styles.bar, slim && styles.barSlim]} testID="exercise-bar">
      {asking && count > 0 && session.workoutInProgress ? (
        <StartAsk
          onAdd={() => {
            setAsking(false);
            addToWorkout(picks, session.history);
          }}
          onNew={() => {
            setAsking(false);
            startNewWorkout(session);
          }}
          onCancel={cancelAsk}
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
          accessibilityLabel="Let’s go to the workout"
          accessibilityState={{ disabled: count === 0 }}
          disabled={count === 0}
          testID="lets-go"
          onPress={go}
          style={({ pressed }) => [styles.go, slim && styles.goSlim, count === 0 && styles.goOff, pressed && count > 0 && styles.pressed]}>
          <Text style={[styles.goText, count === 0 && { color: colors.textMuted }]}>{slim ? 'Let’s go' : 'Let’s go to the workout'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { gap: spacing.md },
  todayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  todayText: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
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
  searchAll: { flex: 1, minWidth: 160, minHeight: touchTarget + 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget },
  track: { width: 46, height: 26, borderRadius: 13, backgroundColor: colors.line, justifyContent: 'center', paddingHorizontal: 3 },
  trackOn: { backgroundColor: colors.accent },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.text },
  knobOn: { alignSelf: 'flex-end', backgroundColor: colors.onAccent },
  switchText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  soon: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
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
  main: { flex: 1, minWidth: 0, minHeight: 72, justifyContent: 'center', gap: 2, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  mainWithPicture: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: spacing.md, paddingLeft: spacing.sm },
  picture: { width: 64, height: 64, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surface },
  pictureImage: { width: '100%', height: '100%' },
  words: { flex: 1, minWidth: 0, gap: 2 },
  band: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, backgroundColor: colors.accent, marginBottom: 2 },
  bandText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  side: { alignItems: 'center', justifyContent: 'center', paddingRight: spacing.xs },
  star: { width: touchTarget + 4, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  how: { minHeight: touchTarget, minWidth: touchTarget + 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs },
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
