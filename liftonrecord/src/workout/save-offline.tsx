/**
 * Save for offline (GYM-241): downloads the 3D animations of today's picked exercises ahead of time, for gyms with no
 * signal (Ryan's plan). Shown only in builds that download models (server builds); test builds bundle them, so
 * there is nothing to save. Exercises without a model yet are skipped.
 */

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { sizeText } from '@/exercises/model-core';
import { models, saveForOffline, useDownloads } from '@/exercises/model-source';
import { modelFor } from '@/exercises/top50';

import { Section } from './ui';

export function SaveOffline({ ids }: { ids: string[] }) {
  const downloads = useDownloads();
  const withModel = ids.filter((id) => modelFor(id));
  const [left, setLeft] = useState<{ key: string; ids: string[] } | null>(null);
  const key = `${withModel.join(',')}|${downloads.usage?.count ?? -1}|${downloads.saving ? 1 : 0}`;

  // Which of today's exercises still need a download; checked again after each save or clear.
  useEffect(() => {
    let live = true;
    models.notSaved(withModel).then((list) => live && setLeft({ key, ids: list }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key holds the list and the saved count
  }, [key]);

  if (!models.downloads || withModel.length === 0) return null;
  const saving = downloads.saving;
  const missing = left?.key === key ? left.ids : null;
  const off = Boolean(saving) || missing === null || missing.length === 0;
  const percent = saving && saving.bytes > 0 ? Math.min(100, Math.floor((saving.received / saving.bytes) * 100)) : 0;
  const line = saving
    ? `Saving ${Math.min(saving.done + 1, saving.total)} of ${saving.total}, ${percent}% of ${sizeText(saving.bytes)}`
    : missing === null
      ? 'Checking what is saved on this device'
      : missing.length === 0
        ? `All ${withModel.length} of today's 3D animations are saved. They play with no signal.`
        : `${withModel.length - missing.length} of ${withModel.length} of today's 3D animations are saved on this device.`;
  return (
    <Section title="Save for offline" testID="save-offline">
      <Text style={type.body}>For a gym with no signal: save today&apos;s exercises now, while you are online.</Text>
      <Text style={type.small} testID="save-offline-line" accessibilityLiveRegion="polite">
        {line}
      </Text>
      {saving ? (
        <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.fill, { width: `${saving.total > 0 ? ((saving.done + percent / 100) / saving.total) * 100 : 0}%` }]} />
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save today's exercises for offline use"
        accessibilityState={{ disabled: off }}
        disabled={off}
        testID="save-offline-button"
        onPress={() => void saveForOffline(withModel)}
        style={({ pressed }) => [styles.button, off && styles.off, pressed && styles.pressed]}>
        <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save for offline'}</Text>
      </Pressable>
      {downloads.noteFor === 'save' && downloads.note ? (
        <Text style={[type.small, downloads.noteTone === 'warn' && styles.warn]} testID="save-offline-note" accessibilityLiveRegion="polite">
          {downloads.note}
        </Text>
      ) : null}
    </Section>
  );
}

const styles = StyleSheet.create({
  bar: { height: 6, borderRadius: radius.full, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.accent },
  warn: { color: '#FFA35C' },
  button: {
    minHeight: touchTarget,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  off: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
