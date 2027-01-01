/**
 * Export and Import on the Workout history page (GYM-429, GYM-430, asked for by Ryan on 2026-12-30). Export writes every
 * finished workout on this device to a file. Import reads one back, shows what it found, and adds only what is new.
 * Everything happens on the device; nothing is sent anywhere.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { TextField } from '@/components/text-field';
import { colors, fonts, spacing, type } from '@/constants/theme';
import { cardStyle } from '@/home/day-workouts';
import { search } from '@/home/search';
import { exerciseById } from '@/pick/library';
import { Choice, Message } from '@/profile/ui';
import { addImported } from '@/save/saved-loop';
import { useSession } from '@/state/session';
import { getTodayWorkout, useTodayWorkout } from '@/state/today-workout';

import { canSave, pickFile, saveFile, saveLabel, shareFile, shareLabel } from './device';
import { findExercise } from './find-exercise';
import { formatOf, formats, makeFile, readFile, type Format } from './formats';
import { FileTrouble } from './json-file';
import { checkFile, planImport, type Checked, type LibraryExercise, type Plan, type Unknown } from './layout';

type Said = { text: string; warn?: boolean };

const count = (value: number, one: string) => `${value.toLocaleString('en-US')} ${one}${value === 1 ? '' : 's'}`;
const dayName = (at: number) => new Date(at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

/** How many things wrong with a file are listed; the rest are counted. */
const mostListed = 8;

const exportHints: Record<Format, string> = {
  json: 'Best as a backup you can import again.',
  xml: 'For other programs. You can import it again.',
  excel: 'Opens in Excel and Google Sheets. You can import it again.',
};

const importHints: Record<Format, string> = {
  json: 'A JSON file exported from LiftOnRecord.',
  xml: 'An XML file exported from LiftOnRecord.',
  excel:
    'A file exported from LiftOnRecord, or your own. Its first row needs these columns: Date, Start time, Finish time, Exercise, Sets, Reps and Weight. Weights are pounds unless a Unit column says kg.',
};

export function HistoryFiles() {
  const [open, setOpen] = useState<'export' | 'import' | null>(null);
  // With the server on, the history lives in the account and not on this device, so a file made here would miss some.
  if (process.env.EXPO_PUBLIC_USE_SERVER === '1') return null;
  const toggle = (part: 'export' | 'import') => setOpen((was) => (was === part ? null : part));
  return (
    <View style={styles.all} testID="history-files">
      <View style={styles.row}>
        <Button label="Export" testID="history-export" style={styles.half} onPress={() => toggle('export')} />
        <Button label="Import" testID="history-import" style={styles.half} onPress={() => toggle('import')} />
      </View>
      {open === 'export' ? <ExportPanel onClose={() => setOpen(null)} /> : null}
      {open === 'import' ? <ImportPanel onClose={() => setOpen(null)} /> : null}
    </View>
  );
}

function ExportPanel({ onClose }: { onClose: () => void }) {
  const session = useSession();
  const { finished, units } = useTodayWorkout();
  const [format, setFormat] = useState<Format>('json');
  const [said, setSaid] = useState<Said | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async (how: typeof saveFile) => {
    if (busy) return;
    setBusy(true);
    setSaid(null);
    try {
      const file = makeFile(finished, units, format, session.profileName, new Date());
      const done = await how(file);
      if (done) setSaid({ text: done });
    } catch (problem) {
      console.warn('The history could not be exported', problem);
      setSaid({ text: 'The file couldn’t be made. Check that the phone has free space, or try another folder.', warn: true });
    }
    setBusy(false);
  };

  return (
    <View style={styles.card} testID="export-panel">
      <Text accessibilityRole="header" style={styles.title}>
        Export history
      </Text>
      {session.history.length > 0 ? (
        // A build without the server fills History with example workouts; they are not the person's own (GYM-86).
        <Text style={type.small} testID="export-examples">
          The example workouts this test version shows are not exported.
        </Text>
      ) : null}
      {finished.length === 0 ? (
        <Text style={type.body} testID="export-empty">
          There are no finished workouts to export yet.
        </Text>
      ) : (
        <>
          <Text style={type.body} testID="export-count">
            {count(finished.length, 'workout')} on this device.
          </Text>
          <Choice label="File format" options={formats} value={format} onChange={(next) => { setFormat(next); setSaid(null); }} testID="export-format" />
          <Text style={type.small}>{exportHints[format]}</Text>
          {canSave ? <Button label={saveLabel} variant="primary" testID="export-save" disabled={busy} onPress={() => void send(saveFile)} /> : null}
          {shareLabel ? <Button label={shareLabel} variant={canSave ? 'secondary' : 'primary'} testID="export-share" disabled={busy} onPress={() => void send(shareFile)} /> : null}
        </>
      )}
      <Message text={said?.text ?? ''} tone={said?.warn ? 'warn' : 'info'} testID="export-message" />
      <TextLink label="Close" testID="export-close" onPress={onClose} />
    </View>
  );
}

function ImportPanel({ onClose }: { onClose: () => void }) {
  const { finished } = useTodayWorkout();
  const [format, setFormat] = useState<Format>('json');
  const [read, setRead] = useState<{ checked: Checked; other: Format | null } | null>(null);
  const [picked, setPicked] = useState<Record<string, LibraryExercise>>({});
  const [said, setSaid] = useState<Said | null>(null);
  const [busy, setBusy] = useState(false);
  const plan = read ? planImport(read.checked.workouts, finished, findExercise, picked) : null;

  const startOver = () => {
    setRead(null);
    setPicked({});
  };

  const choose = async () => {
    if (busy) return;
    setBusy(true);
    setSaid(null);
    startOver();
    try {
      const bytes = await pickFile(format);
      if (bytes) {
        const file = readFile(bytes);
        if (file.workouts.length === 0) throw new FileTrouble('There are no workouts in this file.');
        setRead({ checked: checkFile(file.workouts, Date.now()), other: file.format === format ? null : file.format });
      }
    } catch (problem) {
      if (!(problem instanceof FileTrouble)) console.warn('The file could not be read', problem);
      setSaid({ text: problem instanceof FileTrouble ? problem.message : 'This file couldn’t be opened.', warn: true });
    }
    setBusy(false);
  };

  const add = async () => {
    if (busy || !read) return;
    setBusy(true);
    // Worked out again at the tap: a workout may have been finished while the summary was open.
    const { add: workouts } = planImport(read.checked.workouts, getTodayWorkout().finished, findExercise, picked);
    const answer = await addImported(workouts);
    if (answer === 'ok') {
      startOver();
      setSaid({ text: `${count(workouts.length, 'workout')} imported. They’re in History, Stats and the calendar on Home.` });
    } else {
      setSaid({
        text: answer === 'full' ? 'Nothing was imported: there isn’t enough free space on this device. Your history is unchanged.' : 'Nothing was imported: it couldn’t be saved on this device. Your history is unchanged.',
        warn: true,
      });
    }
    setBusy(false);
  };

  return (
    <View style={styles.card} testID="import-panel">
      <Text accessibilityRole="header" style={styles.title}>
        Import history
      </Text>
      {read && plan ? (
        <Summary
          checked={read.checked}
          other={read.other}
          plan={plan}
          picked={picked}
          busy={busy}
          onPick={(key, exercise) => setPicked((was) => {
            const next = { ...was };
            if (exercise) next[key] = exercise;
            else delete next[key];
            return next;
          })}
          onAdd={() => void add()}
          onCancel={() => { startOver(); setSaid(null); }}
        />
      ) : (
        <>
          <Text style={type.body}>Adds workouts from a file. Nothing already in the app is changed.</Text>
          <Choice label="File format" options={formats} value={format} onChange={(next) => { setFormat(next); setSaid(null); }} testID="import-format" />
          <Text style={type.small} testID="import-hint">
            {importHints[format]}
          </Text>
          <Button label="Choose a file" variant="primary" testID="import-choose" disabled={busy} onPress={() => void choose()} />
        </>
      )}
      <Message text={said?.text ?? ''} tone={said?.warn ? 'warn' : 'info'} testID="import-message" />
      {read ? null : <TextLink label="Close" testID="import-close" onPress={onClose} />}
    </View>
  );
}

function Summary({
  checked,
  other,
  plan,
  picked,
  busy,
  onPick,
  onAdd,
  onCancel,
}: {
  checked: Checked;
  other: Format | null;
  plan: Plan;
  picked: Record<string, LibraryExercise>;
  busy: boolean;
  onPick: (key: string, exercise: LibraryExercise | null) => void;
  onAdd: () => void;
  onCancel: () => void;
}) {
  const times = checked.workouts.map((workout) => workout.finishedAt);
  const [first, last] = [Math.min(...times), Math.max(...times)];
  const lines = [
    other ? `This is ${other === 'excel' ? 'an Excel' : other === 'xml' ? 'an XML' : 'a JSON'} file, so it was read as ${formatOf(other).label}.` : '',
    times.length > 0 ? `Found ${count(times.length, 'workout')}, ${dayName(first) === dayName(last) ? dayName(first) : `${dayName(first)} to ${dayName(last)}`}.` : '',
    times.length > 0 ? `${count(plan.add.length, 'new workout')}, ${count(plan.sets, 'set')}${plan.times > 0 ? `, ${count(plan.times, 'time')} in minutes` : ''}.` : '',
    plan.already > 0 ? `${count(plan.already, 'workout')} already in the app, skipped.` : '',
    plan.empty > 0 ? `${count(plan.empty, 'workout')} left out: none of the exercises were found.` : '',
    plan.units.length > 0 ? `Weights are in ${plan.units.map((unit) => (unit === 'lb' ? 'pounds' : 'kilos')).join(' and ')}.` : '',
  ].filter(Boolean);
  const { problems, heldBack } = checked;
  return (
    <View style={styles.summary} testID="import-summary">
      {lines.map((line) => (
        <Text key={line} style={type.body}>
          {line}
        </Text>
      ))}
      {plan.unknown.length > 0 ? (
        <View style={styles.part} testID="import-unknown">
          <Text style={styles.subhead}>{plan.unknown.length === 1 ? 'One exercise isn’t in the app’s list' : `${plan.unknown.length} exercises aren’t in the app’s list`}</Text>
          <Text style={type.small}>Pick the right one for each. Any you don’t pick are left out.</Text>
          {plan.unknown.map((item, at) => (
            <UnknownRow key={item.key} item={item} at={at} exercise={picked[item.key]} onPick={(exercise) => onPick(item.key, exercise)} />
          ))}
        </View>
      ) : null}
      {problems.length > 0 ? (
        <View style={styles.part} testID="import-problems">
          <Text style={styles.subhead}>{count(heldBack, 'workout')} can’t be imported</Text>
          {problems.slice(0, mostListed).map((problem, at) => (
            <Text key={at} style={type.small}>
              {problem.where}: {problem.why}
            </Text>
          ))}
          {problems.length > mostListed ? <Text style={type.small}>And {problems.length - mostListed} more.</Text> : null}
        </View>
      ) : null}
      <Button
        label={plan.add.length > 0 ? `Import ${count(plan.add.length, 'workout')}` : 'Nothing new to import'}
        variant="primary"
        testID="import-add"
        disabled={busy || plan.add.length === 0}
        onPress={onAdd}
      />
      <Button label="Cancel" testID="import-cancel" disabled={busy} onPress={onCancel} />
    </View>
  );
}

/** A name that isn't in the library, and the search to pick the exercise it means. */
function UnknownRow({ item, at, exercise, onPick }: { item: Unknown; at: number; exercise?: LibraryExercise; onPick: (exercise: LibraryExercise | null) => void }) {
  const [typed, setTyped] = useState<string | null>(null);
  const found = typed === null ? [] : search(typed).exercises.slice(0, 5);
  return (
    <View style={styles.unknown} testID={`import-unknown-${at}`}>
      <Text style={type.bodyBold}>
        {item.name} ({count(item.sets, 'set')})
      </Text>
      <Text style={type.small} testID={`import-unknown-${at}-now`}>
        {exercise ? `Imports as ${exercise.name}` : 'Left out'}
      </Text>
      {typed === null ? (
        <View style={styles.row}>
          <TextLink label={exercise ? 'Change' : 'Pick exercise'} testID={`import-unknown-${at}-pick`} onPress={() => setTyped(item.name)} />
          {exercise ? <TextLink label="Leave out" testID={`import-unknown-${at}-skip`} onPress={() => onPick(null)} /> : null}
        </View>
      ) : (
        <>
          <TextField label="Search exercises" value={typed} onChangeText={setTyped} autoCorrect={false} testID={`import-unknown-${at}-search`} />
          {found.map((result) => (
            <Button
              key={result.id}
              label={result.name}
              lines={2}
              testID={`import-unknown-${at}-result-${result.id}`}
              onPress={() => {
                const chosen = exerciseById(result.id);
                if (chosen) onPick(chosen);
                setTyped(null);
              }}
            />
          ))}
          {typed.trim() && found.length === 0 ? <Text style={type.small}>Nothing found. Try fewer words.</Text> : null}
          <TextLink label="Close search" testID={`import-unknown-${at}-close`} onPress={() => setTyped(null)} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  card: { ...cardStyle, padding: spacing.lg, gap: spacing.md },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  subhead: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  summary: { gap: spacing.md },
  part: { gap: spacing.sm },
  unknown: { gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.sm },
});
