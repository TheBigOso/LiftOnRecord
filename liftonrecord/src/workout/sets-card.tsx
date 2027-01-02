/**
 * Sets and reps for the exercise on screen (GYM-55, GYM-88, GYM-91, GYM-138, GYM-90).
 * Every set starts unchecked; the first unchecked set is "Up next" and is already open (Ryan, 2026-12-23, GYM-343).
 * Tap a set to open its editor, one at a time; a closed set is one line. Pressing the green check
 * of a done set makes it not done again, with its numbers kept (GYM-468). One fewer set keeps the removed set so One more set brings it back exactly as it was. Remove set, in the open set, takes away that one, with Undo in its place (GYM-441).
 * A typed weight far off last time is asked about before the set is done (GYM-917).
 * The circle of a set not done logs it in one tap at the numbers shown, and a closed one has plus and minus for weight
 * and reps on its row (GYM-916).
 * The keyboard's check mark key goes from the weight to the reps, then checks the set and opens the one below (GYM-469).
 */

import { Fragment, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { areaHidden } from '@/slim/slim-loop';
import { getTodayWorkout, type LastTime, type PlannedSet } from '@/state/today-workout';

import { setWeightQuestion } from '../numbers/trusted';

import {
  addOne,
  carryOn,
  countText,
  formatNumber,
  maxSets,
  parseCount,
  parseReps,
  parseWeight,
  putBack,
  removeAt,
  removeOne,
  resizeRows,
  setCount,
  stepReps,
  stepWeight,
  upNextIndex,
} from './sets';
import { closeRecordMessage } from './records';
import { clearRemoved, keepTaken, popRemoved, pushRemoved, saveRows, useWorkoutScreenState } from './store';
import { lastTimeText, suggestedLabel, suggestedRepsText, suggestedWeightText, type Suggestion } from './suggested';
import { NumberLine } from './number-line';
import { selectAgain, selectOnFocus, tapAgain } from './select-number';
import { tapInside, useTapAway } from './tap-away';
import { keepsCursor, typingNow } from './typing';
import { SetTime, SetTimer } from './running-time';
import { lastDoneAt } from './times';
import { LinkButton, Note, Section, StepButton, styles as ui } from './ui';

/** What happens after a set is done: the set to open (-1 for none), and whether it was the circle, so no keyboard. */
type AfterDone = { opens?: number; oneTap?: boolean };

function rowName(rows: PlannedSet[], index: number) {
  return rows[index]?.half ? `Set ${index + 1}, half set` : `Set ${index + 1}`;
}

export function SetsCard({
  id,
  name,
  rows,
  units,
  last,
  carry,
  onReveal,
  onRevealQuestion,
  nextName,
  onBeforeLog,
  onNext,
  onAddWorkout,
  onGear,
  onAskCoach,
  inProgress,
  timer,
  onChecked,
  openRequest,
  suggested,
}: {
  id: string;
  name: string;
  rows: PlannedSet[];
  units: 'lb' | 'kg';
  last?: LastTime;
  /** With no last time in use, a set just done fills in the ones after it (GYM-376): weight and reps, or only the weight. */
  carry?: 'both' | 'weight';
  /** Brings the open set, with its buttons, above the phone's keyboard (GYM-375). */
  onReveal: (row: React.ComponentRef<typeof View>) => void;
  /** Brings a question about a set into sight (GYM-917). */
  onRevealQuestion: (row: React.ComponentRef<typeof View>) => void;
  /** The next exercise's name, or undefined on the last exercise. */
  nextName?: string;
  /** Called before a set is checked: starts the workout when none is in progress. */
  onBeforeLog: () => void;
  onNext: () => void;
  /** Add workout: back to the exercise list, to pick another one for this workout (Ryan, 2026-12-26, GYM-373). */
  onAddWorkout: () => void;
  onGear: () => void;
  onAskCoach: () => void;
  /** A workout is going. Add workout shows only then (validation, GYM-88). */
  inProgress: boolean;
  /** The time of this exercise, in the upper right (GYM-487). */
  timer?: React.ReactNode;
  /** After a set is checked off, with its number from 1 (the record message, GYM-203). */
  onChecked?: (setNumber: number) => void;
  /** Opens a set's editor from outside, for example the pinned logger's set line (GYM-250). */
  openRequest?: { index: number; stamp: number };
  /** The suggested weight and reps for each set (GYM-282). */
  suggested?: Suggestion[];
}) {
  // The set that is up next is open when the page opens, and the next one opens as each is done (GYM-343).
  const [open, setOpen] = useState(() => upNextIndex(rows));
  // Only a new request opens a set; later changes to the rows do not.
  const [seenRequest, setSeenRequest] = useState(openRequest?.stamp ?? 0);
  if (openRequest && openRequest.stamp !== seenRequest) {
    setSeenRequest(openRequest.stamp);
    if (openRequest.index < rows.length) setOpen(openRequest.index);
  }
  // A set the person taps opens with the cursor in its weight and the keyboard up (Ryan, 2026-12-26, GYM-378). The set
  // that is open when the page opens does not.
  const [typeIn, setTypeIn] = useState(false);
  const pickSet = (index: number) => {
    setOpen(open === index ? -1 : index);
    setTypeIn(open !== index);
  };
  const [message, setMessage] = useState('');
  const [countDraft, setCountDraft] = useState<string | null>(null);
  /** Set done has just opened the next set: the keyboard may blink as the cursor moves over. */
  const movedOn = useRef(false);
  /** The set just left. Its box stays, unseen, until the next set's box has the cursor: with no box to type in, even for
      a moment, Android puts the keyboard away (Ryan, 2026-12-30, GYM-440). */
  const [leaving, setLeaving] = useState(-1);
  useEffect(() => {
    if (leaving === -1) return;
    const late = setTimeout(() => setLeaving(-1), 600);
    return () => clearTimeout(late);
  }, [leaving]);
  /** A set was added while typing: that tap is not a tap away from the open set (GYM-440). */
  const addedWhileTyping = useRef(false);
  const countBox = useRef<React.ComponentRef<typeof TextInput>>(null);
  const upNext = upNextIndex(rows);
  /** The time between sets runs on the set that is up next (GYM-484). */
  const since = inProgress ? lastDoneAt(rows) : 0;
  const done = rows.filter((row) => row.done);
  const moved = done.reduce((sum, row) => sum + row.weight * row.reps, 0);

  const save = (next: PlannedSet[]) => saveRows(id, next);

  /** Sets whose weight was typed and not yet answered for. Plus and minus are never asked about (GYM-917). */
  const typedWeights = useRef(new Set<number>());
  /** The set whose weight is asked about: Done waits for the answer, then goes on as checkOff was asked to. */
  const [asking, setAsking] = useState<({ index: number; question: string } & AfterDone) | null>(null);
  const stopAsking = () => {
    typedWeights.current.clear();
    setAsking(null);
  };
  /** Asks when the set's typed weight is far off last time. True when it asked. */
  const ask = (index: number, after: AfterDone = {}): boolean => {
    const rows = latestRows();
    if (!rows[index] || !typedWeights.current.has(index)) return false;
    const today = rows.filter((row, i) => row.done && i !== index && !typedWeights.current.has(i)).map((row) => row.weight);
    const question = setWeightQuestion((last?.rows?.[index] ?? last)?.weight, rows[index].weight, units, today);
    if (!question) {
      typedWeights.current.delete(index);
      return false;
    }
    setAsking({ index, question, ...after });
    return true;
  };
  const keepWeight = () => {
    if (!asking) return;
    typedWeights.current.delete(asking.index);
    setAsking(null);
    if (!latestRows()[asking.index]?.done) checkOff(asking.index, asking);
  };
  const fixWeight = () => {
    if (!asking) return;
    setAsking(null);
    setOpen(asking.index);
    setTypeIn(true);
  };

  /** The set just taken away with Remove set. Its Undo stands in its place while there is room for it (GYM-441). */
  const kept = useWorkoutScreenState().taken[id];
  const back = kept ? putBack(rows, kept) : null;

  // Closing Android's keyboard with its own button leaves the box "being typed in", and a typed count was not used.
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      if (!movedOn.current) Keyboard.dismiss();
    });
    return () => hidden.remove();
  }, []);

  /** Plus and minus go on from a count that is still being typed. Minus also closes the keyboard (GYM-391). */
  const typedRows = () => {
    const parsed = countDraft === null ? null : parseCount(countDraft);
    setCountDraft(null);
    if (!parsed || 'error' in parsed) return rows;
    clearRemoved(id);
    keepTaken(id);
    if (parsed.value === setCount(rows)) return rows;
    stopAsking();
    return resizeRows(rows, parsed.value, () => undefined).rows;
  };

  const fewer = () => {
    const rows = typedRows();
    Keyboard.dismiss();
    const result = removeOne(rows);
    if (!result) {
      setMessage(setCount(rows) > 1 ? 'A typed half set stays. Type the count to change it.' : 'The fewest is 1 set.');
      return;
    }
    pushRemoved(id, result.removed);
    keepTaken(id);
    stopAsking();
    if (open >= result.rows.length || open === result.index) setOpen(-1);
    save(result.rows);
    setMessage(`Set ${result.index + 1} removed. Press plus to bring it back exactly as it was.`);
  };

  // With the number keyboard up it stays up, and the cursor stays where it is (Ryan, 2026-12-30, GYM-440).
  const more = () => {
    if (typingNow()) {
      addedWhileTyping.current = true;
      setTimeout(() => {
        addedWhileTyping.current = false;
      }, 300);
      // In the count of sets, the next key replaces the new count.
      if (countBox.current?.isFocused()) setTimeout(() => selectAgain(countBox), 50);
    }
    const rows = typedRows();
    if (setCount(rows) + 1 > maxSets) {
      setMessage(`The most is ${maxSets} sets.`);
      return;
    }
    const comeBack = popRemoved(id);
    // Plus has just brought back the set that Undo was for.
    if (comeBack && kept?.last) keepTaken(id);
    const result = addOne(rows, comeBack);
    if (!result) return;
    save(result.rows);
    setMessage(comeBack ? `Set ${result.index + 1} is back exactly as it was.` : `Set ${result.index + 1} added.`);
  };

  // Remove set, in the open set: any set can go, also one in the middle or one that is done (Ryan, 2026-12-30, GYM-441).
  const takeAway = (index: number) => {
    Keyboard.dismiss();
    const now = latestRows();
    const result = removeAt(now, index);
    if (!result) return;
    // The last full set also waits for plus, the same as with minus (GYM-91).
    const last = !result.taken.row.half && !now.slice(index + 1).some((row) => !row.half);
    if (last) pushRemoved(id, result.taken.row);
    keepTaken(id, { ...result.taken, last });
    stopAsking();
    setLeaving(-1);
    setOpen(-1);
    save(result.rows);
    setMessage('');
  };

  const undoTakeAway = () => {
    if (!kept) return;
    const result = putBack(latestRows(), kept);
    if (!result) return;
    if (kept.last) popRemoved(id);
    keepTaken(id);
    stopAsking();
    setOpen(-1);
    save(result.rows);
    setMessage(`${rowName(result.rows, result.index)} is back exactly as it was.`);
  };

  // Add a set, under the last one (Ryan, 2026-12-26, GYM-383): the same as plus, and with every other set done it opens.
  const addBelow = () => {
    const typing = typingNow();
    more();
    if (upNext === -1 && setCount(rows) + 1 <= maxSets) {
      if (typing) setLeaving(open);
      setOpen(rows[rows.length - 1]?.half ? rows.length - 1 : rows.length);
      setTypeIn(typing);
    }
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
    keepTaken(id);
    if (open >= next.length) setOpen(-1);
    stopAsking();
    save(next);
    setMessage('');
  };

  /** The sets as saved: two keys typed fast can arrive before the page is drawn again (GYM-390). */
  const latestRows = () => getTodayWorkout().sets[id] ?? rows;

  const change = (index: number, patch: Partial<PlannedSet>) => save(latestRows().map((row, i) => (i === index ? { ...row, ...patch } : row)));

  /** Leaves a set for the next one, which opens ready for its weight with the keyboard up. With no next one (-1) the
      keyboard closes (Ryan, 2026-12-26, GYM-388). After a one-tap set the next one opens without the keyboard. */
  const goTo = (from: number, next: number, oneTap = false) => {
    if (oneTap) {
      Keyboard.dismiss();
      setLeaving(-1);
      setOpen(next);
      setTypeIn(false);
      return;
    }
    movedOn.current = true;
    setTimeout(() => {
      movedOn.current = false;
    }, 800);
    if (next !== -1) setLeaving(from);
    setOpen(next);
    setTypeIn(next !== -1);
    if (next === -1) Keyboard.dismiss();
  };

  /** The keyboard's check mark key in the reps: the set is done and the one below opens, also when that one is done
      already. A set that was done stays done, and at the bottom nothing opens (Ryan, 2026-12-31, GYM-469). */
  const keyDone = (index: number) => {
    const rows = latestRows();
    const below = index + 1 < rows.length ? index + 1 : -1;
    if (rows[index].done) goTo(index, below);
    else checkOff(index, { opens: below });
  };

  /** Set done goes on with the first set that is not done; the keyboard's key gives the set to open, -1 for none. */
  const checkOff = (index: number, { opens, oneTap }: AfterDone = {}) => {
    if (ask(index, { opens, oneTap })) {
      // The question stands where the keyboard is.
      Keyboard.dismiss();
      return;
    }
    onBeforeLog();
    const rows = latestRows();
    const checked = rows.map((row, i) => (i === index ? { ...row, done: true } : row));
    const next = carry && !rows[index].done ? carryOn(checked, index, carry === 'weight', units) : checked;
    save(next);
    // Going on with the next set is the end of Undo.
    keepTaken(id);
    onChecked?.(index + 1);
    const waiting = upNextIndex(next);
    const after = opens ?? waiting;
    goTo(index, after, oneTap);
    // The Done button goes away, so keyboard focus moves on: the next set's weight, else Next or Finish (validation, GYM-88).
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      setTimeout(() => {
        const root = document.querySelector('[data-testid="screen-5"]');
        const pick = (tid: string) => root?.querySelector<HTMLElement>(`[data-testid="${tid}"]`) ?? null;
        (after !== -1 ? pick(`${oneTap ? 'set-tick' : 'set-weight'}-${after + 1}`) : opens === -1 ? pick(`set-${index + 1}`) : (pick('sets-next') ?? pick('sets-add') ?? pick(`set-${index + 1}`)))?.focus();
      }, 50);
    }
    setMessage(waiting === -1 ? `${rowName(rows, index)} done. Every set is done.` : `${rowName(rows, index)} done. Set ${waiting + 1} is up next.`);
  };

  // The green check pressed: the set is not done again, keeps its weight and reps, and is open with its Done button, so
  // one more tap puts it back (Ryan, 2026-12-31, GYM-468).
  const uncheck = (index: number) => {
    setAsking(null);
    change(index, { done: false });
    closeRecordMessage();
    if (open !== index) {
      setOpen(index);
      setTypeIn(false);
    }
    setMessage(`${rowName(rows, index)} is not done now.`);
  };

  const undo = kept ? (
    <View style={styles.undo} testID="set-removed">
      <Text accessibilityLiveRegion="polite" style={styles.undoText}>
        {kept.row.half ? 'Half set removed' : `Set ${kept.index + 1} removed`}
      </Text>
      <LinkButton label="Undo" testID="set-undo" onPress={undoTakeAway} />
    </View>
  ) : null;

  return (
    <Section testID="sets-card" style={styles.card}>
      {/* The exercise's name sits under the heading, beside the gear, to save a line (GYM-343). */}
      <View style={styles.head}>
        <View style={styles.headText}>
          <Text accessibilityRole="header" style={type.heading}>
            Sets and reps
          </Text>
          <Text style={styles.forName} numberOfLines={2} testID="sets-for">
            {name}
          </Text>
        </View>
        {timer}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Standard sets and reps"
          testID="sets-gear"
          onPress={onGear}
          style={({ pressed }) => [styles.gear, pressed && ui.pressed]}>
          <Icon name="gear" size={22} color={colors.accent} />
        </Pressable>
      </View>

      {/* The count of sets has its words first, a box of its own and round white buttons, so it does not read as reps
          (Ryan, 2026-12-26, GYM-384). */}
      <View style={styles.countRow}>
        <View style={styles.countText}>
          <Text style={[type.bodyBold, styles.countWord]} testID="sets-count-label">
            Number of sets
          </Text>
          <Text style={styles.summary} testID="sets-summary">
            {done.length === 0 ? 'No sets done yet.' : `${done.length} of ${rows.length} sets done, ${formatNumber(moved)} ${units} moved.`}
          </Text>
        </View>
        <StepButton round sign="-" label="One fewer set" testID="sets-fewer" onPress={fewer} />
        <TextInput
          accessibilityLabel="Count of sets"
          testID="sets-count"
          value={countDraft ?? countText(rows)}
          onChangeText={setCountDraft}
          ref={countBox}
          onFocus={() => {
            setCountDraft(countText(rows));
          }}
          onBlur={commitCount}
          onSubmitEditing={commitCount}
          inputMode="decimal"
          keyboardType="decimal-pad"
          selectTextOnFocus={selectOnFocus(countDraft !== null)}
          {...{ [tapAgain]: () => {
            if (countDraft === null || countDraft === countText(rows)) selectAgain(countBox);
          } }}
          style={styles.countBox}
        />
        <View {...keepsCursor}>
          <StepButton round sign="+" label="One more set" testID="sets-more" onPress={more} />
        </View>
      </View>
      <Note text={message} testID="sets-message" onPress={() => setMessage('')} />

      <Text style={styles.rowsTitle}>Weight and reps for each set</Text>
      <View style={styles.rows}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {back?.index === index ? undo : null}
            <SetRow
              index={index}
              row={row}
              rows={rows}
              units={units}
              last={last?.rows?.[index] ?? last}
              suggestion={suggested?.[index]}
              upNext={index === upNext}
              since={index === upNext ? since : 0}
              open={open === index}
              leaving={leaving === index && open !== index}
              onTyping={() => setLeaving(-1)}
              typeIn={typeIn}
              onReveal={onReveal}
              onRevealQuestion={onRevealQuestion}
              onToggle={() => pickSet(index)}
              // When the tap opened another set, that one stays open.
              onAway={() => {
                if (!addedWhileTyping.current) setOpen((now) => (now === index ? -1 : now));
              }}
              onChange={(patch) => change(index, patch)}
              onWeight={(weight, typed) => {
                if (typed) typedWeights.current.add(index);
                else typedWeights.current.delete(index);
                if (asking?.index === index) setAsking(null);
                change(index, { weight });
              }}
              // A set that is done already is asked about when the cursor leaves its weight.
              onWeightLeft={() => {
                if (latestRows()[index]?.done) ask(index);
              }}
              question={asking?.index === index ? asking.question : undefined}
              onKeep={keepWeight}
              onFix={fixWeight}
              onDone={() => checkOff(index)}
              onTick={() => checkOff(index, { oneTap: true })}
              onKeyDone={() => keyDone(index)}
              onUncheck={() => uncheck(index)}
              onRemove={removeAt(rows, index) ? () => takeAway(index) : undefined}
              onMessage={setMessage}
            />
          </Fragment>
        ))}
        {back && back.index >= rows.length ? undo : null}
        <View {...keepsCursor}>
          <Button label="Add a set" variant="secondary" testID="sets-add-below" onPress={addBelow} />
        </View>
      </View>

      {/* Only once every set is checked (Ryan, 2026-12-23, GYM-356). Before that, Previous, Next and swiping move on. */}
      {upNext !== -1 ? null : nextName ? (
        <Button label={`Next: ${nextName}`} variant="primary" testID="sets-next" onPress={onNext} lines={3} />
      ) : inProgress ? (
        <Button label="Add workout" variant="primary" testID="sets-add" onPress={onAddWorkout} />
      ) : null}
      {/* The slim app (GYM-314) hides the AI coach, so the Exercise page does not offer it. One line in
          src/slim/slim-loop.ts brings this link and its sheet back. */}
      {areaHidden('coach') ? null : (
        <LinkButton label="Ask the coach about this exercise" testID="ask-coach" onPress={onAskCoach} />
      )}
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
  since,
  open,
  leaving,
  typeIn,
  onTyping,
  onReveal,
  onRevealQuestion,
  onToggle,
  onAway,
  onChange,
  onWeight,
  onWeightLeft,
  question,
  onKeep,
  onFix,
  onDone,
  onTick,
  onKeyDone,
  onUncheck,
  onRemove,
  onMessage,
}: {
  index: number;
  row: PlannedSet;
  rows: PlannedSet[];
  units: 'lb' | 'kg';
  last?: { reps: number; weight: number };
  suggestion?: Suggestion;
  upNext: boolean;
  /** When the set before was done, 0 to show no running time (GYM-484). */
  since: number;
  open: boolean;
  /** Closed, but its boxes stay unseen for a moment: they hold the keyboard until the next set takes over (GYM-440). */
  leaving: boolean;
  /** The cursor went into a box of this set. */
  onTyping: () => void;
  /** Opened by a tap or by Set done: the cursor goes to the weight. */
  typeIn: boolean;
  onReveal: (row: React.ComponentRef<typeof View>) => void;
  onRevealQuestion: (row: React.ComponentRef<typeof View>) => void;
  onToggle: () => void;
  onAway: () => void;
  onChange: (patch: Partial<PlannedSet>) => void;
  /** A new weight, typed or by plus and minus. */
  onWeight: (weight: number, typed: boolean) => void;
  onWeightLeft: () => void;
  /** The typed weight is far off last time: keep it or change it (GYM-917). */
  question?: string;
  onKeep: () => void;
  onFix: () => void;
  onDone: () => void;
  /** The circle was pressed: done in one tap, at the numbers shown (GYM-916). */
  onTick: () => void;
  /** The keyboard's check mark key was pressed in the reps (GYM-469). */
  onKeyDone: () => void;
  /** The green check was pressed: not done after all (GYM-468). */
  onUncheck: () => void;
  /** Takes this set away. Undefined for the only set (GYM-441). */
  onRemove?: () => void;
  onMessage: (text: string) => void;
}) {
  const label = rowName(rows, index);
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const weightBox = useRef<React.ComponentRef<typeof TextInput>>(null);
  const repsBox = useRef<React.ComponentRef<typeof TextInput>>(null);
  // A tap anywhere else closes the open set (GYM-377). A set scrolled out of sight stays as it is, because closing it
  // would move the page under the finger.
  useTapAway(open ? `set-row-${index + 1}` : '', () => {
    box.current?.measureInWindow((_x, y, _w, height) => {
      if (y + height > 100) onAway();
    });
  });
  // While the keyboard is up the open set stays above it: when it opens, and when another box is tapped (GYM-375).
  const reveal = () => {
    if (Platform.OS !== 'android') return;
    // After the page has made room for the keyboard and Android has brought the box itself into view.
    setTimeout(() => {
      if (box.current) onReveal(box.current);
    }, 150);
  };
  const enter = () => {
    onTyping();
    reveal();
  };
  const latestReveal = useRef(reveal);
  useEffect(() => {
    latestReveal.current = reveal;
  });
  useEffect(() => {
    if (!open || Platform.OS !== 'android') return;
    const shown = Keyboard.addListener('keyboardDidShow', () => latestReveal.current());
    return () => shown.remove();
  }, [open]);
  // After the keyboard has gone and the row has grown.
  const latestRevealQuestion = useRef(onRevealQuestion);
  useEffect(() => {
    latestRevealQuestion.current = onRevealQuestion;
  });
  useEffect(() => {
    if (!question) return;
    const shown = setTimeout(() => {
      if (box.current && !Keyboard.isVisible?.()) latestRevealQuestion.current(box.current);
    }, 350);
    return () => clearTimeout(shown);
  }, [question]);
  /** One tap on plus or minus also closes the keyboard, as in the open set (GYM-391). */
  const quick = (step: () => void) => {
    step();
    Keyboard.dismiss();
  };
  const numbers = `${row.weight > 0 ? `${formatNumber(row.weight)} ${units}` : 'Bodyweight'} × ${formatNumber(row.reps)}`;
  // Last time once: the row already shows its own numbers, so an untouched row says so in words (GYM-282.1).
  const lastLine = lastTimeText(row, units, last);
  return (
    // collapsable: Android must not rebuild the boxes when the look of the set changes, or the keyboard goes (GYM-440).
    <View ref={box} collapsable={false} {...(open ? tapInside : {})} style={[styles.row, row.done && styles.rowDone, upNext && styles.rowNext, open && styles.rowOpen]} testID={`set-row-${index + 1}`}>
      <View style={styles.headLine}>
        {/* Its own button, beside the one that opens the set: a done set can be made not done (GYM-468). */}
        {row.done ? (
          <View {...keepsCursor} style={styles.uncheckBox}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${label} is done. Make it not done`}
              testID={`set-uncheck-${index + 1}`}
              onPress={onUncheck}
              style={({ pressed }) => [styles.uncheck, pressed && ui.pressed]}>
              <View style={[styles.check, styles.checkOn]}>
                <Text style={styles.checkMark}>{'✓'}</Text>
              </View>
            </Pressable>
          </View>
        ) : (
          <View {...keepsCursor} {...tapInside} style={styles.uncheckBox}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${label} done at ${numbers}`}
              testID={`set-tick-${index + 1}`}
              onPress={onTick}
              style={({ pressed }) => [styles.uncheck, pressed && ui.pressed]}>
              <View style={styles.check}>
                <Text style={styles.checkNumber}>{index + 1}</Text>
              </View>
            </Pressable>
          </View>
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
          style={({ pressed }) => [styles.rowHead, pressed && ui.pressed]}>
          <View style={styles.rowText}>
            <View style={styles.rowTitleLine}>
              {/* One line per set: sets in orange, weight and reps in white, so they read apart (GYM-283, GYM-343). */}
              <Text style={styles.setLabel} testID={`set-label-${index + 1}`}>
                {label}
              </Text>
              <Text style={styles.setNumbers} testID={`set-numbers-${index + 1}`}>
                {numbers}
              </Text>
              {upNext ? (
                <View style={styles.badge} testID={`set-up-next-${index + 1}`}>
                  <Text style={styles.badgeText}>Up next</Text>
                </View>
              ) : null}
            </View>
            {/* The suggestion and last time show on the open set only, so the other sets stay one line (GYM-343). */}
            {open && suggestion ? (
              // The suggested weight beside the suggested reps, from the goal and style (GYM-282).
              // The pair keeps the weight and the reps on one line, even at 320 px (GYM-282.1).
              <View style={styles.suggested} testID={`set-suggested-${index + 1}`}>
                <Text style={styles.suggestedLabel}>Suggested</Text>
                <View style={styles.suggestedPair}>
                  <Text style={styles.suggestedValue} numberOfLines={1} testID={`set-suggested-weight-${index + 1}`}>
                    {suggestedWeightText(suggestion, units)}
                  </Text>
                  <Text style={styles.suggestedValue} numberOfLines={1} testID={`set-suggested-reps-${index + 1}`}>
                    {suggestedRepsText(suggestion)}
                  </Text>
                </View>
              </View>
            ) : null}
            {open ? <Text style={type.small}>{lastLine}</Text> : null}
          </View>
        </Pressable>
        {/* Beside the button and not in it: a tap on a time changes nothing. */}
        {row.done ? row.betweenMs === undefined ? null : <SetTime ms={row.betweenMs} open={open} testID={`set-time-${index + 1}`} /> : since > 0 ? <SetTimer since={since} open={open} /> : null}
      </View>
      {/* Plus and minus on every set that is not done, without opening it (Ryan, 2027-01-01, GYM-916). */}
      {open || leaving || row.done || question ? null : (
        <View {...tapInside} style={styles.quick} testID={`set-quick-${index + 1}`}>
          <View style={styles.quickPair}>
            <StepButton small sign="-" label={`Less weight, set ${index + 1}`} testID={`set-quick-weight-less-${index + 1}`} onPress={() => quick(() => onWeight(stepWeight(row.weight, units, -1), false))} />
            <Text style={styles.quickWord} numberOfLines={1} maxFontSizeMultiplier={1.2}>{units}</Text>
            <StepButton small sign="+" label={`More weight, set ${index + 1}`} testID={`set-quick-weight-more-${index + 1}`} onPress={() => quick(() => onWeight(stepWeight(row.weight, units, 1), false))} />
          </View>
          <View style={styles.quickPair}>
            <StepButton small sign="-" label={`Less reps, set ${index + 1}`} testID={`set-quick-reps-less-${index + 1}`} onPress={() => quick(() => onChange({ reps: stepReps(row.reps, -1) }))} />
            <Text style={styles.quickWord} numberOfLines={1} maxFontSizeMultiplier={1.2}>reps</Text>
            <StepButton small sign="+" label={`More reps, set ${index + 1}`} testID={`set-quick-reps-more-${index + 1}`} onPress={() => quick(() => onChange({ reps: stepReps(row.reps, 1) }))} />
          </View>
        </View>
      )}
      {open || leaving ? (
        <View
          collapsable={false}
          style={[styles.editor, leaving && styles.leaving]}
          aria-hidden={leaving}
          testID={leaving ? undefined : `set-editor-${index + 1}`}>
          {/* Minus, the number and plus share one line, with big buttons (GYM-343). Weight and reps sit side by side
              where both fit, and one under the other on a phone. */}
          <View style={styles.numberPair} testID={`set-number-pair-${index + 1}`}>
            <NumberLine
              what="weight"
              autoFocus={typeIn}
              onEnter={enter}
              label={`Weight, ${units}`}
              value={row.weight}
              index={index}
              onStep={(direction) => onWeight(stepWeight(row.weight, units, direction), false)}
              parse={(typed) => parseWeight(typed, units)}
              onValue={(weight) => onWeight(weight, true)}
              onLeave={onWeightLeft}
              boxRef={weightBox}
              onMessage={onMessage}
              lessLabel="Less weight"
              moreLabel="More weight"
              onSubmit={() => repsBox.current?.focus()}
            />
            <NumberLine
              what="reps"
              onEnter={enter}
              label="Reps"
              value={row.reps}
              index={index}
              onStep={(direction) => onChange({ reps: stepReps(row.reps, direction) })}
              parse={parseReps}
              onValue={(reps) => onChange({ reps })}
              onMessage={onMessage}
              lessLabel="Less reps"
              moreLabel="More reps"
              boxRef={repsBox}
              onSubmit={onKeyDone}
            />
          </View>
          {(row.done || question) && areaHidden('exerciseCloseSet') ? null : <View style={styles.editorButtons}>
            {!row.done && !question ? <Button label={`${label} done`} variant="primary" testID={`set-done-${index + 1}`} onPress={onDone} style={styles.grow} /> : null}
            {/* Hidden (GYM-382): one line in src/slim/slim-loop.ts brings it back. */}
            {areaHidden('exerciseCloseSet') ? null : <Button label={`Close set ${index + 1}`} variant="secondary" testID={`set-close-${index + 1}`} onPress={onToggle} style={styles.grow} />}
          </View>}
          {onRemove && !question ? <LinkButton label={`Remove ${label.replace('Set', 'set')}`} testID={`set-remove-${index + 1}`} onPress={onRemove} /> : null}
        </View>
      ) : null}
      {question ? (
        <View style={styles.ask} testID={`set-ask-${index + 1}`}>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={type.bodyBold} testID={`set-question-${index + 1}`}>
            {question}
          </Text>
          <View style={styles.askButtons}>
            <Button label="Keep it" variant="secondary" testID={`set-keep-${index + 1}`} onPress={onKeep} style={styles.askButton} />
            <Button
              label="Change it"
              variant="primary"
              testID={`set-fix-${index + 1}`}
              onPress={() => {
                onFix();
                weightBox.current?.focus();
              }}
              style={styles.askButton}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  leaving: { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0, pointerEvents: 'none' },
  ask: { gap: spacing.sm, margin: spacing.sm, marginTop: 0, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.background },
  askButtons: { flexDirection: 'row', gap: spacing.sm },
  askButton: { flex: 1 },
  card: { padding: spacing.md, gap: spacing.sm },
  gear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: colors.surfaceRaised },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headText: { flex: 1, minWidth: 0 },
  forName: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  countBox: {
    width: 48,
    minHeight: touchTarget + 4,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: 24,
    // Sets are orange, weight and reps white (GYM-283).
    color: colors.accent,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  countText: { flex: 1, minWidth: 0 },
  countWord: { color: colors.accent },
  summary: { ...type.small, fontSize: 13 },
  rowsTitle: { ...type.small, marginTop: spacing.xs },
  rows: { gap: 6 },
  row: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  rowDone: { borderColor: '#3A3A3A' },
  rowNext: { borderColor: colors.accent },
  rowOpen: { backgroundColor: '#202020' },
  headLine: { flexDirection: 'row', alignItems: 'stretch' },
  // The check with the space around it, so it is easy to hit; the words beside it stay where they were.
  uncheckBox: { width: touchTarget },
  uncheck: { flex: 1, minHeight: touchTarget, paddingLeft: 10, justifyContent: 'center' },
  rowHead: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: 10 + 28 + spacing.sm - touchTarget, paddingRight: 10, paddingVertical: 6, minHeight: touchTarget },
  quick: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: 10, paddingBottom: spacing.sm },
  quickPair: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center' },
  quickWord: { flex: 1, minWidth: 0, textAlign: 'center', fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  // Green once the set is done (Ryan, 2026-12-23, GYM-354).
  checkOn: { backgroundColor: colors.done, borderColor: colors.done },
  checkMark: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.background },
  checkNumber: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.accent },
  setLabel: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
  setNumbers: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  badge: { borderRadius: radius.sm, backgroundColor: colors.accent, paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  suggested: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: spacing.md, rowGap: 2 },
  // The weight and the reps never split across two lines, however narrow the screen is (GYM-282.1).
  suggestedPair: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'nowrap', columnGap: spacing.md, flexShrink: 0 },
  suggestedLabel: { ...type.small, color: colors.textMuted },
  suggestedValue: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  undo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingLeft: spacing.md, paddingRight: spacing.sm },
  undoText: { ...type.small, flexShrink: 1 },
  editor: { gap: spacing.sm, padding: 10, paddingTop: 0 },
  numberPair: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  editorButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grow: { flexGrow: 1, flexBasis: 130, paddingHorizontal: spacing.sm },
});
