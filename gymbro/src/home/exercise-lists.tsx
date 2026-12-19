/**
 * Favorites, Recent workouts and Saved workouts on Home (GYM-86, GYM-14, GYM-87, GYM-143, GYM-05, GYM-254).
 * GYM-305 (Ryan, 2026-12-14): they are the bottom of Home, in that order. Each lists three rows at most and has
 * See all when it holds more: Favorites opens out in place (there is no Favorites screen), Recent workouts opens
 * Workout history, Saved workouts opens the Saved workouts list. Each has its own empty line.
 * A row opens that exercise on the Workout screen. The star on a row stars or unstars it and never opens it.
 * A saved workout row opens the Saved workouts list on Pick exercises, where loading it asks first (GYM-125).
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BodyPicture } from '@/body/body-picture-view';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { exerciseById } from '@/pick/library';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';

import { savedTitle, useSaved } from '@/pick/saved/saved-store';

import { hasMore, savedLine, savedOnHomeRows, shownRows } from './home-layout';

import { favoriteLine, setsText, standInNames, whenDone } from './history';

function useOpenExercise() {
  const goTo = useGoTo();
  return (id: string) => {
    setSession({ openedExercise: id });
    goTo(screens.workout.path);
  };
}

function Row({
  testID,
  name,
  line,
  starred,
  starLabel,
  starTestID,
  onOpen,
  onStar,
  groups,
}: {
  testID: string;
  name: string;
  line: string;
  /** Recent workouts (GYM-929): the groups the row trains, drawn as a small body picture. */
  groups?: string[];
  starred: boolean;
  starLabel: string;
  starTestID: string;
  onOpen: () => void;
  onStar: () => void;
}) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}. ${line}`}
        testID={testID}
        onPress={onOpen}
        style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}>
        <View style={styles.rowInner}>
          <View style={styles.rowText}>
            <Text style={styles.rowName} numberOfLines={2}>
              {name}
            </Text>
            <Text style={type.small} numberOfLines={2}>
              {line}
            </Text>
          </View>
          {groups && groups.length > 0 ? <BodyPicture groups={groups} height={44} testID={`${testID}-body`} /> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={starLabel}
        testID={starTestID}
        onPress={onStar}
        style={({ pressed }) => [styles.star, pressed && styles.pressed]}>
        <Icon name="star" size={22} color={starred ? colors.accent : colors.textMuted} />
      </Pressable>
    </View>
  );
}

function toggleStar(starred: string[], id: string): string[] {
  return starred.includes(id) ? starred.filter((item) => item !== id) : [...starred, id];
}

export function Favorites() {
  const session = useSession();
  const { units } = useTodayWorkout();
  const open = useOpenExercise();
  const names = new Map(session.history.map((entry) => [entry.id, entry.name]));
  const [all, setAll] = useState(false);
  const count = session.starredExercises.length;
  return (
    <View style={styles.section} testID="favorites">
      <View style={styles.headRow}>
        <Text accessibilityRole="header" style={type.title}>
          Favorites
        </Text>
        {hasMore(count) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={all ? 'Show fewer favorites' : `See all ${count} favorites`}
            accessibilityState={{ expanded: all }}
            testID="favorites-all"
            onPress={() => setAll(!all)}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <Text style={styles.linkText}>{all ? 'Show fewer' : 'See all'}</Text>
          </Pressable>
        ) : null}
      </View>
      {count === 0 ? (
        <Text style={type.small} testID="favorites-empty">
          Star an exercise and it stays here.
        </Text>
      ) : (
        shownRows(session.starredExercises, all).map((id) => {
          const name = names.get(id) ?? exerciseById(id)?.name ?? standInNames[id] ?? id;
          return (
            <Row
              key={id}
              testID={`fav-row-${id}`}
              name={name}
              line={favoriteLine(session.history, id, units)}
              starred
              starLabel={`Remove ${name} from Favorites`}
              starTestID={`fav-unstar-${id}`}
              onOpen={() => open(id)}
              onStar={() => setSession({ starredExercises: toggleStar(session.starredExercises, id) })}
            />
          );
        })
      )}
    </View>
  );
}

/** The muscle group of a recent exercise, for its body picture (GYM-929); none when the library doesn't know it. */
function groupsOf(id: string): string[] {
  const group = exerciseById(id)?.group;
  return group ? [group] : [];
}

export function RecentWorkouts() {
  const session = useSession();
  const { units } = useTodayWorkout();
  const open = useOpenExercise();
  const goTo = useGoTo();
  return (
    <View style={styles.section} testID="recent-workouts">
      <View style={styles.headRow}>
        <Text accessibilityRole="header" style={type.title}>
          Recent workouts
        </Text>
        {hasMore(session.history.length) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="See all workouts in Workout history"
            testID="recent-all"
            onPress={() => goTo(screens.history.path)}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <Text style={styles.linkText}>See all</Text>
          </Pressable>
        ) : null}
      </View>
      {session.history.length === 0 ? (
        <Text style={type.small} testID="recent-empty">
          Your workouts show up here once you finish your first one.
        </Text>
      ) : (
        shownRows(session.history, false).map((entry) => {
          const starred = session.starredExercises.includes(entry.id);
          return (
            <Row
              key={entry.id}
              testID={`recent-row-${entry.id}`}
              name={entry.name}
              line={`${whenDone(entry.daysAgo)}: ${setsText(entry, units)}`}
              starred={starred}
              starLabel={starred ? `Remove ${entry.name} from Favorites` : `Add ${entry.name} to Favorites`}
              starTestID={`recent-star-${entry.id}`}
              groups={groupsOf(entry.id)}
              onOpen={() => open(entry.id)}
              onStar={() => setSession({ starredExercises: toggleStar(session.starredExercises, entry.id) })}
            />
          );
        })
      )}
    </View>
  );
}

export function SavedOnHome() {
  const session = useSession();
  const store = useSaved();
  const goTo = useGoTo();
  const rows = savedOnHomeRows(store);
  const total = store.saved.length + (store.coachWorkout ? 1 : 0);
  // The Saved workouts list sits at the top of the muscle groups step of Pick exercises, like the menu line.
  const openList = () => {
    if (session.pickStep !== 'groups') setSession({ pickStep: 'groups' });
    goTo(screens.pickExercises.path);
  };
  return (
    <View style={styles.section} testID="home-saved">
      <View style={styles.headRow}>
        <Text accessibilityRole="header" style={type.title}>
          Saved workouts
        </Text>
        {hasMore(total) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="See all saved workouts"
            testID="home-saved-all"
            onPress={openList}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <Text style={styles.linkText}>See all</Text>
          </Pressable>
        ) : null}
      </View>
      {rows.length === 0 ? (
        <Text style={type.small} testID="home-saved-empty">
          Finish a workout and tap Save as a workout to keep it here.
        </Text>
      ) : (
        rows.map((workout) => {
          const title = savedTitle(workout);
          const line = savedLine(workout);
          return (
            <Pressable
              key={workout.id}
              accessibilityRole="button"
              accessibilityLabel={`${title}. ${line}. Opens Saved workouts`}
              testID={`home-saved-${workout.id}`}
              onPress={openList}
              style={({ pressed }) => [styles.savedRow, pressed && styles.pressed]}>
              <Text style={styles.rowName} numberOfLines={2}>
                {title}
              </Text>
              <Text style={type.small} numberOfLines={2}>
                {line}
              </Text>
            </Pressable>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: touchTarget },
  link: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  rowMain: { flex: 1, minWidth: 0, minHeight: 64, justifyContent: 'center', gap: spacing.xs, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
  rowName: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  savedRow: {
    minHeight: 64,
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  star: { width: touchTarget + 8, height: touchTarget + 8, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
