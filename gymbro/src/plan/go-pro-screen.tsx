/**
 * Screen 2a, Go Pro (GYM-75, GYM-94, GYM-112, GYM-113, GYM-114, GYM-116, GYM-117).
 * Free sees Free and Pro side by side, picks Monthly or Yearly (Monthly first) and can go Pro.
 * Pro sees its plan and renewal date, or the end date of a cancelled plan, and never a buy button.
 * Billing is not connected: "Go Pro with this plan" is a labelled stand-in that switches the account
 * to Pro only in test builds and never asks for card details. The back button is drawn by the frame.
 * Server build (server wave 2): once a purchase module is installed (purchases.ts), buying and restoring go
 * through the store and are confirmed by the server before Pro shows; until then the stand-in stays in test
 * builds and other builds say purchases are not set up. Pro's plan and dates come from the entitlements row.
 */

import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useGoTo } from '@/shell/navigate';
import { serverBuild } from '@/server/gate';
import { landingAfterBuying, screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { dayMonthYear, freeCard, lockedSample, proCard, proEndsText, proView } from './copy';
import { proIsFreeForNow } from './everyone-pro';
import { PlanChoice } from './plan-choice';
import { buyPro, canBuyForReal, refreshPlanFacts, renewalDate, restorePro, usePlanState, type ProKind } from './plan-store';
import { manageSubscriptionUrl } from './purchases';

// Test and developer builds only. In a release build the file is never loaded.
const TestTools: typeof import('./go-pro-test-tools') | null =
  __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./go-pro-test-tools')
    : null;

type Message = { text: string; testID: string };

export function GoProScreen() {
  const session = useSession();
  const size = useScreenSize();
  const scroll = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const sideBySide = width >= 760;

  // Every time the page opens it shows from the top, with Monthly chosen and no old message (GYM-75).
  const [chosen, setChosen] = useState<ProKind>('monthly');
  const [message, setMessage] = useState<Message | null>(null);
  const [restoring, setRestoring] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setChosen('monthly');
      setMessage(null);
      scroll.current?.scrollTo({ y: 0, animated: false });
      // Server build: the plan and its dates from the entitlements row. Does nothing with the switch off.
      void refreshPlanFacts();
    }, [])
  );

  return (
    <ScrollView
      ref={scroll}
      style={styles.scroll}
      contentContainerStyle={[styles.body, size !== 'phone' && styles.bodyWide]}
      testID={`screen-${screens.goPro.number}`}>
      <View style={styles.column} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {session.plan === 'pro' ? (
          <ProView />
        ) : (
          <FreeView
            chosen={chosen}
            onChoose={(kind) => {
              setChosen(kind);
              setMessage(null);
            }}
            sideBySide={sideBySide}
            message={message}
            setMessage={setMessage}
            restoring={restoring}
            setRestoring={setRestoring}
            toTop={() => scroll.current?.scrollTo({ y: 0, animated: true })}
          />
        )}
      </View>
    </ScrollView>
  );
}

function FreeView({
  chosen,
  onChoose,
  sideBySide,
  message,
  setMessage,
  restoring,
  setRestoring,
  toTop,
}: {
  chosen: ProKind;
  onChoose: (kind: ProKind) => void;
  sideBySide: boolean;
  message: Message | null;
  setMessage: (message: Message | null) => void;
  restoring: boolean;
  setRestoring: (busy: boolean) => void;
  toTop: () => void;
}) {
  const goTo = useGoTo();
  // Opened from a locked card, the address says where (?from=), and a buyer lands back there (GYM-75).
  const { from } = useLocalSearchParams<{ from?: string }>();
  const restoreTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const [buying, setBuying] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (restoreTimer.current) clearTimeout(restoreTimer.current);
    };
  }, []);
  const landing = () => landingAfterBuying(typeof from === 'string' ? from : undefined);

  const buyForReal = async () => {
    if (buying) return;
    setMessage(null);
    setBuying(true);
    const result = await buyPro(chosen).catch(() => ({ status: 'failed' as const, reason: 'error' }));
    if (!mounted.current) return;
    setBuying(false);
    if (result.status === 'pro') goTo(landing());
    else if (result.status === 'checking') setMessage({ text: proCard.checking, testID: 'go-pro-message' });
    else if (result.status === 'failed') setMessage({ text: proCard.failed, testID: 'go-pro-message' });
    else if (result.status === 'signed-out') setMessage({ text: proCard.signedOut, testID: 'go-pro-message' });
    else if (result.status === 'not-set-up') setMessage({ text: proCard.notSetUp, testID: 'go-pro-message' });
    // Cancelled in the store: nothing changes and nothing needs saying.
  };

  const restoreForReal = async () => {
    setMessage(null);
    setRestoring(true);
    const result = await restorePro().catch(() => ({ status: 'failed' as const, reason: 'error' }));
    if (!mounted.current) return;
    setRestoring(false);
    // Pro: the page turns into the Pro view by itself.
    if (result.status === 'checking') setMessage({ text: proCard.checking, testID: 'go-pro-message' });
    else if (result.status === 'none' || result.status === 'cancelled') setMessage({ text: proCard.restoreNone, testID: 'go-pro-message' });
    else if (result.status === 'failed') setMessage({ text: proCard.failed, testID: 'go-pro-message' });
    else if (result.status === 'signed-out') setMessage({ text: proCard.signedOut, testID: 'go-pro-message' });
    else if (result.status === 'not-set-up') setMessage({ text: proCard.notSetUp, testID: 'go-pro-message' });
  };

  const buy = () => {
    if (canBuyForReal()) {
      void buyForReal();
      return;
    }
    if (TestTools) {
      // Stand-in for a successful store purchase: Pro at once, then back to the locked card's screen, or Home (GYM-75).
      TestTools.standInPurchase(chosen);
      goTo(landing());
      return;
    }
    setMessage({ text: serverBuild ? proCard.notSetUp : proCard.notConnected, testID: 'go-pro-message' });
  };

  const restore = () => {
    if (restoring) return;
    if (canBuyForReal()) {
      void restoreForReal();
      return;
    }
    setMessage(null);
    setRestoring(true);
    // Stand-in for asking the store (GYM-114): there is no store yet, so nothing is ever found.
    restoreTimer.current = setTimeout(() => {
      setRestoring(false);
      setMessage({ text: proCard.restoreNone, testID: 'go-pro-message' });
    }, 900);
  };

  const free = (
    <Card testID="free-card" style={sideBySide && styles.cardSide}>
      <Text accessibilityRole="header" style={type.title}>
        {freeCard.name}
      </Text>
      <Text style={styles.price} testID="free-price">
        {freeCard.price}
      </Text>
      <List items={freeCard.includes} testID="free-list" />
      <View style={styles.grow} />
      <Button label={freeCard.stay} variant="secondary" testID="stay-on-free" onPress={() => goTo(screens.home.path)} />
    </Card>
  );

  const pro = (
    <Card testID="pro-card" highlight style={sideBySide && styles.cardSide}>
      <Text accessibilityRole="header" style={type.title}>
        {proCard.name}
      </Text>
      <Text style={styles.price} testID="pro-price">
        {proCard.price}
      </Text>
      <List items={proCard.includes} testID="pro-list" accent />
      <PlanChoice chosen={chosen} onChoose={onChoose} sideBySide={sideBySide} />
      <Button
        label={buying ? proCard.buying : proCard.buy}
        variant="primary"
        testID="go-pro-buy"
        // While the store is asked, a second tap does nothing (buyForReal checks `buying`).
        onPress={buy}
      />
      <Text style={type.small} testID="go-pro-stand-in">
        {proCard.standIn}
        {TestTools ? ` ${TestTools.standInTestNote}` : ''}
      </Text>
      {message ? (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message} testID={message.testID}>
          {message.text}
        </Text>
      ) : null}
      {/* The busy state sits on the button itself: disabled and aria-busy while the store is asked (GYM-114). */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={restoring ? proCard.restoring : proCard.restore}
        accessibilityState={{ disabled: restoring, busy: restoring }}
        aria-busy={restoring}
        disabled={restoring}
        testID="restore-purchases"
        onPress={restore}
        hitSlop={6}
        style={({ pressed }) => [styles.link, (pressed || restoring) && styles.busy]}>
        <Text style={styles.linkText}>{restoring ? proCard.restoring : proCard.restore}</Text>
      </Pressable>
      <Text style={type.small} testID="cancel-anytime">
        {proCard.cancelAnytime}
      </Text>
      {TestTools ? <TestTools.FailedPurchaseBox onFail={() => setMessage({ text: proCard.failed, testID: 'go-pro-message' })} /> : null}
    </Card>
  );

  return (
    <>
      <Text style={type.body}>Compare Free and Pro. Pick a plan if you want Pro.</Text>
      <View style={[styles.cards, sideBySide && styles.cardsSide]}>
        {free}
        {pro}
      </View>
      <View style={styles.sampleBlock}>
        <Text style={type.label}>{lockedSample.label.toUpperCase()}</Text>
        <Card testID="locked-sample">
          <View style={styles.lockRow}>
            <Icon name="lock" color={colors.accent} />
            <Text accessibilityRole="header" style={[type.heading, styles.flex]}>
              {lockedSample.title}
            </Text>
          </View>
          <Text style={type.body}>{lockedSample.body}</Text>
          {/* Opens this same page, so it goes back to the top. It never starts a purchase. */}
          <Button label={lockedSample.goPro} variant="primary" testID="locked-sample-go-pro" onPress={toTop} />
        </Card>
      </View>
    </>
  );
}

function ProView() {
  const session = useSession();
  const plan = usePlanState();
  const [note, setNote] = useState(false);
  const ends = session.proEndsInDays;
  // Server build: the store that bills the plan has a page to switch plans or turn renewal back on (GYM-116).
  const manage = () => {
    const url = serverBuild ? manageSubscriptionUrl(plan.store) : null;
    if (url) Linking.openURL(url).catch(() => setNote(true));
    else setNote(true);
  };
  // Everyone gets Pro for now and this account did not buy it: no price, no renewal date and no store (GYM-278.3).
  if (proIsFreeForNow(session)) {
    return (
      <>
        <Card testID="pro-view" highlight>
          <Text accessibilityRole="header" style={type.title} testID="pro-view-title">
            {proView.title}
          </Text>
          <Text style={type.bodyBold} testID="pro-view-plan">
            {proView.freeForNow}
          </Text>
        </Card>
        <ProIncludes />
      </>
    );
  }
  return (
    <>
      <Card testID="pro-view" highlight>
        <Text accessibilityRole="header" style={type.title} testID="pro-view-title">
          {proView.title}
        </Text>
        <Text style={type.bodyBold} testID="pro-view-plan">
          {proView.planLine(plan.proKind)}
        </Text>
        {ends !== null ? (
          <Text style={styles.ends} testID="pro-view-ends">
            {proEndsText(ends)}
          </Text>
        ) : (
          <Text style={type.body} testID="pro-view-renews">
            {proView.renews(dayMonthYear(renewalDate(plan)))}
          </Text>
        )}
        <Button label={proView.switchTo(plan.proKind)} variant="secondary" testID="pro-view-switch" onPress={manage} />
        {note ? (
          <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={type.small} testID="pro-view-switch-note">
            {proView.switchNote}
          </Text>
        ) : null}
        <Text style={type.small} testID="cancel-anytime">
          {proCard.cancelAnytime}
        </Text>
      </Card>
      <ProIncludes />
    </>
  );
}

function ProIncludes() {
  return (
    <Card testID="pro-view-list">
      <Text accessibilityRole="header" style={type.heading}>
        Your Pro plan includes
      </Text>
      <List items={proCard.includes} testID="pro-list" accent />
    </Card>
  );
}

function Card({
  children,
  testID,
  highlight,
  style,
}: {
  children: ReactNode;
  testID: string;
  highlight?: boolean;
  style?: false | object;
}) {
  return (
    <View style={[styles.card, highlight && styles.cardHighlight, style]} testID={testID}>
      {children}
    </View>
  );
}

function List({ items, testID, accent }: { items: readonly string[]; testID: string; accent?: boolean }) {
  return (
    <View style={styles.list} testID={testID} accessibilityRole="list">
      {items.map((item) => (
        <View key={item} style={styles.listRow} accessibilityRole="none">
          <Text style={[styles.bullet, accent && { color: colors.accent }]}>{accent ? '✓' : '•'}</Text>
          <Text style={[type.body, styles.flex]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl * 3 },
  bodyWide: { padding: spacing.xl, paddingBottom: spacing.xxl * 2 },
  column: { width: '100%', maxWidth: 960, gap: spacing.xl, alignSelf: 'center' },
  cards: { gap: spacing.lg },
  cardsSide: { flexDirection: 'row', alignItems: 'stretch' },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  cardHighlight: { borderColor: colors.accent, borderWidth: 2 },
  cardSide: { flex: 1, minWidth: 0 },
  grow: { flexGrow: 1 },
  price: { fontFamily: fonts.displaySemiBold, fontSize: 21, color: colors.accent },
  list: { gap: spacing.sm },
  listRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  bullet: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.textMuted, width: 16 },
  flex: { flex: 1, minWidth: 0 },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  busy: { opacity: 0.6 },
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  sampleBlock: { gap: spacing.sm },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ends: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.accent },
});
