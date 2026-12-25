/**
 * The two-factor step on Sign in (server wave 2, stream s6; GYM-43, GYM-77). The owner and developers must use
 * two-factor (Ryan): after a password sign in (aal1) they see this step before anything else, and the Developer
 * panel stays hidden until they pass it (aal2).
 *
 * First time: scan the QR code (or type the key) into an authenticator app, then type the 6 digit code.
 * After that: just the code. Loaded only in server builds, from sign-in.tsx, so a switch-off build has none of it.
 */

import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { TextField, type TextFieldHandle } from '@/components/text-field';
import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';

import type { Outcome, TwoFactorStart } from './server';

type Props = {
  start: () => Promise<TwoFactorStart>;
  verify: (factorId: string, code: string) => Promise<Outcome>;
  onSignOut: () => void;
  /** Called once the code is right (the session is aal2 by then). */
  onDone: () => void;
};

/** The QR code comes as an SVG data address with the markup unescaped; escape it so every browser shows it. */
export function qrSource(qr: string): string {
  const prefix = 'data:image/svg+xml;utf-8,';
  if (qr.startsWith(prefix)) return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.slice(prefix.length))}`;
  if (qr.trimStart().startsWith('<svg')) return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr)}`;
  return qr;
}

export function MfaStep({ start, verify, onSignOut, onDone }: Props) {
  const codeRef = useRef<TextFieldHandle>(null);
  const [setup, setSetup] = useState<TwoFactorStart | null>(null);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [tries, setTries] = useState(0);

  // Ask the server when the step opens, and again on Try again.
  useEffect(() => {
    let current = true;
    void start().then((answer) => {
      if (!current) return;
      setSetup(answer);
      setMessage(answer.ok ? '' : answer.message);
    });
    return () => {
      current = false;
    };
  }, [start, tries]);

  const load = () => {
    setSetup(null);
    setMessage('');
    setTries((n) => n + 1);
  };

  const submit = async () => {
    if (busy || !setup?.ok) return;
    setBusy(true);
    const answer = await verify(setup.factorId, code);
    setBusy(false);
    if (answer.ok) {
      setMessage('');
      onDone();
      return;
    }
    setMessage(answer.message);
    codeRef.current?.focus();
  };

  const enrolling = setup?.ok && setup.kind === 'enroll' ? setup : null;

  return (
    <View style={styles.form} testID="mfa-step">
      <Text accessibilityRole="header" style={styles.title}>
        Two-factor sign in
      </Text>
      {setup === null ? (
        <Text style={type.small} testID="mfa-loading">
          Getting your two-factor step ready...
        </Text>
      ) : null}
      {enrolling ? (
        <>
          <Text style={type.small}>
            Owner and developer accounts need two-factor. Scan this code with an authenticator app (for example Google
            Authenticator or 1Password), then type the 6 digit code it shows.
          </Text>
          <View style={styles.qrBox}>
            <Image
              source={{ uri: qrSource(enrolling.qr) }}
              style={styles.qr}
              contentFit="contain"
              accessibilityLabel="QR code to add Lift On Record to your authenticator app"
              testID="mfa-qr"
            />
          </View>
          <Text style={type.small}>Cannot scan? Type this key into the app instead:</Text>
          <Text selectable style={styles.secret} testID="mfa-secret">
            {(enrolling.secret.match(/.{1,4}/g) ?? []).join(' ')}
          </Text>
        </>
      ) : null}
      {setup?.ok && setup.kind === 'challenge' ? (
        <Text style={type.small}>Type the 6 digit code from your authenticator app.</Text>
      ) : null}
      {setup?.ok ? (
        <>
          <TextField
            ref={codeRef}
            label="6 digit code"
            testID="mfa-code"
            value={code}
            onChangeText={(text) => {
              setCode(text.replace(/[^\d ]/g, '').slice(0, 7));
              setMessage('');
            }}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            autoFocus
            returnKeyType="done"
            blurOnSubmit={false}
            onSubmitEditing={() => void submit()}
          />
          <Button label={busy ? 'Checking...' : 'Verify'} variant="primary" testID="mfa-verify" onPress={() => void submit()} />
        </>
      ) : null}
      <Text accessibilityLiveRegion="polite" accessibilityRole="alert" testID="mfa-message" style={styles.message}>
        {message}
      </Text>
      {setup && !setup.ok ? <Button label="Try again" testID="mfa-retry" onPress={load} /> : null}
      <View style={styles.linkRow}>
        <TextLink label="Sign out" testID="mfa-sign-out" onPress={onSignOut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md + 2, width: '100%' },
  title: { fontFamily: fonts.displayBold, fontSize: 40, color: colors.text },
  qrBox: {
    alignSelf: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: '#FFFFFF',
  },
  qr: { width: 184, height: 184 },
  secret: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
    letterSpacing: 1,
    color: colors.text,
    flexShrink: 1,
  },
  message: { minHeight: 20, fontFamily: fonts.bodySemiBold, fontSize: textSize.body, lineHeight: 20, color: '#FFA35C' },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
});
