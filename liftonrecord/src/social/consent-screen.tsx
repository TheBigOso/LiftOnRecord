/**
 * Screen 8a, Consent (GYM-163, GYM-20, GYM-157, GYM-162, GYM-164).
 * On a phone it fills the screen with no bottom bar; on tablet and computer it is a pop-up and the frame
 * behind it is covered (the shell does that for a 'sheet' screen). The only ways forward are the two
 * equal buttons, and both open Social. There is no Close button.
 *
 * Which screen shows comes from the address: /consent is contacts, /consent?kind=facebook and
 * /consent?kind=google are the other two, and /consent?kind=share is Share with friends (first friend added). Only the contacts wording is approved (GYM-163). The Facebook
 * lines are GYM-20's, without headings, because Ryan has not given the heading words. The Google lines
 * follow the Facebook ones and are a stand-in: no ticket gives them yet.
 */

import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useGoBack, useGoTo } from '@/shell/navigate';
import { useBackTarget } from '@/shell/trail';
import { screens } from '@/shell/routes';

import { allowFinder, declineFinder, type ConsentKind } from './store';
import { SmallButton } from './ui';

type Wording = {
  title: string;
  lines: { heading?: string; text: string }[];
  allow: string;
  footer?: string;
};

type ScreenKind = ConsentKind | 'share';

const wording: Record<ScreenKind, Wording> = {
  contacts: {
    title: 'Find friends from your contacts',
    lines: [
      { heading: 'Only matches', text: 'We check which of your contacts already use Lift On Record.' },
      { heading: 'Nothing uploaded', text: 'Your contacts are scrambled on your phone first. We never upload or keep your contact list.' },
      { heading: 'You stay in control', text: 'Nobody is added or messaged unless you tap.' },
    ],
    allow: 'Allow contacts',
    footer: 'Change this anytime in Profile, under Privacy.',
  },
  facebook: {
    title: 'Find friends from Facebook',
    lines: [
      { text: 'We see which of your Facebook friends also use Lift On Record.' },
      { text: 'We never post to Facebook or message your friends.' },
      { text: 'You can turn this off anytime in Profile, under Privacy.' },
    ],
    allow: 'Connect Facebook',
    // Fourth line under the buttons (Ryan, 2026-12-07).
    footer: 'You can turn this off any time in Profile.',
  },
  google: {
    title: 'Find friends from Google',
    lines: [
      { text: 'We see which of your Google contacts already use Lift On Record.' },
      { text: 'We never upload or keep your contact list, and never message anyone.' },
      { text: 'You can turn this off anytime in Profile, under Privacy.' },
    ],
    allow: 'Connect Google',
  },
  // Shown once, the first time a friend is added. Headings from Ryan, 2026-12-07; lines from GYM-20.
  share: {
    title: 'Share with friends',
    lines: [
      {
        heading: 'What friends see',
        text: 'Everything is private until you turn it on. Pick exactly what friends can see: workouts, stats, body weight, progress photos, leaderboards.',
      },
      { heading: 'You can change this', text: 'Change it anytime in Profile, under Privacy.' },
    ],
    allow: 'Choose what to share',
  },
};

const notNowLabel: Record<ScreenKind, string> = {
  contacts: 'Not now',
  facebook: 'Not now',
  google: 'Not now',
  share: 'Keep everything private',
};

function kindFrom(value: string | string[] | undefined): ScreenKind {
  const text = Array.isArray(value) ? value[0] : value;
  return text === 'facebook' || text === 'google' || text === 'share' ? text : 'contacts';
}

export function ConsentScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind = kindFrom(params.kind);
  const words = wording[kind];
  const size = useScreenSize();
  const phone = size === 'phone';
  const insets = useSafeAreaInsets();
  const goTo = useGoTo();
  const goBack = useGoBack();
  // Back to the screen the consent was opened from: Social, or Profile's Contacts switch (GYM-248). Social on a fresh load.
  const back = useBackTarget(screens.consent) ?? screens.consent.back;

  const allow = () => {
    // Choose what to share opens Profile at "What friends can see", every switch still off (GYM-20).
    if (kind === 'share') {
      goTo(`${screens.profile.path}?part=privacy`);
      return;
    }
    allowFinder(kind);
    goBack(back.path);
  };
  const notNow = () => {
    // Keep everything private: every switch stays off and the person is back where they came from.
    if (kind !== 'share') declineFinder(kind);
    goBack(back.path);
  };

  return (
    <View
      style={[styles.area, phone ? { paddingTop: insets.top, paddingBottom: insets.bottom } : styles.areaWide]}
      testID={`screen-${screens.consent.number}`}>
      <View style={[styles.sheet, phone ? styles.sheetPhone : styles.sheetWide]} testID={`consent-${kind}`} aria-modal role="dialog" aria-label={words.title}>
        <ScrollView contentContainerStyle={[styles.body, phone && styles.bodyPhone]}>
          <Text accessibilityRole="header" style={type.title} testID="consent-title">
            {words.title}
          </Text>
          {words.lines.map((line) => (
            <View key={line.text} style={styles.line}>
              {line.heading ? (
                <Text accessibilityRole="header" aria-level={3} style={styles.heading}>
                  {line.heading}
                </Text>
              ) : null}
              <Text style={type.body}>{line.text}</Text>
            </View>
          ))}
          <View style={styles.buttons}>
            <SmallButton label={words.allow} variant="primary" testID="consent-allow" onPress={allow} style={styles.button} lines={2} />
            <SmallButton label={notNowLabel[kind]} testID="consent-not-now" onPress={notNow} style={styles.button} lines={2} />
          </View>
          {words.footer ? (
            <Text style={type.small} testID="consent-footer">
              {words.footer}
            </Text>
          ) : null}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, backgroundColor: colors.background },
  areaWide: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { width: '100%', backgroundColor: colors.background },
  sheetPhone: { flex: 1 },
  sheetWide: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 'auto',
    maxWidth: 560,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
  },
  body: { padding: spacing.xl, gap: spacing.lg },
  bodyPhone: { padding: spacing.lg },
  line: { gap: spacing.xs },
  heading: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  // Two buttons of the same size, side by side (GYM-20, GYM-163).
  buttons: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  button: { flex: 1, flexBasis: 0, minHeight: 52 },
});
