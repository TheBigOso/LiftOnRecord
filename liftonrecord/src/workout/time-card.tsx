/**
 * The card of an exercise logged by time (Ryan, 2026-12-31, GYM-471): one Minutes box and a Done button, with no sets,
 * weight or reps. It takes the place of Sets and reps (./sets-card.tsx). More than one time shows only when two
 * exercises were joined or a file brought them in.
 */

import { Fragment, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, spacing, type } from '@/constants/theme';
import { minutesIn, parseMinutes, stepMinutes, timeText } from '@/exercises/timed';
import { getTodayWorkout, setsFor, type LastTime, type PlannedSet } from '@/state/today-workout';

import { NumberLine } from './number-line';
import { saveRows } from './store';
import { Note, Section } from './ui';

export function TimeCard({
  id,
  name,
  rows,
  last,
  onReveal,
  nextName,
  onBeforeLog,
  onNext,
  onAddWorkout,
  inProgress,
  timer,
}: {
  id: string;
  name: string;
  rows: PlannedSet[];
  last?: LastTime;
  /** Brings the box, with Done, above the phone's keyboard (GYM-375). */
  onReveal: (row: React.ComponentRef<typeof View>) => void;
  nextName?: string;
  /** Called before the time is done: starts the workout when none is in progress. */
  onBeforeLog: () => void;
  onNext: () => void;
  onAddWorkout: () => void;
  inProgress: boolean;
  /** The time of this exercise, in the upper right (GYM-487). */
  timer?: React.ReactNode;
}) {
  const [message, setMessage] = useState('');
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const before = minutesIn(last?.rows ?? []);

  const reveal = () => {
    if (Platform.OS !== 'android') return;
    setTimeout(() => {
      if (box.current) onReveal(box.current);
    }, 150);
  };
  const latestReveal = useRef(reveal);
  useEffect(() => {
    latestReveal.current = reveal;
  });
  // Closing Android's keyboard with its own button leaves the box "being typed in".
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const shown = Keyboard.addListener('keyboardDidShow', () => latestReveal.current());
    const hidden = Keyboard.addListener('keyboardDidHide', () => Keyboard.dismiss());
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  // The rows as saved: two keys typed fast can arrive before the page is drawn again (GYM-390).
  const change = (index: number, patch: Partial<PlannedSet>) =>
    saveRows(id, setsFor(id, last, getTodayWorkout()).map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const finish = (index: number) => {
    onBeforeLog();
    change(index, { done: true });
    Keyboard.dismiss();
    setMessage('');
  };

  return (
    <Section testID="time-card" style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headText}>
          <Text accessibilityRole="header" style={type.heading}>
            Time
          </Text>
          <Text style={styles.forName} numberOfLines={2} testID="time-for">
            {name}
          </Text>
        </View>
        {timer}
      </View>
      <Text style={type.small} testID="time-last">
        {before > 0 ? `Last time: ${timeText(before)}` : 'Not timed before'}
      </Text>
      <View ref={box} collapsable={false} style={styles.times}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            <View style={styles.line}>
              <NumberLine
                what="minutes"
                onEnter={reveal}
                label="Minutes"
                value={row.minutes ?? 0}
                index={index}
                onStep={(direction) => change(index, { minutes: stepMinutes(row.minutes ?? 0, direction) })}
                parse={parseMinutes}
                onValue={(minutes) => change(index, { minutes })}
                onMessage={setMessage}
                lessLabel="Less time"
                moreLabel="More time"
              />
            </View>
            {row.done ? (
              <Text accessibilityLiveRegion="polite" style={styles.done} testID={`time-saved-${index + 1}`}>
                ✓ {timeText(row.minutes ?? 0)} done
              </Text>
            ) : (
              <Button label="Done" variant="primary" testID={`time-done-${index + 1}`} onPress={() => finish(index)} />
            )}
          </Fragment>
        ))}
      </View>
      <Note text={message} testID="time-message" onPress={() => setMessage('')} />
      {rows.some((row) => !row.done) ? null : nextName ? (
        <Button label={`Next: ${nextName}`} variant="primary" testID="sets-next" onPress={onNext} lines={3} />
      ) : inProgress ? (
        <Button label="Add workout" variant="primary" testID="sets-add" onPress={onAddWorkout} />
      ) : null}
    </Section>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.md, gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headText: { flex: 1, minWidth: 0 },
  forName: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  times: { gap: spacing.sm },
  // A row, because the box's line asks for a width to start from, which in a column would be its height.
  line: { flexDirection: 'row' },
  // Green once it is done, like a set (GYM-354).
  done: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.done, textAlign: 'center', paddingVertical: spacing.sm },
});
