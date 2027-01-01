/**
 * One exercise card on Your workout (GYM-90, GYM-89, GYM-137, GYM-138). Open, it shows the count of sets with
 * One fewer set and One more set, and a row per set; tapping a row opens its editor. Closed, it shows a one line
 * summary of its sets.
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { areTimes, parseMinutes, stepMinutes } from '@/exercises/timed';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';

import { exerciseById } from '../library';
import { changeCount, changeSet, rowsFor } from './actions';
import { Stepper } from './controls';
import { checkReps, checkSets, checkWeight, countOf, lastRows, lastTimeFor, show, stepReps, stepSets, stepWeight, summary } from './numbers';
import { setView, useView } from './store';

export function ExerciseCard({ id, open, onToggle }: { id: string; open: boolean; onToggle: () => void }) {
  const session = useSession();
  const workout = useTodayWorkout();
  const view = useView();
  const [message, setMessage] = useState('');
  const exercise = exerciseById(id);
  const name = exercise?.name ?? id;
  const rows = rowsFor(id, session.history, workout);
  const timed = areTimes(rows);
  const count = countOf(rows);
  const last = lastRows(lastTimeFor(session.history, id, workout.units));
  const units = workout.units;
  // On narrow phones (320 to 359 wide) long names get a third line before they are cut.
  const narrow = useWindowDimensions().width < 360;

  const say = (text: string) => {
    setMessage(text);
    return text || null;
  };
  const typedCount = (next: number) => {
    const checked = checkSets(next);
    if ('message' in checked) return say(checked.message);
    say('');
    changeCount(id, checked.value, session.history);
    return null;
  };

  return (
    <View style={[styles.card, open && styles.cardOpen]} testID={`yw-card-${id}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}. ${summary(rows)}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID={`yw-card-toggle-${id}`}
        onPress={onToggle}
        style={({ pressed }) => [styles.head, pressed && styles.pressed]}>
        <View style={styles.headText}>
          <Text numberOfLines={narrow ? 3 : 2} style={styles.name}>
            {name}
          </Text>
          {open ? (
            <Text style={type.small}>{exercise?.group ?? ''}</Text>
          ) : (
            <Text numberOfLines={2} style={styles.summary} testID={`yw-summary-${id}`}>
              {summary(rows)}
            </Text>
          )}
        </View>
        <Text style={styles.chevron}>{timed ? (open ? 'Hide time' : 'Show time') : open ? 'Hide sets' : 'Show sets'}</Text>
      </Pressable>
      {open && timed ? (
        <View style={styles.body}>
          {rows.map((row, index) => (
            <Stepper
              key={index}
              title="Minutes"
              value={row.minutes ?? 0}
              less="Less time"
              more="More time"
              testID={`yw-minutes-${id}-${index}`}
              onLess={() => {
                say('');
                changeSet(id, index, { minutes: stepMinutes(row.minutes ?? 0, -1) }, session.history);
              }}
              onMore={() => {
                say('');
                changeSet(id, index, { minutes: stepMinutes(row.minutes ?? 0, 1) }, session.history);
              }}
              onSame={() => say('')}
              onCommit={(next) => {
                const checked = parseMinutes(String(next));
                if (checked && 'error' in checked) return say(checked.error);
                say('');
                if (checked) changeSet(id, index, { minutes: checked.value }, session.history);
                return null;
              }}
            />
          ))}
          {message ? (
            <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message} testID={`yw-message-${id}`}>
              {message}
            </Text>
          ) : null}
        </View>
      ) : open ? (
        <View style={styles.body}>
          <Stepper
            title="Sets"
            value={count}
            less="One fewer set"
            more="One more set"
            testID={`yw-sets-${id}`}
            onLess={() => {
              say('');
              changeCount(id, stepSets(count, -1), session.history);
            }}
            onMore={() => {
              say('');
              changeCount(id, stepSets(count, 1), session.history);
            }}
            onCommit={typedCount}
            onSame={() => say('')}
          />
          {message ? (
            <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message} testID={`yw-message-${id}`}>
              {message}
            </Text>
          ) : null}
          <View style={styles.rows}>
            {rows.map((row, index) => {
              const editing = view.openSet?.id === id && view.openSet.index === index;
              const before = last[index];
              const label = `Set ${index + 1}${row.half ? ', half set' : ''}`;
              const toggle = () => setView({ openSet: editing ? null : { id, index } });
              const close = () => setView({ openSet: null });
              return (
                <View key={index} style={[styles.row, editing && styles.rowOpen]} testID={`yw-row-${id}-${index}`}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${label}: ${show(row.weight)} ${units} x ${show(row.reps)}. Change weight and reps`}
                    accessibilityState={{ expanded: editing }}
                    aria-expanded={editing}
                    testID={`yw-set-${id}-${index}`}
                    onPress={toggle}
                    style={({ pressed }) => [styles.rowHead, pressed && styles.pressed]}>
                    <View style={styles.rowLeft}>
                      <Text style={styles.setName}>Set {index + 1}</Text>
                      {row.half ? (
                        <View style={styles.halfBadge} testID={`yw-half-${id}-${index}`}>
                          <Text style={styles.halfText}>Half set</Text>
                        </View>
                      ) : null}
                    </View>
                    <View style={styles.rowRight}>
                      <Text style={styles.setNumbers} testID={`yw-set-text-${id}-${index}`}>
                        {show(row.weight)} {units} x {show(row.reps)}
                      </Text>
                      <Text style={type.label}>{before ? `Last time: ${show(before.weight)} ${units} x ${show(before.reps)}` : 'Last time: none'}</Text>
                    </View>
                  </Pressable>
                  {editing ? (
                    <View style={styles.editor} testID={`yw-editor-${id}-${index}`}>
                      <View style={styles.steppers}>
                        <Stepper
                          title={`Weight (${units})`}
                          value={row.weight}
                          less="Less weight"
                          more="More weight"
                          wide
                          testID={`yw-weight-${id}-${index}`}
                          onMinus={() => say('Weight can\'t be below 0.')}
                          onLess={() => {
                            say('');
                            changeSet(id, index, { weight: stepWeight(row.weight, -1, units) }, session.history);
                          }}
                          onMore={() => {
                            say('');
                            changeSet(id, index, { weight: stepWeight(row.weight, 1, units) }, session.history);
                          }}
                          onSame={() => say('')}
                          onCommit={(next) => {
                            const checked = checkWeight(next, units);
                            if ('message' in checked) return say(checked.message);
                            say('');
                            changeSet(id, index, { weight: checked.value }, session.history);
                            return null;
                          }}
                        />
                        <Stepper
                          title="Reps"
                          value={row.reps}
                          less="Less reps"
                          more="More reps"
                          testID={`yw-reps-${id}-${index}`}
                          onLess={() => {
                            say('');
                            changeSet(id, index, { reps: stepReps(row.reps, -1) }, session.history);
                          }}
                          onMore={() => {
                            say('');
                            changeSet(id, index, { reps: stepReps(row.reps, 1) }, session.history);
                          }}
                          onSame={() => say('')}
                          onCommit={(next) => {
                            const checked = checkReps(next);
                            if ('message' in checked) return say(checked.message);
                            say('');
                            changeSet(id, index, { reps: checked.value }, session.history);
                            return null;
                          }}
                        />
                      </View>
                      <View style={styles.editorButtons}>
                        <Button label="Close set" variant="secondary" testID={`yw-close-set-${id}-${index}`} style={styles.editorButton} onPress={close} />
                        <Button label="Done with set" variant="primary" testID={`yw-done-set-${id}-${index}`} style={styles.editorButton} onPress={close} />
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: 'hidden' },
  cardOpen: { borderColor: colors.accent },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, padding: spacing.md },
  headText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodySemiBold, fontSize: 17, color: colors.text },
  summary: { fontFamily: fonts.body, fontSize: textSize.body, color: colors.textMuted },
  chevron: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.accent },
  body: { gap: spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rows: { gap: spacing.sm },
  row: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  rowOpen: { borderColor: colors.accent },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 12, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', flexShrink: 1 },
  rowRight: { flex: 1, minWidth: 0, alignItems: 'flex-end', gap: 2 },
  setName: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  setNumbers: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text, textAlign: 'right' },
  halfBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, backgroundColor: colors.accent },
  halfText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  editor: { gap: spacing.md, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.line },
  steppers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  editorButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  editorButton: { flexGrow: 1, flexBasis: 170, minHeight: touchTarget + 4 },
  pressed: { opacity: 0.7 },
});
