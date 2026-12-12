/**
 * Test-only pieces of the Go Pro page (GYM-75.2 stand-in). Loaded only in test and developer builds,
 * from go-pro-screen.tsx, so a production build does not contain this file at all.
 * No payment is ever taken and no card details are ever asked for: the stand-in purchase only
 * switches the stand-in session to Pro, the way a successful store purchase will.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { radius, spacing, type } from '@/constants/theme';
import { setSession } from '@/state/session';

import { setPlanState, type ProKind } from './plan-store';

/** Added to the stand-in label under the buy button, in test builds only. */
export const standInTestNote = 'In this test build the button switches this account to Pro straight away.';

/** What a successful purchase does (GYM-75): Pro at once, on the chosen plan. */
export function standInPurchase(kind: ProKind) {
  setPlanState({ proKind: kind, renewsAt: 0 });
  // The Menu's plan line reads the plan kind from this store; the session's copy is kept in step for older readers.
  setSession({ plan: 'pro', proPeriod: kind, paidPro: true, proEndsInDays: null });
}

export function FailedPurchaseBox({ onFail }: { onFail: () => void }) {
  return (
    <View style={styles.box} testID="go-pro-test-box">
      <Text style={type.small}>Test only: removed before release.</Text>
      <Button label="Try a failed purchase (test only)" variant="test" testID="go-pro-test-fail" onPress={onFail} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#5A5A5A',
  },
});
