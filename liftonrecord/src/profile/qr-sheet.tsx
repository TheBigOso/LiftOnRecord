/**
 * The My QR code sheet (GYM-160). It shows the person's own code with their profile name and number,
 * Make a new code (stops the old one) and Close (back to Profile where they were).
 * STAND-IN: invite links (GYM-20) are not built, so the pattern is drawn from the name and the code
 * version only. It cannot be scanned yet, and the sheet says so.
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useCoverFrame } from '@/shell/frame-cover';
import { useCloseOnPhoneBack } from '@/shell/phone-back';
import { useSession } from '@/state/session';

import { setProfile, useProfile } from './store';
import { Message, SmallButton } from './ui';
import { useDialogFocus } from './use-dialog-focus';

export const CELLS = 21;

/** A repeatable pattern of dark and light squares for a text, with the three corner squares of a QR code. */
export function pattern(seed: string): boolean[] {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const cells: boolean[] = [];
  for (let i = 0; i < CELLS * CELLS; i += 1) {
    hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
    cells.push((hash & 1) === 1);
  }
  const finder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r += 1)
      for (let c = 0; c < 7; c += 1) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[(r0 + r) * CELLS + c0 + c] = edge || core;
      }
  };
  finder(0, 0);
  finder(0, CELLS - 7);
  finder(CELLS - 7, 0);
  return cells;
}

export function QrSheet({ onClose }: { onClose: () => void }) {
  const session = useSession();
  const profile = useProfile();
  const size = useScreenSize();
  const [message, setMessage] = useState('');
  useCoverFrame(true);
  useCloseOnPhoneBack(onClose);
  const dialogRef = useDialogFocus(onClose);
  const cells = pattern(`${session.profileName}:${profile.qrVersion}`);
  const cell = size === 'phone' ? 9 : 10;
  return (
    <View style={[styles.area, size !== 'phone' && styles.areaWide]} testID="qr-sheet">
      <View
        ref={dialogRef}
        accessibilityViewIsModal
        aria-modal
        role="dialog"
        aria-label="My QR code"
        style={[styles.sheet, size !== 'phone' && styles.sheetWide]}>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={[type.title, styles.title]}>
            My QR code
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close and go back to Profile"
            testID="qr-close"
            onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && { opacity: 0.7 }]}>
            <Icon name="close" />
          </Pressable>
        </View>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`QR code for ${session.profileName}, code number ${profile.qrVersion}`}
          style={[styles.code, { width: cell * CELLS + 24, height: cell * CELLS + 24 }]}
          testID="qr-code">
          <View style={[styles.grid, { width: cell * CELLS }]}>
            {cells.map((dark, i) => (
              <View key={i} style={{ width: cell, height: cell, backgroundColor: dark ? '#000000' : '#FFFFFF' }} />
            ))}
          </View>
        </View>
        <Text style={[type.heading, styles.center]} numberOfLines={2} testID="qr-name">
          {session.profileName}
        </Text>
        <Text style={[type.small, styles.center]}>
          A friend scans this to send you a friend request. You still choose whether to accept.
        </Text>
        <Text style={[type.small, styles.center]} testID="qr-stand-in">
          Stand-in code: it cannot be scanned until invite links are built.
        </Text>
        <SmallButton
          label="Make a new code"
          testID="qr-new-code"
          onPress={() => {
            setProfile({ qrVersion: profile.qrVersion + 1 });
            setMessage('New code made. The old code no longer works.');
          }}
        />
        <Message text={message} testID="qr-message" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { ...StyleSheet.absoluteFill, backgroundColor: colors.background, zIndex: 10 },
  areaWide: { backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { flex: 1, padding: spacing.lg, gap: spacing.md, alignItems: 'stretch', backgroundColor: colors.background },
  sheetWide: {
    flex: 0,
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  code: { alignSelf: 'center', padding: 12, backgroundColor: '#FFFFFF', borderRadius: radius.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  center: { textAlign: 'center' },
});
