/**
 * A sheet that opens over Social: the QR code sheet (GYM-160), a friend's profile page (GYM-161)
 * and the contacts note in a web browser (GYM-162). On a phone it fills the screen. On tablet and
 * computer it sits in the middle and everything behind it is covered and dimmed (GYM-130).
 * Escape and the phone's back button close it.
 */

import { type ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { colors, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useRestoreFocus } from '@/hooks/use-restore-focus';
import { useScreenSize } from '@/hooks/use-screen-size';

import { NoticeBar } from './notice';

/** A long profile name with no spaces breaks inside the word instead of pushing the sheet wider. */
const breakAnywhere = (Platform.OS === 'web' ? { overflowWrap: 'anywhere' } : {}) as object;

export function Sheet({
  title,
  onClose,
  closeLabel,
  closeTestID,
  testID,
  children,
}: {
  title: string;
  onClose: () => void;
  closeLabel: string;
  closeTestID: string;
  testID: string;
  children: ReactNode;
}) {
  const size = useScreenSize();
  const insets = useSafeAreaInsets();
  const phone = size === 'phone';
  // Escape closes the Modal; focus goes back to the button that opened the sheet, not the page body.
  useRestoreFocus(true);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View
        style={[styles.area, phone ? { paddingTop: insets.top, paddingBottom: insets.bottom } : styles.areaWide]}
        testID={`${testID}-area`}>
        <View
          accessibilityViewIsModal
          aria-modal
          role="dialog"
          aria-label={title}
          style={[styles.sheet, phone ? styles.sheetPhone : styles.sheetWide]}
          testID={testID}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[type.title, styles.title, breakAnywhere]}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              testID={`${closeTestID}-x`}
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <Icon name="close" />
            </Pressable>
          </View>
          <ScrollView style={!phone && styles.scrollWide} contentContainerStyle={styles.body}>
            {children}
          </ScrollView>
        </View>
        {/* The page behind is covered, so a message from inside the sheet shows on the sheet. */}
        <NoticeBar />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Fills the window: the web Modal's own box gives a flex child no height.
  area: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.background },
  areaWide: { backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { width: '100%', padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  sheetPhone: { flex: 1 },
  sheetWide: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 'auto',
    maxWidth: 560,
    maxHeight: '90%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.7 },
  // In the pop-up the sheet takes its content's height (up to 90% of the window), so the list must not start at 0 high.
  scrollWide: { flexGrow: 0, flexShrink: 1, flexBasis: 'auto' },
  body: { gap: spacing.md, paddingBottom: spacing.sm },
});
