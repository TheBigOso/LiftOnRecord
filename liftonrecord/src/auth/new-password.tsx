/**
 * Set a new password, after the "Forgot password?" email link signed the person in (server wave 2, stream s6;
 * GYM-97, GYM-101). The same password rule as Create account. Loaded only in server builds, from sign-in.tsx.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { TextField } from '@/components/text-field';
import { colors, fonts, spacing, textSize, type } from '@/constants/theme';

import { messages, passwordRuleProblem } from './rules';
import type { Outcome } from './server';

export function NewPasswordStep({
  save,
  onSignOut,
}: {
  save: (password: string) => Promise<Outcome>;
  onSignOut: () => void;
}) {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    const rule = passwordRuleProblem(password);
    if (rule) {
      setMessage(rule);
      return;
    }
    setBusy(true);
    const answer = await save(password);
    setBusy(false);
    setMessage(answer.ok ? '' : answer.message);
  };

  return (
    <View style={styles.form} testID="new-password-step">
      <Text accessibilityRole="header" style={styles.title}>
        Set a new password
      </Text>
      <Text style={type.small}>{messages.passwordRuleHint}</Text>
      <TextField
        label="New password"
        testID="new-password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          setMessage('');
        }}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        autoFocus
        returnKeyType="done"
        blurOnSubmit={false}
        onSubmitEditing={() => void submit()}
      />
      <Text accessibilityLiveRegion="polite" accessibilityRole="alert" testID="new-password-message" style={styles.message}>
        {message}
      </Text>
      <Button label={busy ? 'Saving...' : 'Save password'} variant="primary" testID="new-password-save" onPress={() => void submit()} />
      <View style={styles.linkRow}>
        <TextLink label="Sign out" testID="new-password-sign-out" onPress={onSignOut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md + 2, width: '100%' },
  title: { fontFamily: fonts.displayBold, fontSize: 40, color: colors.text },
  message: { minHeight: 20, fontFamily: fonts.bodySemiBold, fontSize: textSize.body, lineHeight: 20, color: '#FFA35C' },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
});
