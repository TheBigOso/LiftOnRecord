/**
 * Screen 2, Free plan ad (GYM-74, GYM-82, GYM-98, GYM-111, GYM-112).
 * On the Free plan one short video ad plays after sign in, once a day, then Home opens by itself.
 * Until an ad service is connected (GYM-42) a stand-in box counts down from 12.
 * The screen is skipped, with no wait and no message, for Pro, on a brand new account's first day,
 * when today's ad was already shown, during a workout, and when the ad cannot load.
 * Server build (server wave 2): ad_status() decides whether today's ad plays (blank until it answers; a failed
 * call skips the ad), and record_ad_shown() counts it on every device. The ad itself stays the stand-in box
 * until an ad module is installed (ads.ts).
 */

import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { href, screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { adCopy, adSeconds, homeOpensIn } from './copy';
import { adShownToday, liveOn, markAdShown, serverVideoAdToday, usePlanState } from './plan-store';

// Test and developer builds only (GYM-82.2). In a release build the file is never loaded.
// To make a test build of the web app: EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web
const AdTestSkip: typeof import('./ad-test-skip').AdTestSkip | null =
  __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./ad-test-skip').AdTestSkip
    : null;

export function AdScreen() {
  const session = useSession();
  const plan = usePlanState();
  const insets = useSafeAreaInsets();
  const size = useScreenSize();
  const wide = size !== 'phone';

  // Decided once, when the screen opens: a change made by this screen itself (today's ad shown) must not skip it.
  // Null while the server is asked (server build only); the stand-in decides at once.
  const [skip, setSkip] = useState<boolean | null>(() => {
    if (session.plan === 'pro' || session.noAdsToday || session.workoutInProgress || plan.adFails || adShownToday(plan)) return true;
    return liveOn() ? null : false;
  });
  useEffect(() => {
    if (skip !== null) return;
    let gone = false;
    void serverVideoAdToday().then((show) => {
      if (!gone) setSkip(show !== true);
    });
    return () => {
      gone = true;
    };
  }, [skip]);
  const [left, setLeft] = useState(adSeconds);
  const leaving = useRef(false);

  const leave = useCallback((path: string, countAsShown: false | 'shown' | 'go_pro') => {
    if (leaving.current) return;
    leaving.current = true;
    if (countAsShown) markAdShown(countAsShown);
    router.replace(href(path));
  }, []);

  useEffect(() => {
    if (skip === null) return;
    if (skip) {
      leave(screens.home.path, false);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      const next = Math.max(0, adSeconds - Math.floor((Date.now() - start) / 1000));
      setLeft(next);
      // At 0 Home opens by itself, with no tap (GYM-82).
      if (next === 0) {
        clearInterval(timer);
        leave(screens.home.path, 'shown');
      }
    }, 200);
    return () => clearInterval(timer);
  }, [skip, leave]);

  if (skip !== false) return <View style={styles.root} />;

  const done = (adSeconds - left) / adSeconds;

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]} testID={`screen-${screens.ad.number}`}>
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.column}>
          <View style={styles.topRow}>
            <View style={styles.tag} testID="ad-tag" accessibilityLabel="Ad">
              <Text style={styles.tagText}>{adCopy.tag}</Text>
            </View>
            <Text style={[type.bodyBold, styles.opensIn]} testID="ad-opens-in" accessibilityLabel={`Home opens in ${left} seconds`}>
              {homeOpensIn(left)}
            </Text>
          </View>

          {/* The stand-in box until an ad module is installed (ads.ready, ads.ts). The web always keeps it. */}
          <View style={styles.adBox} testID="ad-box" accessibilityRole="image" accessibilityLabel={adCopy.box}>
            <Text style={[type.title, styles.center]}>{adCopy.box}</Text>
            <Text style={[type.small, styles.center]}>{adCopy.boxNote}</Text>
          </View>

          <View
            style={styles.track}
            testID="ad-progress"
            accessibilityRole="progressbar"
            accessibilityLabel="Ad progress"
            accessibilityValue={{ min: 0, max: adSeconds, now: adSeconds - left }}
            aria-valuenow={adSeconds - left}
            aria-valuemin={0}
            aria-valuemax={adSeconds}>
            <View style={[styles.fill, { width: `${done * 100}%` }]} />
          </View>

          <View style={[styles.countRow, !wide && styles.countRowPhone]}>
            <View style={styles.count} testID="ad-count" accessibilityLabel={`${left} seconds left`}>
              <Text style={styles.countNumber} testID="ad-count-number">
                {left}
              </Text>
              <Text style={type.small}>{left === 1 ? 'second left' : 'seconds left'}</Text>
            </View>
            <Button
              label={adCopy.goPro}
              variant="primary"
              testID="ad-go-pro"
              style={!wide && styles.goProPhone}
              // Stops the countdown, opens Go Pro, and today's ad counts as shown (GYM-112: written at the tap).
              onPress={() => leave(screens.goPro.path, 'go_pro')}
            />
          </View>

          <View style={styles.why} testID="ad-why">
            <Text accessibilityRole="header" style={type.heading}>
              {adCopy.whyTitle}
            </Text>
            <Text style={type.body}>{adCopy.why}</Text>
          </View>

          {AdTestSkip ? <AdTestSkip onSkip={() => leave(screens.home.path, 'shown')} /> : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, flexGrow: 1 },
  bodyWide: { padding: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  column: { width: '100%', maxWidth: 720, gap: spacing.lg },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  tag: { borderRadius: radius.sm, borderWidth: 1, borderColor: colors.textMuted, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.textMuted },
  opensIn: { flexShrink: 1 },
  adBox: {
    aspectRatio: 16 / 9,
    minHeight: 160,
    maxHeight: 400,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  center: { textAlign: 'center' },
  track: { height: 6, borderRadius: radius.full, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  countRowPhone: { flexWrap: 'wrap' },
  count: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, flexGrow: 1 },
  countNumber: { fontFamily: fonts.displayBold, fontSize: 56, lineHeight: 60, color: colors.accent },
  goProPhone: { flexGrow: 1 },
  why: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
});
