/**
 * The dashed Test only box on Sign in (GYM-93). It is loaded only in test builds, from sign-in.tsx,
 * so a production build does not contain this file at all.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { radius, spacing, type } from '@/constants/theme';

export function TestBox({
  onNewSession,
  onCurrentSession,
  onWrongPassword,
  onNotConfirmed,
  onCheckEmail,
}: {
  onNewSession: () => void;
  onCurrentSession: () => void;
  /** Shows what a wrong email or password looks like, with the email and password typed above (GYM-108). */
  onWrongPassword?: () => void;
  /** Shows what an email that was never confirmed looks like on sign in, with its resend button (GYM-316). */
  onNotConfirmed?: () => void;
  /** Opens Check your email for the address typed above, with no account made (GYM-317). */
  onCheckEmail?: () => void;
}) {
  return (
    <View style={styles.box} testID="test-box">
      <Text style={type.bodyBold}>Test only: removed before release</Text>
      <Text style={type.small}>These skip the ad and open Home. Real users always return to where they were.</Text>
      <Button label="Sign in, new session (test only)" variant="test" testID="test-new-session" onPress={onNewSession} />
      <Button label="Sign in, current session (test only)" variant="test" testID="test-current-session" onPress={onCurrentSession} />
      <Text style={type.small}>New session: no workout in progress. Current session: back in your workout.</Text>
      {onWrongPassword ? (
        <>
          <Button label="Sign in with a wrong password (test only)" variant="test" testID="test-wrong-password" onPress={onWrongPassword} />
          <Text style={type.small}>Wrong password: shows the message for a wrong email or password, as the server would.</Text>
        </>
      ) : null}
      {onNotConfirmed ? (
        <>
          <Button
            label="Sign in with an unconfirmed email (test only)"
            variant="test"
            testID="test-not-confirmed"
            onPress={onNotConfirmed}
          />
          <Text style={type.small}>
            Unconfirmed: shows the message the server gives when the email was never confirmed, with the button
            that sends the confirmation again.
          </Text>
        </>
      ) : null}
      {onCheckEmail ? (
        <>
          <Button label="Check your email screen (test only)" variant="test" testID="test-check-email" onPress={onCheckEmail} />
          <Text style={type.small}>Check your email: the screen a new account lands on, for the address typed above.</Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: spacing.sm,
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#5A5A5A',
  },
});
