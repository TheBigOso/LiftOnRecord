/**
 * The Menu (screen 13): slides in over the page from the three-bar button,
 * and closes with its Close button, a tap outside or a swipe to the left (GYM-02).
 */

import { router } from 'expo-router';
import type React from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { colors, layout, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useSession } from '@/state/session';
import { MenuSavedNote } from '@/workout-settings/saved-note';

import { MenuLines } from './nav-buttons';
import { useGoTo } from './navigate';
import { href, screens, type ScreenInfo } from './routes';

function closeMenu() {
  if (router.canGoBack()) router.back();
  else router.replace(href(screens.home.path));
}

/** `screen` and `part`: the screen under the Menu, so its own line is the one lit (GYM-252). */
export function MenuOverlay({ screen, part }: { screen?: ScreenInfo; part?: string }) {
  const insets = useSafeAreaInsets();
  const { profileName, goal } = useSession();
  const goTo = useGoTo();
  const closeButton = useRef<React.ComponentRef<typeof View>>(null);
  // A swipe toward the left edge, where the Menu came from, closes it (Ryan, 2026-12-07).
  const swipe = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, g) => g.dx < -12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_event, g) => {
          if (g.dx < -60 || g.vx < -0.5) closeMenu();
        },
      }),
    []
  );
  // On the web the responder system does not see a mouse or pen drag reliably, so a pointer listener on the panel
  // does the same job there. The release is watched on the whole window, so letting go outside the panel still counts.
  const panel = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = panel.current as unknown as HTMLElement | null;
    if (!node) return;
    const onDown = (down: PointerEvent) => {
      const onUp = (up: PointerEvent) => {
        window.removeEventListener('pointerup', onUp, true);
        if (up.clientX - down.clientX < -60 && Math.abs(up.clientY - down.clientY) < 80) closeMenu();
      };
      window.addEventListener('pointerup', onUp, true);
    };
    node.addEventListener('pointerdown', onDown, true);
    return () => node.removeEventListener('pointerdown', onDown, true);
  }, []);

  // On the web: the keyboard starts on Close, and Escape closes the Menu.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    (closeButton.current as unknown as HTMLElement | null)?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} testID="screen-13">
      {/* A tap outside the Menu, or a swipe to the left, closes it (Ryan, 2026-12-07). */}
      <Pressable
        accessible={false}
        focusable={false}
        tabIndex={-1}
        testID="menu-scrim"
        onPress={closeMenu}
        style={styles.scrim}
      />
      <View
        {...swipe.panHandlers}
        ref={panel}
        accessibilityViewIsModal
        style={[
          styles.panel,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md },
        ]}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${profileName}, open Profile`}
            testID="menu-identity"
            onPress={() => goTo(screens.profile.path)}
            style={({ pressed }) => [styles.identity, pressed && styles.pressed]}>
            <Avatar name={profileName} />
            <View style={styles.identityText}>
              <Text numberOfLines={1} style={type.bodyBold}>
                {profileName}
              </Text>
              <Text numberOfLines={1} style={type.small}>
                Focus: {goal}
              </Text>
            </View>
          </Pressable>
          <Pressable
            ref={closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            testID="menu-close"
            onPress={closeMenu}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
            <Icon name="close" />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.lines}>
          <MenuSavedNote where={screens.menu.path} />
          <MenuLines where="menu" screen={screen} part={part} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.scrim },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: layout.menuPanelWidth,
    maxWidth: '88%',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  identity: {
    flex: 1,
    minWidth: 0,
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  identityText: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  lines: { gap: 2 },
  pressed: { opacity: 0.7 },
});
