/**
 * The record message after a checked set (wire diagram screen 5 "Record message after a set", GYM-203, GYM-226).
 * Names the biggest record beaten, with "Plus N more records" that opens the rest. It closes on its own after a few
 * seconds (unless the list is open) or with a tap, and never covers the set logger: it sits above the sets card in
 * the page flow. Shows only in server builds (./records.ts asks the server); with the switch off it never appears.
 */

import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

import { closeRecordMessage, useRecordMessage } from './records';
import { moreLine, recordLine } from './records-text';

/** How long the message stays when nobody taps it. */
export const RECORD_MESSAGE_MS = 8000;

export function RecordMessageBox() {
  const message = useRecordMessage();
  // The key of the message whose list is open, so a new message always starts closed.
  const [openKey, setOpenKey] = useState<number | null>(null);
  const key = message?.key;
  const expanded = key !== undefined && openKey === key;

  useEffect(() => {
    if (key === undefined || expanded) return;
    const timer = setTimeout(closeRecordMessage, RECORD_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [key, expanded]);

  if (!message) return null;
  const [first, ...rest] = message.records;
  const more = moreLine(message.records.length);
  return (
    <View style={styles.box} testID="record-message" accessibilityLiveRegion="polite" role="status">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${recordLine(first)} Close message`}
        testID="record-message-close"
        onPress={closeRecordMessage}
        style={({ pressed }) => [styles.hit, pressed && styles.pressed]}>
        <Text style={styles.headline} testID="record-message-text">
          {recordLine(first)}
        </Text>
      </Pressable>
      {more ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Hide the other records' : `${more}. Show them`}
          accessibilityState={{ expanded }}
          aria-expanded={expanded}
          testID="record-message-more"
          onPress={() => setOpenKey(expanded ? null : (key ?? null))}
          style={({ pressed }) => [styles.hit, pressed && styles.pressed]}>
          <Text style={styles.more}>{expanded ? 'Hide the other records' : more}</Text>
        </Pressable>
      ) : null}
      {expanded ? (
        <View testID="record-message-list" style={styles.list}>
          {rest.map((record, index) => (
            <Text key={index} style={type.small}>
              {recordLine(record)}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  hit: { minHeight: touchTarget, justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  headline: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  more: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accent, textDecorationLine: 'underline' },
  list: { gap: spacing.xs, paddingBottom: spacing.xs },
});
