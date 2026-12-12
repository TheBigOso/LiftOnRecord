/**
 * Step 2 of Pick exercises, the exercise list (GYM-06, GYM-44, GYM-51, GYM-83, GYM-123, GYM-206, GYM-910).
 * Tap a row to pick it for today, tap again to remove it. The star favorites it and never picks it.
 * The top 50 exercises (GYM-235) come first in their group, after starred ones, then the next 200 of the top 250 (GYM-240),
 * each with its still picture (GYM-237, GYM-242).
 * Never tried (GYM-908) keeps only the exercises the person has never done, from their own logs on the phone.
 * Equipment (GYM-910): several types can be picked at once, and the list leaves out exercises that need kit the person
 * turned off in My gym (Workout settings), with a line that says how many and links there. The Equipment picks are
 * shared with Fresh ideas on Home (GYM-908), so both follow the same choice.
 */

import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { pictureFor, topRank } from '@/exercises/top50';
import { nextRank } from '@/exercises/top250';
import { BannerAd } from '@/home/banner-ad';
import { useWorkoutDays } from '@/home/day-workouts';
import { lastDone, matchesEquipment, neverTried } from '@/home/fresh-ideas';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import { Dropdown, MultiDropdown } from './dropdown';
import { equipmentOptionsFor, setEquipmentFilter, useEquipmentFilter } from './equipment-filter';
import { filterLabel } from './kit';
import { comingSoonNames, equipmentNames, exerciseById, exercisesIn, hiddenCountIn, type Exercise } from './library';
import { useMyGym } from './my-gym';
import { togglePick, toggleStarred } from './picks';

/** Top 50 exercises sort by their rank, then the next 200 of the top 250 (GYM-240) by theirs; every other exercise after them. */
export function listOrder(id: string): number {
  const rank = topRank(id);
  if (rank >= 0) return rank;
  const next = nextRank(id);
  return next < 0 ? Number.MAX_SAFE_INTEGER : 50 + next;
}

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

export function ExerciseStep() {
  const session = useSession();
  const [group, setGroup] = useState('all');
  // The Equipment picks (several at once, GYM-910) are shared with Fresh ideas on Home (GYM-908).
  const equipment = useEquipmentFilter();
  const myGym = useMyGym();
  const [starredOnly, setStarredOnly] = useState(false);
  const [pickedOnly, setPickedOnly] = useState(false);
  const [neverOnly, setNeverOnly] = useState(false);
  const { today, days } = useWorkoutDays();
  const last = useMemo(() => lastDone(days, today), [days, today]);
  const [shown, setShown] = useState(pageSize);

  const listable = useMemo(() => session.selectedGroups.filter((name) => !comingSoonNames.includes(name)), [session.selectedGroups]);
  const soon = session.selectedGroups.filter((name) => comingSoonNames.includes(name));
  // The types the filter offers: those in today's list (My gym applied), plus any already picked so they can be unticked.
  const base = useMemo(
    () => exercisesIn(group === 'all' ? listable : [group]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [group, listable, myGym]
  );
  const hiddenCount = useMemo(
    () => hiddenCountIn(listable),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [listable, myGym]
  );
  const filtered = useMemo(() => {
    let list: Exercise[];
    if (pickedOnly) {
      list = session.pickedExercises.map((id) => exerciseById(id)).filter((e): e is Exercise => Boolean(e));
    } else {
      list = base;
    }
    list = list.filter((exercise) => matchesEquipment(exercise.equipment, equipment));
    if (neverOnly) list = neverTried(list, last);
    if (starredOnly) list = list.filter((exercise) => session.starredExercises.includes(exercise.id));
    if (!pickedOnly) {
      // The top 250 first, most common first (the sort keeps the A to Z order of the rest), then starred ones above all.
      list = [...list].sort((a, b) => listOrder(a.id) - listOrder(b.id));
      const star = list.filter((exercise) => session.starredExercises.includes(exercise.id));
      list = [...star, ...list.filter((exercise) => !session.starredExercises.includes(exercise.id))];
    }
    return list;
  }, [base, equipment, starredOnly, pickedOnly, neverOnly, last, session.pickedExercises, session.starredExercises]);

  const groupOptions = [{ key: 'all', label: listable.length > 1 ? 'All today’s groups' : 'All' }, ...listable.map((name) => ({ key: name, label: name }))];
  const pickedTypes = equipment.map(Number).sort((a, b) => a - b);
  const equipmentOptions = equipmentOptionsFor(base.map((exercise) => exercise.equipment), equipment);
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
            {session.selectedGroups.length > 0 ? session.selectedGroups.join(', ') : 'No muscle groups picked yet'}
          </Text>
        </View>
        <Button label="Change" variant="quiet" testID="change-groups" style={styles.change} onPress={() => setSession({ pickStep: 'groups' })} />
      </View>
      <Button label="Back to Muscle groups" variant="secondary" testID="back-to-groups" onPress={() => setSession({ pickStep: 'groups' })} />

      <View style={styles.filters}>
        {/* Picked only lists every pick across all groups, so the group filter steps aside while it is on. */}
        {pickedOnly ? null : (
          <Dropdown label="Muscle group" testID="filter-group" options={groupOptions} value={group} onChange={(key) => reset(() => setGroup(key))} />
        )}
        <MultiDropdown
          label="Equipment"
          allLabel="All equipment"
          summary={filterLabel(pickedTypes, equipmentNames)}
          testID="filter-equipment"
          options={equipmentOptions}
          values={equipment}
          onChange={(keys) => reset(() => setEquipmentFilter(keys))}
        />
      </View>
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Never tried"
          accessibilityHint="Shows only the exercises you have never done"
          accessibilityState={{ selected: neverOnly }}
          aria-pressed={neverOnly}
          testID="never-tried"
          onPress={() => reset(() => setNeverOnly(!neverOnly))}
          style={({ pressed }) => [styles.chip, neverOnly && styles.chipOn, pressed && styles.pressed]}>
          <Text style={[styles.chipText, neverOnly && { color: colors.onAccent }]}>Never tried</Text>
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

      {hiddenCount > 0 && !pickedOnly ? (
        <View style={styles.myGym} testID="my-gym-note">
          <Text style={[type.small, styles.myGymText]} testID="my-gym-hidden">
            My gym hides {hiddenCount === 1 ? '1 exercise' : `${hiddenCount} exercises`} that need kit you turned off.
          </Text>
          <Button label="Change My gym" variant="quiet" testID="my-gym-change" style={styles.change} onPress={() => open(screens.workoutSettings.path)} />
        </View>
      ) : null}

      <BannerAd />

      {soon.length > 0 && !pickedOnly ? (
        <View style={styles.soon} testID="coming-soon">
          <Text style={type.small}>{soon.join(' and ')} {soon.length === 1 ? 'is' : 'are'} coming soon.</Text>
        </View>
      ) : null}
      {session.selectedGroups.length === 0 && !pickedOnly ? (
        <Text style={type.small} testID="no-groups">Pick a muscle group first to see its exercises.</Text>
      ) : filtered.length === 0 ? (
        listable.length === 0 && !pickedOnly ? null : (
          <Text accessibilityLiveRegion="polite" style={styles.none} testID="nothing-matches">
            {pickedOnly && session.pickedExercises.length === 0
              ? 'Nothing picked yet.'
              : neverOnly
                ? 'You have tried every exercise that matches these filters.'
                : 'No exercises match these filters.'}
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
    </View>
  );
}

/** The bar at the bottom of the exercise step: how many are picked, Clear, and Let's go to the workout. */
export function ExerciseBar() {
  const session = useSession();
  const count = session.pickedExercises.length;
  return (
    <View style={styles.bar} testID="exercise-bar">
      <View style={styles.barRow}>
        <Text accessibilityLiveRegion="polite" testID="picked-count" style={styles.count}>
          {count === 1 ? '1 exercise' : `${count} exercises`} picked
        </Text>
        <Button label="Clear" variant="quiet" testID="clear-picks" style={styles.change} onPress={() => (count > 0 ? setSession({ pickedExercises: [], pickedToday: {} }) : undefined)} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Let’s go to the workout"
        accessibilityState={{ disabled: count === 0 }}
        disabled={count === 0}
        testID="lets-go"
        onPress={() => (count > 0 ? setSession({ pickStep: 'workout' }) : undefined)}
        style={({ pressed }) => [styles.go, count === 0 && styles.goOff, pressed && count > 0 && styles.pressed]}>
        <Text style={[styles.goText, count === 0 && { color: colors.textMuted }]}>Let’s go to the workout</Text>
      </Pressable>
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
  myGym: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  myGymText: { flex: 1, minWidth: 180, color: colors.text },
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
  bandText: type.tag,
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
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  count: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: '#FFA35C' },
  go: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.accent, paddingHorizontal: spacing.xl },
  goOff: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line },
  goText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
});
