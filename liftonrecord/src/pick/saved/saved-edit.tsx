/**
 * Screen 4c, Edit workout (GYM-249), opened by Edit on the saved workout detail screen. Rename, move exercises up
 * and down, remove them and add new ones from the exercise library. Save keeps the changes and Cancel drops them;
 * both, and the back button, return to the detail screen. The sets of an exercise already in the workout are kept
 * as saved; an added one starts with the standard sets and reps (Workout settings) at weight 0.
 */

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { search } from '@/home/search';
import { useScreenSize } from '@/hooks/use-screen-size';
import { pickFirstPage } from '@/pick/first-page-switch';
import { exerciseById } from '@/pick/library';
import { useGoTo } from '@/shell/navigate';
import { savedWorkoutsPath, screens } from '@/shell/routes';
import { getTodayWorkout, setsFor } from '@/state/today-workout';
import { exerciseName } from '@/workout/store';

import { SavedLoading, SavedMissing, detailStyles, useViewingId } from './saved-detail';
import { findSaved, savedTitle, updateSaved, useSaved, type SavedExercise, type SavedWorkout } from './saved-store';

/** The most search results listed under the Add box. */
const maxResults = 6;

/**
 * The muscle groups after an edit: the saved groups that still have an exercise, in their order, then the groups
 * of added exercises. When an exercise is not in the library its group is unknown, so every saved group is kept.
 */
export function groupsAfterEdit(before: string[], exercises: SavedExercise[]): string[] {
  const groups = exercises.map((exercise) => exerciseById(exercise.id)?.group);
  if (groups.some((group) => !group)) {
    return [...before, ...groups.filter((group): group is string => !!group && !before.includes(group))];
  }
  const found = new Set(groups as string[]);
  const kept = before.filter((group) => found.has(group));
  return [...kept, ...[...found].filter((group) => !kept.includes(group))];
}

type Draft = { name: string; exercises: SavedExercise[] };

function draftOf(workout: SavedWorkout): Draft {
  return { name: workout.name, exercises: workout.exercises };
}

function SmallButton({ label, text, onPress, disabled, testID }: { label: string; text: string; onPress: () => void; disabled?: boolean; testID: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      aria-disabled={!!disabled}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.small, disabled && styles.smallDisabled, pressed && styles.pressed]}>
      <Text style={[styles.smallText, disabled && styles.smallTextDisabled]}>{text}</Text>
    </Pressable>
  );
}

export function SavedEditScreen() {
  const size = useScreenSize();
  const wide = size !== 'phone';
  const store = useSaved();
  const id = useViewingId();
  const workout = findSaved(id, store);
  if (!workout) {
    return (
      <View style={styles.root} testID={`screen-${screens.savedWorkoutEdit.number}`}>
        <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
          <View style={styles.stack}>{store.loaded ? <SavedMissing testID="saved-edit-missing" /> : <SavedLoading />}</View>
        </ScrollView>
      </View>
    );
  }
  // Keyed by the workout, so another workout (or the server list arriving after the page opened) starts a fresh draft.
  return <EditForm key={id} id={id} workout={workout} wide={wide} />;
}

function EditForm({ id, workout, wide }: { id: string; workout: SavedWorkout; wide: boolean }) {
  const goTo = useGoTo();
  const [draft, setDraft] = useState<Draft>(() => draftOf(workout));
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');

  // Back to Home, where it was opened from; the saved workout page went with the page before it (GYM-362).
  const backToDetail = () => goTo(pickFirstPage() ? screens.savedWorkout.path : savedWorkoutsPath);

  const change = (next: Partial<Draft>) => {
    setMessage('');
    setDraft({ ...draft, ...next });
  };
  const move = (index: number, by: -1 | 1) => {
    const exercises = [...draft.exercises];
    const [item] = exercises.splice(index, 1);
    exercises.splice(index + by, 0, item);
    change({ exercises });
  };
  const remove = (index: number) => change({ exercises: draft.exercises.filter((_, at) => at !== index) });
  const add = (exerciseId: string) => {
    if (draft.exercises.some((exercise) => exercise.id === exerciseId)) return;
    change({ exercises: [...draft.exercises, { id: exerciseId, sets: setsFor(exerciseId, undefined, { ...getTodayWorkout(), sets: {} }) }] });
  };
  const save = () => {
    if (draft.exercises.length === 0) {
      setMessage('Keep at least one exercise, or remove the whole workout from the Saved workouts list.');
      return;
    }
    updateSaved(id, { name: draft.name, groups: groupsAfterEdit(workout.groups, draft.exercises), exercises: draft.exercises });
    backToDetail();
  };

  const results = query.trim() ? search(query).exercises.slice(0, maxResults) : [];
  const last = draft.exercises.length - 1;

  return (
    <View style={styles.root} testID={`screen-${screens.savedWorkoutEdit.number}`}>
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]} keyboardShouldPersistTaps="handled">
        <View style={styles.stack}>
          <TextField
            label="Workout name"
            value={draft.name}
            maxLength={80}
            placeholder={savedTitle({ ...workout, name: '' })}
            onChangeText={(name) => change({ name })}
            testID="saved-edit-name"
          />
          <View style={styles.section}>
            <Text accessibilityRole="header" style={type.heading}>
              Exercises
            </Text>
            {draft.exercises.length === 0 ? (
              <Text style={type.small} testID="saved-edit-empty">
                No exercises left. Add one below.
              </Text>
            ) : (
              <View style={styles.list} testID="saved-edit-list">
                {draft.exercises.map((exercise, index) => {
                  const name = exerciseName(exercise.id);
                  return (
                    <View key={exercise.id} style={[styles.row, wide && styles.rowWide]} testID={`saved-edit-row-${exercise.id}`}>
                      <View style={styles.rowName}>
                        <Text style={styles.number}>{index + 1}</Text>
                        <Text style={styles.exerciseName}>{name}</Text>
                      </View>
                      <View style={styles.rowButtons}>
                        <SmallButton label={`Move ${name} up`} text="Up" disabled={index === 0} testID={`saved-edit-up-${exercise.id}`} onPress={() => move(index, -1)} />
                        <SmallButton label={`Move ${name} down`} text="Down" disabled={index === last} testID={`saved-edit-down-${exercise.id}`} onPress={() => move(index, 1)} />
                        <SmallButton label={`Remove ${name}`} text="Remove" testID={`saved-edit-remove-${exercise.id}`} onPress={() => remove(index)} />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
          <View style={styles.section}>
            <TextField label="Add an exercise" value={query} placeholder="Search exercises, like bench press" onChangeText={setQuery} testID="saved-edit-search" />
            {results.length > 0 ? (
              <View style={styles.list} testID="saved-edit-results">
                {results.map((result) => {
                  const inIt = draft.exercises.some((exercise) => exercise.id === result.id);
                  return (
                    <View key={result.id} style={styles.row}>
                      <View style={styles.rowName}>
                        <Text style={styles.exerciseName}>{result.name}</Text>
                      </View>
                      <SmallButton
                        label={inIt ? `${result.name} is already in this workout` : `Add ${result.name}`}
                        text={inIt ? 'Added' : 'Add'}
                        disabled={inIt}
                        testID={`saved-edit-add-${result.id}`}
                        onPress={() => add(result.id)}
                      />
                    </View>
                  );
                })}
              </View>
            ) : query.trim() ? (
              <Text style={type.small} testID="saved-edit-no-results">
                No exercise matches that.
              </Text>
            ) : null}
          </View>
          {message ? (
            <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={detailStyles.message} testID="saved-edit-message">
              {message}
            </Text>
          ) : null}
          <View style={[styles.actions, wide && styles.actionsWide]}>
            <Button label="Save" variant="primary" testID="saved-edit-save" style={[styles.action, wide && styles.actionWide]} onPress={save} />
            <Button label="Cancel" testID="saved-edit-cancel" style={[styles.action, wide && styles.actionWide]} onPress={backToDetail} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 120 },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  stack: { gap: spacing.xl, width: '100%', maxWidth: 880, alignSelf: 'center' },
  section: { gap: spacing.sm },
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: -1,
  },
  rowWide: { flexWrap: 'nowrap' },
  rowName: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexGrow: 1, flexShrink: 1, flexBasis: 200, minWidth: 0 },
  rowButtons: { flexDirection: 'row', gap: spacing.sm, marginLeft: 'auto' },
  number: { width: 24, textAlign: 'center', fontFamily: fonts.displayBold, fontSize: 21, color: colors.textMuted },
  exerciseName: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  small: {
    minWidth: touchTarget + 12,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  smallDisabled: { borderColor: colors.line },
  smallText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accent },
  smallTextDisabled: { color: colors.textMuted },
  actions: { gap: spacing.sm },
  actionsWide: { flexDirection: 'row' },
  action: { width: '100%' },
  actionWide: { width: 'auto', minWidth: 160 },
  pressed: { opacity: 0.7 },
});
