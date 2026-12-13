/**
 * Sets and reps for the exercise on screen (GYM-55, GYM-88, GYM-91, GYM-138, GYM-90).
 * Every set starts unchecked; the first unchecked set is "Up next". Tap a set to open its editor,
 * one at a time. A checked set cannot be unchecked, only corrected. One fewer set keeps the removed
 * set so One more set brings it back exactly as it was.
 * Faster logging (GYM-916): each set not yet done has a tick that logs it in one tap at the numbers shown, and
 * plus and minus for weight and reps right on the row. Each set's "Last time" line is that same set's last time.
 */

import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { NumberDoneBar, numberDoneIds } from '@/components/number-done-bar';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import type { PlannedSet } from '@/state/today-workout';

import { setWeightQuestion } from '../numbers/trusted';

import {
  addOne,
  countText,
  formatNumber,
  maxSets,
  parseCount,
  parseReps,
  parseWeight,
  removeOne,
  resizeRows,
  setCount,
  stepReps,
  stepWeight,
  upNextIndex,
} from './sets';
import { lastLine, tickLabel, type LastTime } from './last-sets';
import { clearRemoved, popRemoved, pushRemoved, saveRows } from './store';
import { suggestedLabel, suggestedRepsText, suggestedWeightText, type Suggestion } from './suggested';
import { LinkButton, Note, Section, StepButton, styles as ui } from './ui';

function rowName(rows: PlannedSet[], index: number) {
  return rows[index]?.half ? `Set ${index + 1}, half set` : `Set ${index + 1}`;
}

export function SetsCard({
  id,
  name,
  rows,
  units,
  last,
  nextName,
  onBeforeLog,
  onNext,
  onFinish,
  onGear,
  onAskCoach,
  inProgress,
  onChecked,
  openRequest,
  suggested,
}: {
  id: string;
  name: string;
  rows: PlannedSet[];
  units: 'lb' | 'kg';
  last?: LastTime;
  /** The next exercise's name, or undefined on the last exercise. */
  nextName?: string;
  /** Called before a set is checked: starts the workout when none is in progress. */
  onBeforeLog: () => void;
  onNext: () => void;
  onFinish: () => void;
  onGear: () => void;
  onAskCoach: () => void;
  /** A workout is going. Finish shows only then (validation, GYM-88). */
  inProgress: boolean;
  /** After a set is checked off, with its number from 1 (the record message, GYM-203). */
  onChecked?: (setNumber: number) => void;
  /** Opens a set's editor from outside, for example the pinned logger's set line (GYM-250). */
  openRequest?: { index: number; stamp: number };
  /** The suggested weight and reps for each set (GYM-282). */
  suggested?: Suggestion[];
}) {
  const [open, setOpen] = useState(-1);
  // Only a new request opens a set; later changes to the rows do not.
  const [seenRequest, setSeenRequest] = useState(openRequest?.stamp ?? 0);
  if (openRequest && openRequest.stamp !== seenRequest) {
    setSeenRequest(openRequest.stamp);
    if (openRequest.index < rows.length) setOpen(openRequest.index);
  }
  const [message, setMessage] = useState('');
  const [countDraft, setCountDraft] = useState<string | null>(null);
  const upNext = upNextIndex(rows);
  const done = rows.filter((row) => row.done);
  const moved = done.reduce((sum, row) => sum + row.weight * row.reps, 0);

  const save = (next: PlannedSet[]) => saveRows(id, next);

  const fewer = () => {
    const result = removeOne(rows);
    if (!result) {
      setMessage(setCount(rows) > 1 ? 'A typed half set stays. Type the count to change it.' : 'The fewest is 1 set.');
      return;
    }
    pushRemoved(id, result.removed);
    if (open >= result.rows.length || open === result.index) setOpen(-1);
    save(result.rows);
    setMessage(`Set ${result.index + 1} removed. Press plus to bring it back exactly as it was.`);
  };

  const more = () => {
    if (setCount(rows) + 1 > maxSets) {
      setMessage(`The most is ${maxSets} sets.`);
      return;
    }
    const comeBack = popRemoved(id);
    const result = addOne(rows, comeBack);
    if (!result) return;
    save(result.rows);
    setMessage(comeBack ? `Set ${result.index + 1} is back exactly as it was.` : `Set ${result.index + 1} added.`);
  };

  const commitCount = () => {
    if (countDraft === null) return;
    const parsed = parseCount(countDraft);
    setCountDraft(null);
    if (!parsed) return;
    if ('error' in parsed) {
      setMessage(parsed.error);
      return;
    }
    // Ryan, 2026-12-07: a smaller typed count forgets the removed sets, and a bigger one adds fresh sets copied from the last one.
    const { rows: next } = resizeRows(rows, parsed.value, () => undefined);
    clearRemoved(id);
    if (open >= next.length) setOpen(-1);
    save(next);
    setMessage('');
  };

  const change = (index: number, patch: Partial<PlannedSet>) => save(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const checkOff = (index: number) => {
    onBeforeLog();
    // The time it was checked lets workout length leave out long breaks (GYM-917).
    const next = rows.map((row, i) => (i === index ? { ...row, done: true, doneAt: Date.now() } : row));
    save(next);
    setOpen(-1);
    onChecked?.(index + 1);
    const after = upNextIndex(next);
    // The Done button goes away, so keyboard focus moves on: the next set, else Next or Finish (validation, GYM-88).
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      setTimeout(() => {
        const root = document.querySelector('[data-testid="screen-5"]');
        const pick = (tid: string) => root?.querySelector<HTMLElement>(`[data-testid="${tid}"]`) ?? null;
        (after !== -1 ? pick(`set-${after + 1}`) : (pick('sets-next') ?? pick('sets-finish') ?? pick(`set-${index + 1}`)))?.focus();
      }, 50);
    }
    setMessage(after === -1 ? `${rowName(rows, index)} done. Every set is done.` : `${rowName(rows, index)} done. Set ${after + 1} is up next.`);
  };

  return (
    <Section
      title="Sets and reps"
      testID="sets-card"
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Standard sets and reps"
          testID="sets-gear"
          onPress={onGear}
          style={({ pressed }) => [styles.gear, pressed && ui.pressed]}>
          <Icon name="gear" size={22} color={colors.accent} />
        </Pressable>
      }>
      <Text style={styles.forName} numberOfLines={2} testID="sets-for">
        {name}
      </Text>
      <Text style={type.small} testID="sets-summary">
        {done.length === 0 ? 'No sets done yet.' : `${done.length} of ${rows.length} sets done, ${formatNumber(moved)} ${units} moved.`}
      </Text>

      <View style={styles.countRow}>
        <StepButton sign="-" label="One fewer set" testID="sets-fewer" onPress={fewer} />
        <TextInput
          accessibilityLabel="Count of sets"
          testID="sets-count"
          value={countDraft ?? countText(rows)}
          onChangeText={setCountDraft}
          onFocus={() => setCountDraft(countText(rows))}
          onBlur={commitCount}
          onSubmitEditing={commitCount}
          inputMode="decimal"
          keyboardType="decimal-pad"
          returnKeyType="done"
          inputAccessoryViewID={numberDoneIds.sets}
          selectTextOnFocus
          style={styles.countBox}
        />
        <StepButton sign="+" label="One more set" testID="sets-more" onPress={more} />
        <Text style={[type.bodyBold, styles.countWord]}>sets</Text>
      </View>
      <NumberDoneBar id={numberDoneIds.sets} />
      <Note text={message} testID="sets-message" onPress={() => setMessage('')} />

      <View style={styles.rows}>
        {rows.map((row, index) => (
          <SetRow
            key={index}
            index={index}
            row={row}
            rows={rows}
            units={units}
            last={last}
            suggestion={suggested?.[index]}
            upNext={index === upNext}
            open={open === index}
            onToggle={() => setOpen(open === index ? -1 : index)}
            onChange={(patch) => change(index, patch)}
            onDone={() => checkOff(index)}
            onMessage={setMessage}
          />
        ))}
      </View>

      {nextName ? (
        <Button label={`Next: ${nextName}`} variant="primary" testID="sets-next" onPress={onNext} lines={3} />
      ) : inProgress ? (
        <Button label="Finish: see your stats" variant="primary" testID="sets-finish" onPress={onFinish} lines={2} />
      ) : null}
      <LinkButton label="Ask the coach about this exercise" testID="ask-coach" onPress={onAskCoach} />
    </Section>
  );
}

function SetRow({
  index,
  row,
  rows,
  units,
  last,
  suggestion,
  upNext,
  open,
  onToggle,
  onChange,
  onDone,
  onMessage,
}: {
  index: number;
  row: PlannedSet;
  rows: PlannedSet[];
  units: 'lb' | 'kg';
  last?: LastTime;
  suggestion?: Suggestion;
  upNext: boolean;
  open: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<PlannedSet>) => void;
  onDone: () => void;
  onMessage: (text: string) => void;
}) {
  const label = rowName(rows, index);
  // A typed weight more than 15 percent off last time waits here for Keep it or Change it (GYM-917).
  const [oddWeight, setOddWeight] = useState<{ weight: number; question: string } | null>(null);
  const typedWeight = (weight: number) => {
    const question = last && weight !== row.weight ? setWeightQuestion(last.weight, weight, units) : null;
    if (question) return setOddWeight({ weight, question });
    setOddWeight(null);
    onChange({ weight });
  };
  const numbers = `${row.weight > 0 ? `${formatNumber(row.weight)} ${units}` : 'Bodyweight'} × ${formatNumber(row.reps)}`;
  const lastText = lastLine(last, index, units);
  return (
    <View style={[styles.row, row.done && styles.rowDone, upNext && styles.rowNext, open && styles.rowOpen]} testID={`set-row-${index + 1}`}>
      <View style={styles.rowHead}>
        {row.done ? (
          // The same 44 px box as the tick, so done and not done line up.
          <View style={styles.tick} testID={`set-checked-${index + 1}`}>
            <View style={[styles.check, styles.checkOn]}>
              <Text style={styles.checkMark}>{'✓'}</Text>
            </View>
          </View>
        ) : (
          // One tap logs the set at the numbers shown (GYM-916).
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tickLabel(label, row.weight, row.reps, units)}
            testID={`set-tick-${index + 1}`}
            hitSlop={5}
            onPress={onDone}
            style={({ pressed }) => [styles.tick, pressed && ui.pressed]}>
            <View style={styles.check}>
              <Text style={styles.checkNumber}>{index + 1}</Text>
            </View>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            open
              ? `Close ${label}`
              : `${label}: ${numbers}${row.done ? ', done' : upNext ? ', up next' : ''}.${suggestion ? ` ${suggestedLabel(suggestion, units)}.` : ''} Change weight and reps`
          }
          accessibilityState={{ expanded: open }}
          aria-expanded={open}
          testID={`set-${index + 1}`}
          onPress={onToggle}
          style={({ pressed }) => [styles.rowOpenArea, pressed && ui.pressed]}>
          <View style={styles.rowText}>
            <View style={styles.rowTitleLine}>
              {/* Sets in orange, weight and reps in white, so they read apart (GYM-283). */}
              <Text style={styles.setLabel} testID={`set-label-${index + 1}`}>
                {label}
              </Text>
              {upNext ? (
                <View style={styles.badge} testID={`set-up-next-${index + 1}`}>
                  <Text style={styles.badgeText}>Up next</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.setNumbers} testID={`set-numbers-${index + 1}`}>
              {numbers}
            </Text>
            {suggestion ? (
              // The suggested weight beside the suggested reps (GYM-282). No last time: the weight is a dash.
              <View style={styles.suggested} testID={`set-suggested-${index + 1}`}>
                <Text style={styles.suggestedLabel}>Suggested</Text>
                <Text style={styles.suggestedValue} testID={`set-suggested-weight-${index + 1}`}>
                  {suggestedWeightText(suggestion, units)}
                </Text>
                <Text style={styles.suggestedValue} testID={`set-suggested-reps-${index + 1}`}>
                  {suggestedRepsText(suggestion)}
                </Text>
              </View>
            ) : null}
            <Text style={type.small} testID={`set-last-${index + 1}`}>
              {lastText}
            </Text>
          </View>
        </Pressable>
      </View>
      {!row.done && !open ? (
        // Plus and minus right on the row, so a change needs no editor (GYM-916).
        <View style={styles.quick} testID={`set-quick-${index + 1}`}>
          <View style={styles.quickPair}>
            <StepButton sign="-" label={`Less weight, set ${index + 1}`} testID={`set-quick-weight-less-${index + 1}`} onPress={() => onChange({ weight: stepWeight(row.weight, units, -1) })} />
            <Text style={styles.quickWord}>{units}</Text>
            <StepButton sign="+" label={`More weight, set ${index + 1}`} testID={`set-quick-weight-more-${index + 1}`} onPress={() => onChange({ weight: stepWeight(row.weight, units, 1) })} />
          </View>
          <View style={styles.quickPair}>
            <StepButton sign="-" label={`Less reps, set ${index + 1}`} testID={`set-quick-reps-less-${index + 1}`} onPress={() => onChange({ reps: stepReps(row.reps, -1) })} />
            <Text style={styles.quickWord}>reps</Text>
            <StepButton sign="+" label={`More reps, set ${index + 1}`} testID={`set-quick-reps-more-${index + 1}`} onPress={() => onChange({ reps: stepReps(row.reps, 1) })} />
          </View>
        </View>
      ) : null}
      {open ? (
        <View style={styles.editor} testID={`set-editor-${index + 1}`}>
          {/* Weight and reps side by side, on a phone too (GYM-283). */}
          <View style={styles.numberPair} testID={`set-number-pair-${index + 1}`}>
            <NumberLine
              what="weight"
              label={`Weight, ${units}`}
              value={row.weight}
              index={index}
              onStep={(direction) => {
                setOddWeight(null);
                onChange({ weight: stepWeight(row.weight, units, direction) });
              }}
              parse={(typed) => parseWeight(typed, units)}
              onValue={typedWeight}
              onMessage={onMessage}
              lessLabel="Less weight"
              moreLabel="More weight"
            />
            <NumberLine
              what="reps"
              label="Reps"
              value={row.reps}
              index={index}
              onStep={(direction) => onChange({ reps: stepReps(row.reps, direction) })}
              parse={parseReps}
              onValue={(reps) => onChange({ reps })}
              onMessage={onMessage}
              lessLabel="Less reps"
              moreLabel="More reps"
            />
          </View>
          {oddWeight ? (
            <View style={styles.ask} testID={`set-odd-jump-${index + 1}`}>
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.askText} testID={`set-odd-jump-question-${index + 1}`}>
                {oddWeight.question}
              </Text>
              <View style={styles.askButtons}>
                <Button
                  label="Keep it"
                  variant="secondary"
                  testID={`set-odd-jump-keep-${index + 1}`}
                  onPress={() => {
                    onChange({ weight: oddWeight.weight });
                    setOddWeight(null);
                  }}
                  style={styles.askButton}
                />
                <Button label="Change it" variant="primary" testID={`set-odd-jump-change-${index + 1}`} onPress={() => setOddWeight(null)} style={styles.askButton} />
              </View>
            </View>
          ) : null}
          <View style={styles.editorButtons}>
            {/* While the odd-weight question waits, the set cannot be checked off with the old number by mistake. */}
            {!row.done && !oddWeight ? <Button label={`${label} done`} variant="primary" testID={`set-done-${index + 1}`} onPress={onDone} style={styles.grow} /> : null}
            <Button label={`Close set ${index + 1}`} variant="secondary" testID={`set-close-${index + 1}`} onPress={onToggle} style={styles.grow} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function NumberLine({
  what,
  label,
  value,
  index,
  onStep,
  parse,
  onValue,
  onMessage,
  lessLabel,
  moreLabel,
}: {
  what: 'weight' | 'reps';
  label: string;
  value: number;
  index: number;
  onStep: (direction: 1 | -1) => void;
  parse: (typed: string) => { value: number } | { error: string } | null;
  onValue: (value: number) => void;
  onMessage: (text: string) => void;
  lessLabel: string;
  moreLabel: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const parsed = parse(draft);
    setDraft(null);
    if (!parsed) return;
    if ('error' in parsed) {
      onMessage(parsed.error);
      return;
    }
    onValue(parsed.value);
  };
  return (
    <View style={styles.numberLine} testID={`set-${what}-line-${index + 1}`}>
      <Text style={[type.label, styles.numberLabel]}>{label}</Text>
      <TextInput
        accessibilityLabel={`${label}, set ${index + 1}`}
        testID={`set-${what}-${index + 1}`}
        value={draft ?? String(value)}
        onChangeText={setDraft}
        onFocus={() => setDraft(String(value))}
        onBlur={commit}
        onSubmitEditing={commit}
        inputMode="decimal"
        keyboardType="decimal-pad"
        returnKeyType="done"
        inputAccessoryViewID={numberDoneIds.sets}
        selectTextOnFocus
        style={styles.numberBox}
      />
      <View style={styles.numberControls}>
        <StepButton sign="-" label={lessLabel} testID={`set-${what}-less-${index + 1}`} onPress={() => onStep(-1)} />
        <StepButton sign="+" label={moreLabel} testID={`set-${what}-more-${index + 1}`} onPress={() => onStep(1)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: colors.surfaceRaised },
  forName: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.accent },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  countBox: {
    width: 72,
    minHeight: touchTarget + 4,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: 20,
    color: colors.accent,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.background,
  },
  countWord: { marginLeft: spacing.xs, color: colors.accent },
  rows: { gap: spacing.sm },
  row: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  rowDone: { borderColor: '#3A3A3A' },
  rowNext: { borderColor: colors.accent },
  rowOpen: { backgroundColor: '#202020' },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.sm, minHeight: touchTarget + 12 },
  rowOpenArea: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', padding: spacing.md, paddingLeft: spacing.xs, minHeight: touchTarget + 12 },
  tick: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  quick: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  quickPair: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  quickWord: { minWidth: 36, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 14, color: colors.textMuted },
  check: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkMark: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.onAccent },
  checkNumber: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  setLabel: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
  setNumbers: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  badge: { borderRadius: radius.sm, backgroundColor: colors.accent, paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: type.tag,
  suggested: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: spacing.md, rowGap: 2 },
  suggestedLabel: { ...type.small, color: colors.textMuted },
  suggestedValue: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  editor: { gap: spacing.md, padding: spacing.md, paddingTop: 0 },
  numberPair: { flexDirection: 'row', gap: spacing.md },
  numberLine: { flex: 1, minWidth: 0, gap: spacing.xs },
  numberLabel: { color: colors.text },
  numberControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  numberBox: {
    alignSelf: 'stretch',
    minWidth: 0,
    minHeight: touchTarget + 4,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: 20,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  editorButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  ask: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.background },
  askText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  askButtons: { flexDirection: 'row', gap: spacing.sm },
  askButton: { flex: 1 },
  grow: { flexGrow: 1, flexBasis: 140 },
});
