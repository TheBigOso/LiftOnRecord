/**
 * The Pro ends card on Home (GYM-199, GYM-117): only in the last 14 days of a cancelled Pro.
 * It sits at the bottom of Home and never covers or pushes anything.
 * Keep Pro opens the app store or web billing to turn renewal back on; it does not open the Go Pro page.
 * Billing is not connected yet, so a line says where it will go.
 * Server build (server wave 2): the days left come from the entitlements row (plan-store refreshPlanFacts puts
 * them in the session), and Keep Pro opens the billing store's subscription page when the store is known.
 */

import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';
import { refreshPlanFacts, usePlanState } from '@/plan/plan-store';
import { manageSubscriptionUrl } from '@/plan/purchases';
import { serverBuild } from '@/server/gate';
import { areaHidden } from '@/slim/slim-loop';
import { useSession } from '@/state/session';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "14 January" for the day Pro ends. */
export function endDateText(daysLeft: number, from = new Date()): string {
  const end = new Date(from.getFullYear(), from.getMonth(), from.getDate() + daysLeft);
  return `${end.getDate()} ${months[end.getMonth()]}`;
}

/** The Pro ends line, shared by Home and Profile. On the last day (0 days left) it reads "Pro ends today." */
export function proEndsLine(daysLeft: number): string {
  if (daysLeft <= 0) return 'Pro ends today.';
  return `Pro ends on ${endDateText(daysLeft)}. ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left.`;
}

export function ProEndsCard() {
  const session = useSession();
  const plan = usePlanState();
  const [note, setNote] = useState(false);
  // Server build: read the plan once Home shows. Does nothing with the switch off.
  useEffect(() => {
    void refreshPlanFacts();
  }, []);
  const keepPro = () => {
    const url = serverBuild ? manageSubscriptionUrl(plan.store) : null;
    if (url) Linking.openURL(url).catch(() => setNote(true));
    else setNote(true);
  };
  const left = session.proEndsInDays;
  // The slim app (GYM-314): the Pro card is off Home. Nothing is deleted; one line in src/slim/slim-loop.ts brings it back.
  if (areaHidden('pro')) return null;
  if (session.plan !== 'pro' || left === null) return null;
  return (
    <View style={styles.card} testID="pro-ends-card">
      <Text accessibilityRole="header" style={type.heading} testID="pro-ends-text">
        {proEndsLine(left)}
      </Text>
      <Button label="Keep Pro" variant="secondary" testID="keep-pro" onPress={keepPro} />
      {note ? (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={type.small} testID="keep-pro-note">
          This will open the app store or billing page to turn renewal back on. Billing is not connected yet.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
});
