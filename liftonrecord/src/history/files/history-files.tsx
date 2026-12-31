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
      </View>
      {open === 'export' ? <ExportPanel onClose={() => setOpen(null)} /> : null}
    </View>
  );
}

function ExportPanel({ onClose }: { onClose: () => void }) {
  const session = useSession();
  const { finished, units } = useTodayWorkout();
  const [format, setFormat] = useState<Format>('json');
  const [said, setSaid] = useState<Said | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async (how: typeof saveFile, done: string) => {
    if (busy) return;
    setBusy(true);
    setSaid(null);
    try {
      const file = makeFile(finished, units, format, session.profileName, new Date());
      if (await how(file)) setSaid({ text: done ? `${done} ${file.name}` : '' });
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
          {canSave ? <Button label={saveLabel} variant="primary" testID="export-save" disabled={busy} onPress={() => void send(saveFile, 'Saved as')} /> : null}
          {shareLabel ? <Button label={shareLabel} variant={canSave ? 'secondary' : 'primary'} testID="export-share" disabled={busy} onPress={() => void send(shareFile, '')} /> : null}
        </>
      )}
      <Message text={said?.text ?? ''} tone={said?.warn ? 'warn' : 'info'} testID="export-message" />
      <TextLink label="Close" testID="export-close" onPress={onClose} />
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
