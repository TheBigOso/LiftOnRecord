/**
 * Screen 9, Profile (GYM-66 and the tickets it cites). Where the person edits their name, private details,
 * body numbers and progress photos, chooses what friends and the world can see, and manages sign-in.
 * Phone and tablet: one column. Computer: two columns.
 */

import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { TypingScrollView } from '@/components/typing-scroll-view';
import { spacing } from '@/constants/theme';
import { useInert } from '@/hooks/use-inert';
import { useScreenSize } from '@/hooks/use-screen-size';
import { open } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { areaHidden, hiddenAreaForPath } from '@/slim/slim-loop';
import { WorkoutSettingsSavedNote } from '@/workout-settings/saved-note';

import { BodyCard } from './body-card';
import { DetailsCard } from './details-card';
import { NameCard } from './name-card';
import { PhotosCard } from './photos-card';
import { QrSheet } from './qr-sheet';
import { NoticesCard, SettingsCard, SignInCard, SuggestionsCard } from './settings-card';
import { DeleteAccountCard } from './delete-account-card';
import { SecurityCard } from './security-card';
import { ContactsCard, FriendsCard, WorldCard } from './sharing-cards';
import { refreshProfile } from './store';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

export function ProfileScreen() {
  const size = useScreenSize();
  const [qr, setQr] = useState(false);
  const two = size === 'desktop';
  // While the QR sheet is open the page behind it cannot be reached by Tab, taps or screen readers.
  const behind = useInert(qr);
  // /profile?part=privacy (the Menu's Privacy line, Social's "Choose what to share") opens at the privacy part,
  // which starts with "What friends can see". On the web the card is scrolled to the top of the page.
  // /profile?part=settings (the Menu's Settings line, GYM-95, GYM-252) opens at Settings, and
  // /profile?part=suggestions (the suggestion box's "See My suggestions", GYM-16.2) at My suggestions, the same way.
  const { part } = useLocalSearchParams<{ part?: string }>();
  const privacyRef = useRef<ComponentRef<typeof View>>(null);
  const settingsRef = useRef<ComponentRef<typeof View>>(null);
  const suggestionsRef = useRef<ComponentRef<typeof View>>(null);
  // Server on: the profile comes from the server each time the screen opens (no-op with the stand-in).
  useFocusEffect(
    useCallback(() => {
      void refreshProfile();
    }, [])
  );
  useFocusEffect(
    useCallback(() => {
      const target =
        part === 'privacy'
          ? privacyRef
          : part === 'settings'
            ? settingsRef
            : part === 'suggestions'
              ? suggestionsRef
              : null;
      if (!target || Platform.OS !== 'web') return;
      const timer = setTimeout(() => {
        (target.current as unknown as HTMLElement | null)?.scrollIntoView?.({ block: 'start' });
      }, 200);
      return () => clearTimeout(timer);
    }, [part])
  );

  // The slim app (GYM-314, Ryan, 2026-12-19): progress photos are off, and so are the sharing cards, because
  // what they share (friends, the world ranking, contacts) is off with Social and the Leaderboard. Nothing is
  // deleted: one line each in src/slim/slim-loop.ts brings the card and the sharing part back where they were.
  const photosOff = areaHidden('progressPhotos');
  const sharingOff = areaHidden('social');
  const left = (
    <>
      <NameCard onShowQr={() => setQr(true)} />
      <DetailsCard />
      <BodyCard />
      {photosOff ? null : <PhotosCard />}
    </>
  );
  const right = (
    <>
      {sharingOff ? null : (
        <View ref={privacyRef} style={styles.part} testID="profile-privacy-part">
          <FriendsCard />
          <WorldCard />
          <ContactsCard />
        </View>
      )}
      <View ref={settingsRef} testID="profile-settings-part">
        <SettingsCard />
      </View>
      <NoticesCard />
      <SignInCard />
      <SecurityCard />
      <View ref={suggestionsRef} testID="profile-suggestions-part">
        <SuggestionsCard />
      </View>
      <DeleteAccountCard />
    </>
  );

  return (
    <View style={styles.root} testID={`screen-${screens.profile.number}`}>
      <View ref={behind} style={styles.scroll}>
      <TypingScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.body, size !== 'phone' && styles.bodyWide]}
        aria-hidden={qr}
        testID="profile-scroll">
        <WorkoutSettingsSavedNote where={screens.profile.path} />
        {two ? (
          <View style={styles.columns}>
            <View style={styles.column}>{left}</View>
            <View style={styles.column}>{right}</View>
          </View>
        ) : (
          <View style={[styles.column, styles.single]}>
            {left}
            {right}
          </View>
        )}
        {testBuild ? (
          <View style={styles.testButtons}>
            {/* Test builds only. The slim app (GYM-314) hides Progress photos and the Developer panel, so their
                buttons go too: a hidden screen must not be reachable by any control, in any build. */}
            {(['progressPhotos', 'workoutSettings', 'developer'] as const)
              .filter((key) => !hiddenAreaForPath(screens[key].path))
              .map((key) => (
              <PlaceholderButton
                key={key}
                label={`Open ${screens[key].number} ${screens[key].name}`}
                testID={`open-${screens[key].number}`}
                onPress={() => open(screens[key].path)}
              />
            ))}
          </View>
        ) : null}
      </TypingScrollView>
      </View>
      {qr ? <QrSheet onClose={() => setQr(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: 120, gap: spacing.lg },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg, width: '100%', maxWidth: 1200 },
  column: { flex: 1, minWidth: 0, gap: spacing.lg },
  single: { width: '100%', maxWidth: 720 },
  part: { gap: spacing.lg },
  testButtons: { gap: spacing.sm, maxWidth: 720 },
});
