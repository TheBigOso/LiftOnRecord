/**
 * Screen 8, Social (GYM-20, GYM-67, GYM-98, GYM-153, GYM-158 to GYM-162, GYM-204, GYM-205).
 * Friends' activity with kudos, one card that opens the Leaderboard, the Coaches card (coming soon, GYM-310) and the
 * Find friends card.
 * Challenges are not in the first build (GYM-153): no card, no button, no jump link.
 * Phone: one column with the Activity jump link. Tablet and computer: activity and Find friends side by side
 * when there is room for both.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { open, useGoTo } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';

import { Activity } from './activity';
import { FindFriends } from './find-friends';
import { NoticeBar } from './notice';
import { ContactsNoteSheet, FriendProfileSheet, QrSheet } from './sheets';
import { refreshSocial } from './store';

/** Test-only buttons show in development and in a test build. */
const testButtons = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** Two columns need room for both: under this content width the page stays one column. */
const twoColumnWidth = 760;

type OpenSheet = { kind: 'qr' } | { kind: 'note' } | { kind: 'friend'; id: string } | null;

export function SocialScreen() {
  const size = useScreenSize();
  const phone = size === 'phone';
  const goTo = useGoTo();
  const [width, setWidth] = useState(0);
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const activityTop = useRef(0);
  const twoColumns = !phone && width >= twoColumnWidth;
  // Switch on: friends, requests and the feed are fetched each time Social opens. Switch off: does nothing.
  useFocusEffect(
    useCallback(() => {
      void refreshSocial();
    }, [])
  );

  const openFriend = (id: string) => setSheet({ kind: 'friend', id });
  const close = () => setSheet(null);

  const leaderboard = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open the leaderboard"
      testID="leaderboard-card"
      onPress={() => goTo(screens.leaderboard.path)}
      style={({ pressed }) => [styles.leaderboard, pressed && styles.pressed]}>
      <View style={styles.trophy}>
        <Icon name="trophy" color={colors.accent} />
      </View>
      <View style={styles.leaderboardText}>
        <Text style={type.heading}>Leaderboard</Text>
        <Text style={type.small}>See where you rank with friends and the world.</Text>
      </View>
      <Text style={styles.chevron} aria-hidden>
        {'>'}
      </Text>
    </Pressable>
  );

  // Coaches (Ryan, 2026-12-14, GYM-310): shown as coming soon. It is words only, not a button: it opens nothing,
  // and a screen reader reads "Coaches", the line under it and "Coming soon" in that order.
  const coaches = (
    <View style={styles.coaches} testID="coaches-card">
      <View style={styles.trophy}>
        <Icon name="user" color={colors.accent} />
      </View>
      <View style={styles.leaderboardText}>
        <Text style={type.heading}>Coaches</Text>
        <Text style={type.small}>Real life coaches you can hire.</Text>
      </View>
      <View style={styles.soon} testID="coaches-soon">
        <Text style={styles.soonText}>Coming soon</Text>
      </View>
    </View>
  );

  const activity = (
    <View onLayout={(event) => (activityTop.current = event.nativeEvent.layout.y)}>
      <Activity onOpenFriend={openFriend} />
    </View>
  );

  const findFriends = (
    <FindFriends onOpenFriend={openFriend} onShowQr={() => setSheet({ kind: 'qr' })} onContactsNote={() => setSheet({ kind: 'note' })} />
  );

  return (
    <View style={styles.root} testID={`screen-${screens.social.number}`} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView ref={scroll} contentContainerStyle={[styles.body, !phone && styles.bodyWide]}>
        {phone ? (
          <View style={styles.jumps} accessibilityRole="toolbar" aria-label="Jump to">
            {/* The only jump link in the first build; Challenges is hidden with challenges (GYM-153). */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={"Jump to Friends' activity"}
              aria-current="location"
              testID="jump-activity"
              onPress={() => scroll.current?.scrollTo({ y: Math.max(0, activityTop.current - spacing.md), animated: true })}
              style={({ pressed }) => [styles.jump, pressed && styles.pressed]}>
              <Text style={styles.jumpText}>Activity</Text>
            </Pressable>
          </View>
        ) : null}

        {twoColumns ? (
          <View style={styles.columns}>
            <View style={styles.main}>
              {leaderboard}
              {coaches}
              {activity}
            </View>
            <View style={styles.side}>{findFriends}</View>
          </View>
        ) : (
          <>
            {leaderboard}
            {coaches}
            {activity}
            {findFriends}
          </>
        )}

        {testButtons ? (
          <PlaceholderButton
            label={`Open ${screens.consent.number} ${screens.consent.name}`}
            testID={`open-${screens.consent.number}`}
            onPress={() => open(screens.consent.path)}
          />
        ) : null}
      </ScrollView>

      <NoticeBar />

      {sheet?.kind === 'qr' ? <QrSheet onClose={close} /> : null}
      {sheet?.kind === 'note' ? <ContactsNoteSheet onClose={close} /> : null}
      {sheet?.kind === 'friend' ? <FriendProfileSheet id={sheet.id} onClose={close} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, paddingBottom: 120, gap: spacing.xl, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  bodyWide: { padding: spacing.xl, paddingBottom: 120 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  main: { flex: 3, minWidth: 0, gap: spacing.xl },
  side: { flex: 2, minWidth: 0 },
  jumps: { flexDirection: 'row', gap: spacing.sm },
  jump: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  jumpText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.onAccent },
  leaderboard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 72,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  // The Leaderboard card's shape without its press: Coaches opens nothing yet (GYM-310).
  coaches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 72,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  soon: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  soonText: { ...type.tag },
  trophy: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  leaderboardText: { flex: 1, minWidth: 0, gap: 2 },
  chevron: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.accent },
  pressed: { opacity: 0.7 },
});
