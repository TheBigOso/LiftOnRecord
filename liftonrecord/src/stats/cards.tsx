/**
 * The cards of Stats (screen 6): summary tiles, the exercises table, the overall weight score,
 * the finish-up card, Where you left off, the Free summary and the locked cards
 * (GYM-65, GYM-76, GYM-94, GYM-139 to GYM-146, GYM-202).
 */

import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { areaHidden } from '@/slim/slim-loop';
import { Sheet } from '@/social/sheet';
import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';

import { timeText } from '@/exercises/timed';

import { Toggle } from './controls';
import type { FinishRecord } from './finish';
import {
  compareText,
  doneCount,
  lastTime,
  numberText,
  setText,
  timeDone,
  timedExercise,
  topSet,
  weightText,
  type LeftOff,
  type StatsExercise,
  type StatsWorkout,
  type Units,
} from './data';

export function Card({ children, testID }: { children: React.ReactNode; testID?: string }) {
  return (
    <View style={styles.card} testID={testID}>
      {children}
    </View>
  );
}

/** Four numbers that only show; tapping does nothing. */
export function Tiles({ tiles, columns }: { tiles: { key: string; label: string; value: string }[]; columns: number }) {
  return (
    <View style={styles.tiles} testID="stats-tiles">
      {tiles.map((tile) => (
        <View
          key={tile.key}
          style={[styles.tile, { flexBasis: columns === 4 ? '22%' : columns === 3 ? '30%' : '46%', minWidth: columns === 3 ? 90 : 120 }]}
          testID={`stats-tile-${tile.key}`}
          accessible
          accessibilityLabel={`${tile.label}: ${tile.value}`}>
          <Text style={type.label}>{tile.label}</Text>
          <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit={false}>
            {tile.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Exercises of the workout shown: sets, top set and how each compares with last time. Rows only show. */
export function ExercisesTable({ workouts, shown, units }: { workouts: StatsWorkout[]; shown: StatsWorkout; units: Units }) {
  return (
    <Card testID="stats-table">
      <Text accessibilityRole="header" style={type.heading}>
        {shown.daysAgo === 0 ? 'Exercises today' : 'Exercises in this workout'}
      </Text>
      {shown.exercises.map((exercise) => {
        const before = lastTime(workouts, shown, exercise.id);
        const compare = compareText(exercise, before, units);
        if (timedExercise(exercise)) {
          const time = timeDone(exercise) > 0 ? timeText(timeDone(exercise)) : 'None';
          return (
            <View key={exercise.id} style={styles.row} testID={`stats-row-${exercise.id}`} accessible accessibilityLabel={`${exercise.name}. Time ${time}. ${compare}.`}>
              <Text style={type.bodyBold}>{exercise.name}</Text>
              <View style={styles.cells}>
                <Cell label="Time" value={time} />
                <Cell label="Vs last time" value={compare} accent={compare.startsWith('+')} />
              </View>
            </View>
          );
        }
        const top = setText(topSet(exercise.sets.filter((set) => set.done)), units);
        return (
          <View key={exercise.id} style={styles.row} testID={`stats-row-${exercise.id}`} accessible accessibilityLabel={`${exercise.name}. ${numberText(doneCount(exercise))} sets. Top set ${top}. ${compare}.`}>
            <Text style={type.bodyBold}>{exercise.name}</Text>
            <View style={styles.cells}>
              <Cell label="Sets" value={numberText(doneCount(exercise))} />
              <Cell label="Top set" value={top} />
              <Cell label="Vs last time" value={compare} accent={compare.startsWith('+')} />
            </View>
          </View>
        );
      })}
    </Card>
  );
}

/** One exercise: its sets in the workout shown against last time. */
export function SetsTable({ exercise, before, units }: { exercise: StatsExercise; before: StatsExercise | undefined; units: Units }) {
  const count = Math.max(exercise.sets.length, before?.sets.length ?? 0);
  return (
    <Card testID="stats-sets-table">
      <Text accessibilityRole="header" style={type.heading}>
        Sets against last time
      </Text>
      <View style={[styles.setRow, styles.setHead]}>
        <Text style={[type.label, styles.setNumber]}>Set</Text>
        <Text style={[type.label, styles.setCell]}>This workout</Text>
        <Text style={[type.label, styles.setCell]}>Last time</Text>
      </View>
      {Array.from({ length: count }, (_, index) => {
        const now = exercise.sets[index];
        const then = before?.sets[index];
        const nowText = now ? `${setText(now, units)}${now.half ? ' (half set)' : ''}${now.done ? '' : ' (not done)'}` : 'None';
        const thenText = then ? setText(then, units) : 'None';
        return (
          <View key={index} style={styles.setRow} testID={`stats-set-${index + 1}`} accessible accessibilityLabel={`Set ${index + 1}: ${nowText}. Last time: ${thenText}.`}>
            <Text style={[type.bodyBold, styles.setNumber]}>{index + 1}</Text>
            <Text style={[type.body, styles.setCell, now && !now.done && { color: colors.textMuted }]}>{nowText}</Text>
            <Text style={[type.body, styles.setCell, { color: colors.textMuted }]}>{thenText}</Text>
          </View>
        );
      })}
    </Card>
  );
}

function Cell({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.cell}>
      <Text style={type.label}>{label}</Text>
      <Text style={[styles.cellValue, accent && { color: colors.accent }]}>{value}</Text>
    </View>
  );
}

/** Weight moved and best lift divided by body weight, the two numbers the Leaderboard ranks on (GYM-33, GYM-68). */
export function ScoreCard({ moved, bestLift, bodyWeight, units, rangeWord }: { moved: number; bestLift: number; bodyWeight: number; units: Units; rangeWord: string }) {
  const ratio = bodyWeight > 0 ? bestLift / bodyWeight : 0;
  return (
    <Card testID="stats-score">
      <Text accessibilityRole="header" style={type.heading}>
        Overall weight score
      </Text>
      {/* The slim app (GYM-314) hides the Leaderboard, so the line does not point at a screen nobody can open. */}
      <Text style={type.small}>{areaHidden('leaderboard') ? `${rangeWord}.` : `${rangeWord}. The same two numbers rank you on the Leaderboard.`}</Text>
      <View style={styles.cells}>
        <View style={styles.scoreCell} testID="stats-score-moved" accessible accessibilityLabel={`Weight moved: ${weightText(moved, units)}`}>
          <Text style={type.label}>Weight moved</Text>
          <Text style={styles.tileValue}>{weightText(moved, units)}</Text>
        </View>
        <View style={styles.scoreCell} testID="stats-score-ratio" accessible accessibilityLabel={bodyWeight > 0 ? `Best lift divided by body weight: ${ratio.toFixed(2)}` : 'Best lift divided by body weight: no body weight yet. Log it in Profile.'}>
          <Text style={type.fieldLabel}>Best lift ÷ body weight</Text>
          <Text style={styles.tileValue}>{bodyWeight > 0 ? ratio.toFixed(2) : 'None'}</Text>
          <Text style={type.small}>
            {bodyWeight > 0 ? `${weightText(bestLift, units)} ÷ ${weightText(bodyWeight, units)}` : 'Log your body weight in Profile'}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export function SaveButton({ savedAs, onSave }: { savedAs: string | undefined; onSave: () => void }) {
  return (
    <View style={styles.saveWrap}>
      {savedAs ? (
        <>
          <Pressable disabled accessibilityRole="button" accessibilityLabel="Saved" accessibilityState={{ disabled: true }} testID="stats-save" style={styles.savedButton}>
            <Text style={styles.savedLabel}>Saved</Text>
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={styles.savedMessage} testID="stats-saved-message">
            Saved as {savedAs}
          </Text>
        </>
      ) : (
        <Button label="Save as a workout" variant="secondary" testID="stats-save" onPress={onSave} />
      )}
    </View>
  );
}

/**
 * The finish path (GYM-344, Ryan, 2026-12-22: "we're gonna have to have a way to name our workouts"): one optional
 * name for the workout just finished, then Save as a workout, which uses the same name. The name is kept as it is
 * typed, so Done, Back or the bottom bar never lose it. Blank shows the muscle groups and date.
 */
export function SaveAsWorkout({
  savedAs,
  name,
  fallbackName,
  onName,
  onSave,
  onOpenSaved,
}: {
  savedAs: string | undefined;
  /** The workout's own name, already filled in when it was started from a named saved workout. */
  name: string;
  /** What the lists show when the name is left blank. */
  fallbackName: string;
  onName: (name: string) => void;
  onSave: () => void;
  onOpenSaved: () => void;
}) {
  return (
    <View style={styles.saveWrap}>
      <Text style={type.label}>Name this workout (optional)</Text>
      <TextInput
        value={name}
        onChangeText={onName}
        placeholder={fallbackName}
        placeholderTextColor={colors.textMuted}
        maxLength={60}
        accessibilityLabel={`Name this workout. Leave it blank to list it as ${fallbackName}.`}
        testID="stats-save-name"
        returnKeyType="done"
        style={styles.nameInput}
      />
      <SaveButton savedAs={savedAs} onSave={onSave} />
      {savedAs ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Open Saved workouts"
          testID="stats-open-saved"
          onPress={onOpenSaved}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <Text style={styles.linkText}>Open Saved workouts</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** The records this workout set (GYM-253). Stand-in sums on the device, see src/stats/finish.ts. */
export function RecordsCard({ records, units }: { records: FinishRecord[]; units: Units }) {
  return (
    <Card testID="stats-records">
      <Text accessibilityRole="header" style={type.heading}>
        Records
      </Text>
      {records.length === 0 ? (
        <Text style={type.small} testID="stats-records-none">
          No new records this time. Each exercise against last time is in the table above.
        </Text>
      ) : (
        records.map((record) => {
          const now = setText(record.now, units);
          const before = setText(record.before, units);
          return (
            <View
              key={record.id}
              style={styles.recordRow}
              testID={`stats-record-${record.id}`}
              accessible
              accessibilityLabel={`New best on ${record.name}: ${now}. Best before: ${before}.`}>
              <Text style={type.bodyBold}>New best: {record.name}</Text>
              <Text style={type.small}>
                {now}, best before {before}
              </Text>
            </View>
          );
        })
      )}
    </Card>
  );
}

/**
 * Finish with nothing checked off (GYM-253): nothing counts, so the choice is to go back or close it.
 * Done, full width under the card (Ryan, 2026-12-21: "we need a done button"), does the same as Close without saving,
 * which is hidden so there is only one of them.
 */
export function NothingLoggedCard({ onBack, onClose }: { onBack: () => void; onClose: () => void }) {
  return (
    <>
      <Card testID="stats-nothing-logged">
        <Text accessibilityRole="header" style={type.title}>
          Nothing logged yet
        </Text>
        <Text style={type.body}>
          {areaHidden('leaderboard')
            ? 'No sets were checked off, so this workout does not count toward your stats.'
            : 'No sets were checked off, so this workout does not count toward your stats or the Leaderboard.'}
        </Text>
        <Button label="Back to the workout" variant="primary" testID="stats-back-to-workout" onPress={onBack} />
        {areaHidden('finishCloseEmpty') ? null : (
          <Button label="Close without saving" variant="secondary" testID="stats-close-empty" onPress={onClose} />
        )}
      </Card>
      <Button label="Done" variant="primary" testID="stats-done-empty" onPress={onClose} />
    </>
  );
}

/**
 * Shown only when Stats opens from Finish (GYM-76): note, Save as a workout, Share. The note (GYM-336) and Share
 * (GYM-337) are hidden for now, which leaves Save as a workout, and then the card needs no title of its own.
 */
export function FinishUpCard({
  note,
  share,
  onNote,
  onShare,
  save,
  onShareNow,
  shareMessage,
}: {
  note: string;
  share: boolean;
  onNote: (text: string) => void;
  onShare: (next: boolean) => void;
  /** The Save as a workout block (the name box and the button). */
  save: React.ReactNode;
  /** Share this workout through the share sheet (GYM-253). */
  onShareNow: () => void;
  shareMessage: string;
}) {
  const showNote = !areaHidden('finishNote');
  const showShare = !areaHidden('finishShare');
  return (
    <Card testID="stats-finish-up">
      {showNote || showShare ? (
        <Text accessibilityRole="header" style={type.heading}>
          Finish up this workout
        </Text>
      ) : null}
      {showNote ? (
        <>
          <Text style={type.label}>Note about this workout</Text>
          <TextInput
            value={note}
            onChangeText={onNote}
            placeholder="How did it feel?"
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={2000}
            accessibilityLabel="Note about this workout. Only you can see it."
            testID="stats-note"
            style={styles.note}
          />
          <Text style={type.small}>Only you can see this note, even when the workout is shared.</Text>
        </>
      ) : null}
      {/* The slim app (GYM-314) hides Social, so there is no friends' activity to share to. "Share this workout"
          below, which sends a link out of the app, has its own line (GYM-337). One line in src/slim/slim-loop.ts brings the toggle back. */}
      {areaHidden('social') ? null : (
        <Toggle
          label="Share to friends' activity"
          hint="Friends see the exercises and set counts, no weights."
          value={share}
          onChange={onShare}
          testID="stats-share"
        />
      )}
      {save}
      {showShare ? <Button label="Share this workout" variant="secondary" testID="stats-share-now" onPress={onShareNow} /> : null}
      {shareMessage ? (
        <Text accessibilityLiveRegion="polite" role="status" style={styles.shareMessage} testID="stats-share-message">
          {shareMessage}
        </Text>
      ) : null}
    </Card>
  );
}

/** Asks once before a finished workout with checked sets is thrown away (Ryan, 2026-12-21). */
export function DontSaveSheet({ sets, onKeep, onDiscard }: { sets: number; onKeep: () => void; onDiscard: () => void }) {
  return (
    <Sheet title="Don't save this workout?" onClose={onKeep} closeLabel="Keep the workout" closeTestID="dont-save-keep" testID="dont-save-sheet">
      <Text style={type.body} testID="dont-save-text">
        {sets === 0 ? 'What you logged' : sets === 1 ? 'The set you checked off' : `The ${sets} sets you checked off`} will be lost, and this workout {"won't"} count in your stats or history.
      </Text>
      <Button label="Keep the workout" variant="primary" testID="dont-save-keep" onPress={onKeep} />
      <Button label="Don't save it" variant="secondary" testID="dont-save-yes" onPress={onDiscard} />
    </Sheet>
  );
}

export function LeftOffCard({ left, units, onPickUp }: { left: LeftOff; units: Units; onPickUp: () => void }) {
  const last = left.last;
  return (
    <Card testID="stats-left-off">
      <Text accessibilityRole="header" style={type.heading}>
        Where you left off
      </Text>
      <Text style={type.body} testID="stats-left-off-last">
        {last
          ? `Last set: ${last.exercise.name}, ${last.minutes !== undefined ? timeText(last.minutes) : `set ${last.set}, ${last.weight > 0 ? weightText(last.weight, units) : 'bodyweight'} × ${numberText(last.reps)}`}`
          : 'No sets checked off yet.'}
      </Text>
      <Text style={type.small} testID="stats-left-off-next">
        Up next: {left.next.exercise.name}{timedExercise(left.next.exercise) ? '' : `, set ${left.next.set}`}
      </Text>
      <Button label="Pick up where you left off" variant="primary" testID="stats-pick-up" onPress={onPickUp} />
    </Card>
  );
}

/** A Free user's short summary after Finish (GYM-145, GYM-146): no drop-down, slider, charts, table or score. */
export function FreeSummary({
  moved,
  sets,
  time,
  save,
  onBack,
  onDone,
}: {
  moved: string;
  sets: string;
  time: string;
  /** The Save as a workout block (the name box and the button), above Done (GYM-145). */
  save: React.ReactNode;
  onBack: () => void;
  onDone: () => void;
}) {
  return (
    <Card testID="stats-free-summary">
      <Text accessibilityRole="header" style={type.title}>
        Workout done
      </Text>
      <Tiles
        columns={3}
        tiles={[
          { key: 'moved', label: 'Weight moved', value: moved },
          { key: 'sets', label: 'Sets done', value: sets },
          { key: 'time', label: 'Time', value: time },
        ]}
      />
      {save}
      <Button label="Back to the workout" variant="secondary" testID="stats-back-to-workout" onPress={onBack} />
      <Button label="Done" variant="primary" testID="stats-free-done" onPress={onDone} />
    </Card>
  );
}

/** Says what Pro adds, with no numbers (GYM-94). */
export function LockedCard({ title, text, testID, onGoPro }: { title: string; text: string; testID: string; onGoPro: () => void }) {
  return (
    <Card testID={testID}>
      <Text accessibilityRole="header" style={type.heading}>
        {title}
      </Text>
      <Text style={type.small}>{text}</Text>
      <Button label="Go Pro" variant="primary" testID={`${testID}-go-pro`} onPress={onGoPro} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    flexGrow: 1,
    gap: 2,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  tileValue: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.text },
  row: { gap: spacing.xs, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.line },
  cells: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { flexGrow: 1, flexBasis: 90, minWidth: 0, gap: 2 },
  cellValue: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 36, borderTopWidth: 1, borderTopColor: colors.line },
  setHead: { borderTopWidth: 0, minHeight: 24 },
  setNumber: { width: 32 },
  setCell: { flex: 1, minWidth: 0 },
  scoreCell: { flexGrow: 1, flexBasis: 140, minWidth: 0, gap: 2 },
  saveWrap: { gap: spacing.xs },
  savedButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  savedLabel: { fontFamily: fonts.displayBold, fontSize: 21, letterSpacing: 0.4, color: colors.textMuted },
  // White, not orange: orange is kept for things that can be tapped, and these two lines cannot (GYM-253).
  // GYM-255 readability floor: these two read as body text, so never under textSize.body.
  savedMessage: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.text },
  shareMessage: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.text },
  nameInput: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.accent, textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
  recordRow: { gap: 2, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  note: {
    minHeight: 88,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlignVertical: 'top',
  },
});
