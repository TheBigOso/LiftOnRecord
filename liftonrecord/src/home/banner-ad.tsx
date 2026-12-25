/**
 * The banner ad on Home (GYM-111, GYM-42, GYM-75, GYM-94): Free plan only.
 * A brand new person's first day has no ads. Remove ads opens the Go Pro page.
 * The ad itself comes from the ad service (GYM-42); a stand-in box shows its place.
 * Server build (server wave 2): ad_status() says whether banners show today (banners off on a new account's
 * first day and for Pro). The box stays a placeholder until an ad module is installed (ads.ts); the web keeps it.
 */

import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TextLink } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { ads } from '@/plan/ads';
import { refreshBannerRule, usePlanState } from '@/plan/plan-store';
import { areaHidden } from '@/slim/slim-loop';
import { useSession } from '@/state/session';

export function BannerAd() {
  const session = useSession();
  const goTo = useGoTo();
  const plan = usePlanState();
  // Server build: learn today's banner rule once Home shows. Does nothing with the switch off.
  useEffect(() => {
    refreshBannerRule();
  }, []);
  // The slim app (GYM-314, Ryan: "no ads"): no banner anywhere. Nothing below is deleted, and one line in
  // src/slim/slim-loop.ts brings the ad back on Home, the Exercise page and Pick exercises together.
  if (areaHidden('ads')) return null;
  if (session.plan === 'pro' || session.noAdsToday || plan.bannersOff) return null;
  return (
    <View style={styles.box} testID="banner-ad">
      <View style={styles.tag}>
        <Text style={styles.tagText}>Ad</Text>
      </View>
      {/* ads.ready is false until an ad module is installed: the placeholder line stays. */}
      <Text style={[type.small, styles.body]}>{ads.ready ? '' : 'An ad shows here.'}</Text>
      <TextLink label="Remove ads" testID="remove-ads" onPress={() => goTo(screens.goPro.path)} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tag: { borderRadius: radius.sm, borderWidth: 1, borderColor: colors.textMuted, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  body: { flex: 1 },
});
