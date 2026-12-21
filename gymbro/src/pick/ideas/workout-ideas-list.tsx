/**
 * Workout ideas on Pick exercises (GYM-909, #909, #931): ready-made workouts (36, then batches of more) with their sets and reps, under Saved
 * workouts. Filters for muscle group, equipment and minutes. One tap on a workout loads it as today's picks with its
 * sets and reps (Your workout step, editable before Start); See exercises shows what is in it first.
 */

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { exerciseById } from '@/pick/library';
import { setSavedAsking } from '@/pick/saved/saved-store';
import { useSession } from '@/state/session';
import { Chip } from '@/workout/ui';

import { loadIdea } from './load-idea';
import {
  equipmentFilters,
  exerciseCount,
  filterIdeas,
  hasFilters,
  ideaLine,
  minuteFilters,
  minuteLabel,
  noFilters,
  sevenGroups,
  type IdeaFilters,
} from './workout-ideas';
import { workoutIdeas, type WorkoutIdea } from './workout-ideas-data';

/** How many workouts show before Show all, so the muscle groups stay close. */
const firstRows = 4;

export function WorkoutIdeas() {
  const session = useSession();
  const [filters, setFilters] = useState<IdeaFilters>(noFilters);
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const matching = filterIdeas(workoutIdeas, filters);
  const shown = showAll || hasFilters(filters) ? matching : matching.slice(0, firstRows);

  // While the replace question is open the Next bar is hidden, and on the web the question scrolls into view.
  const askRef = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    setSavedAsking(asking !== null);
    if (asking && Platform.OS === 'web') {
      const element = askRef.current as unknown as HTMLElement | null;
      element?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    }
  }, [asking]);
  useEffect(() => () => setSavedAsking(false), []);

  const change = (next: Partial<IdeaFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setAsking(null);
  };

  const load = (idea: WorkoutIdea, replace = false) => {
    const result = loadIdea(idea, session, replace);
    if (result === 'blocked') {
      setAsking(null);
      setMessage('Finish or stop your workout first.');
    } else if (result === 'ask') {
      setMessage('');
      setAsking(idea.id);
    } else {
      setAsking(null);
      setMessage('');
    }
  };

  return (
    <View style={styles.section} testID="workout-ideas">
      <Text accessibilityRole="header" style={type.title}>
        Workout ideas
      </Text>
      <Text style={type.small}>{workoutIdeas.length} ready-made workouts with sets and reps. Tap one to load it, then change anything before you start.</Text>

      <View style={styles.chips} accessibilityLabel="Muscle group">
        <Chip label="All groups" selected={filters.group === ''} testID="idea-filter-group-all" onPress={() => change({ group: '' })} />
        {sevenGroups.map((group) => (
          <Chip
            key={group}
            label={group}
            selected={filters.group === group}
            testID={`idea-filter-group-${group.toLowerCase()}`}
            onPress={() => change({ group: filters.group === group ? '' : group })}
          />
        ))}
      </View>
      <View style={styles.chips} accessibilityLabel="Equipment">
        {equipmentFilters.map((equipment, index) => (
          <Chip
            key={equipment}
            label={equipment}
            selected={filters.equipment === equipment}
            testID={`idea-filter-equipment-${index}`}
            onPress={() => change({ equipment: filters.equipment === equipment ? 'Any equipment' : equipment })}
          />
        ))}
      </View>
      <View style={styles.chips} accessibilityLabel="Minutes">
        {minuteFilters.map((minutes) => (
          <Chip
            key={minutes}
            label={minuteLabel(minutes)}
            selected={filters.minutes === minutes}
            testID={`idea-filter-min-${minutes}`}
            onPress={() => change({ minutes: filters.minutes === minutes ? 0 : minutes })}
          />
        ))}
      </View>

      {message ? (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message} testID="ideas-message">
          {message}
        </Text>
      ) : null}

      {matching.length === 0 ? (
        <View style={styles.none} testID="ideas-none">
          <Text style={type.small}>No workouts match these filters.</Text>
          <Button label="Clear filters" variant="secondary" testID="ideas-clear" onPress={() => change(noFilters)} />
        </View>
      ) : (
        <View style={styles.list}>
          {hasFilters(filters) ? (
            <Text style={type.small} testID="ideas-count">
              {matching.length} {matching.length === 1 ? 'workout matches' : 'workouts match'}
            </Text>
          ) : null}
          {shown.map((idea) => {
            const line = ideaLine(idea);
            const count = exerciseCount(idea);
            const expanded = open === idea.id;
            return (
              <View key={idea.id} style={styles.item}>
                <View style={styles.row} testID={`idea-row-${idea.id}`}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Load ${idea.name}. ${count}. ${line}`}
                    testID={`idea-load-${idea.id}`}
                    onPress={() => load(idea)}
                    style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
                    <Text numberOfLines={2} style={styles.name}>
                      {idea.name}
                    </Text>
                    <Text numberOfLines={2} style={type.small}>
                      {line}
                    </Text>
                    <Text style={styles.count}>{count} · Tap to load</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${expanded ? 'Hide' : 'See'} the exercises in ${idea.name}`}
                    accessibilityState={{ expanded }}
                    testID={`idea-see-${idea.id}`}
                    onPress={() => setOpen(expanded ? null : idea.id)}
                    style={({ pressed }) => [styles.see, pressed && styles.pressed]}>
                    <Text style={styles.seeText}>{expanded ? 'Hide' : 'See exercises'}</Text>
                  </Pressable>
                </View>
                {expanded ? (
                  <View style={styles.exercises} testID={`idea-exercises-${idea.id}`}>
                    {idea.exercises.map((exercise, index) => (
                      <View key={exercise.id} style={styles.exercise}>
                        <Text style={styles.exerciseName} numberOfLines={2}>
                          {index + 1}. {exerciseById(exercise.id)?.name ?? exercise.id}
                        </Text>
                        <Text style={styles.scheme}>
                          {exercise.scheme}
                          {exercise.note ? ` (${exercise.note})` : ''}
                        </Text>
                      </View>
                    ))}
                    <Button label={`Load ${idea.name}`} variant="primary" testID={`idea-load-full-${idea.id}`} onPress={() => load(idea)} />
                  </View>
                ) : null}
                {asking === idea.id ? (
                  <View ref={askRef} accessibilityRole="alert" style={styles.ask} testID="idea-ask-replace">
                    <Text style={type.heading}>Replace your current workout?</Text>
                    <Text style={type.small}>
                      {idea.name} takes the place of the {session.pickedExercises.length} {session.pickedExercises.length === 1 ? 'exercise' : 'exercises'} you picked.
                    </Text>
                    <View style={styles.askButtons}>
                      <Button label="Replace" variant="primary" testID="idea-replace-confirm" style={styles.askButton} onPress={() => load(idea, true)} />
                      <Button label="Cancel" variant="secondary" testID="idea-replace-cancel" style={styles.askButton} onPress={() => setAsking(null)} />
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
          {!hasFilters(filters) && matching.length > firstRows ? (
            <Button
              label={showAll ? 'Show fewer' : `Show all ${matching.length}`}
              variant="quiet"
              testID="ideas-show-all"
              onPress={() => setShowAll(!showAll)}
            />
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  list: { gap: spacing.sm },
  item: { gap: spacing.sm },
  none: { gap: spacing.sm, alignItems: 'flex-start' },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  main: { flex: 1, minWidth: 0, minHeight: 72, justifyContent: 'center', gap: 2, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  count: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.accent },
  see: {
    width: touchTarget + 52,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  seeText: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.textMuted, textAlign: 'center' },
  exercises: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  exercise: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  exerciseName: { flex: 1, minWidth: 0, fontFamily: fonts.body, fontSize: textSize.body, color: colors.text },
  scheme: { flexShrink: 0, maxWidth: '45%', fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text, textAlign: 'right' },
  message: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.accent },
  ask: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  askButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  askButton: { flexGrow: 1, flexBasis: 120 },
  pressed: { opacity: 0.7 },
});
