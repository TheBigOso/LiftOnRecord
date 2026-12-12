/**
 * Profile, Delete account (GYM-208): the Profile button that asks twice, removes the person's data on the server
 * and signs out.
 *
 * Server on: DELETE /v1/account {"confirm": true} (profile/server.ts). The Rust api removes every row, every
 * Storage file and the login in one go; then this device signs out and forgets the profile. The owner account is
 * refused (403 owner_protected) and the person is told in plain words. A Pro person is told first that deleting
 * the account does not stop the store subscription.
 * STAND-IN (switch off): there is no account on a server to delete, so after the two questions nothing is
 * deleted and the card says so.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, type } from '@/constants/theme';
import { proIsFreeForNow } from '@/plan/everyone-pro';
import { useOpenMenuLine } from '@/shell/navigate';
import { menuLines } from '@/shell/routes';
import { useSession } from '@/state/session';

import { liveProfile, resetProfile } from './store';
import { Card, Message, SmallButton } from './ui';

type Step = 'idle' | 'first' | 'second' | 'working';

export const DELETE_STAND_IN = 'Not deleted. This build is not connected to the server, so there is no account to delete yet.';

export function DeleteAccountCard() {
  const session = useSession();
  const openLine = useOpenMenuLine();
  // The subscription warning is only for a Pro that was bought (GYM-278.3).
  const pro = session.plan === 'pro' && !proIsFreeForNow(session);
  const [step, setStep] = useState<Step>('idle');
  const [message, setMessage] = useState<{ text: string; warn: boolean }>({ text: '', warn: false });

  const signOutNow = () => {
    resetProfile();
    const line = menuLines.find((l) => l.signsOut);
    if (line) openLine(line);
  };

  const deleteNow = () => {
    const server = liveProfile();
    if (!server) {
      setStep('idle');
      return setMessage({ text: DELETE_STAND_IN, warn: true });
    }
    setStep('working');
    setMessage({ text: 'Deleting your account...', warn: false });
    void server.deleteAccount().then((result) => {
      setStep('idle');
      if (!result) return setMessage({ text: 'Not deleted. Sign in first.', warn: true });
      if (!result.ok) return setMessage({ text: result.message, warn: true });
      setMessage({ text: 'Your account is deleted.', warn: false });
      signOutNow();
    });
  };

  return (
    <Card title="Delete account" testID="card-delete-account">
      <Text style={type.small}>
        Deletes your account and everything in it: workouts, stats, body weight, photos, friends and settings. You are signed out.
      </Text>
      {step === 'idle' ? (
        <SmallButton
          label="Delete account"
          danger
          testID="delete-account"
          onPress={() => {
            setMessage({ text: '', warn: false });
            setStep('first');
          }}
        />
      ) : null}
      {step === 'first' ? (
        <View style={styles.ask} testID="delete-account-first" role="alertdialog" aria-label="Delete your account?">
          <Text style={type.bodyBold}>Delete your account?</Text>
          <Text style={type.small}>This removes all your data for good and cannot be undone.</Text>
          {pro ? (
            <Text style={type.small} testID="delete-account-subscription">
              Deleting your account does not stop your Pro subscription. Cancel it first in the App Store, Google Play or the web
              billing page where you bought it.
            </Text>
          ) : null}
          <View style={styles.row}>
            <SmallButton label="Continue" danger testID="delete-account-next" style={styles.button} onPress={() => setStep('second')} />
            <SmallButton label="Keep my account" testID="delete-account-cancel" style={styles.button} onPress={() => setStep('idle')} />
          </View>
        </View>
      ) : null}
      {step === 'second' || step === 'working' ? (
        <View style={styles.ask} testID="delete-account-second" role="alertdialog" aria-label="Are you sure?">
          <Text style={type.bodyBold}>Are you sure? This is the last question.</Text>
          <Text style={type.small}>Your account and all your data are deleted now, and you are signed out.</Text>
          <View style={styles.row}>
            <SmallButton
              label="Delete my account"
              accessibilityLabel="Yes, delete my account for good"
              danger
              disabled={step === 'working'}
              testID="delete-account-yes"
              style={styles.button}
              onPress={deleteNow}
            />
            <SmallButton
              label="Keep my account"
              disabled={step === 'working'}
              testID="delete-account-no"
              style={styles.button}
              onPress={() => setStep('idle')}
            />
          </View>
        </View>
      ) : null}
      <Message text={message.text} tone={message.warn ? 'warn' : 'info'} testID="delete-account-message" />
    </Card>
  );
}

const styles = StyleSheet.create({
  ask: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: '#5A2A26', backgroundColor: colors.background },
  row: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  button: { flex: 1, minWidth: 140 },
});
