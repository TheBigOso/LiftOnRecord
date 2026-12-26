/**
 * Profile, Private details (GYM-66, GYM-148): first and last name, sign-in email, phone and year of birth.
 * Only the person ever sees them. Changing the email asks them to confirm the new address.
 * STAND-IN: no email is sent; the new address waits as "pending" until the server can confirm it.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { spacing, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';

import { liveProfile, setProfile, useProfile } from './store';
import { Card, Message, PrivateTag, SmallButton } from './ui';

export function detailsProblem(d: { email: string; phone: string; birthYear: string }, year = new Date().getFullYear()): string {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return 'Enter an email address like name@example.com.';
  const digits = d.phone.replace(/\D/g, '');
  if (d.phone.trim() && (!/^[+\d][\d\s().-]*$/.test(d.phone.trim()) || digits.length < 7 || digits.length > 15)) {
    return 'Enter a phone number of 7 to 15 digits, or leave it empty.';
  }
  if (d.birthYear.trim()) {
    const y = Number(d.birthYear);
    if (!/^\d{4}$/.test(d.birthYear.trim()) || y < year - 120 || y > year) return `Enter a four digit year of birth from ${year - 120} to ${year}, or leave it empty.`;
  }
  return '';
}

export function DetailsCard() {
  const profile = useProfile();
  const wide = useScreenSize() !== 'phone';
  const [first, setFirst] = useState(profile.firstName);
  const [last, setLast] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.pendingEmail || profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [year, setYear] = useState(profile.birthYear);
  const [message, setMessage] = useState<{ text: string; warn: boolean }>({ text: '', warn: false });

  const save = () => {
    const problem = detailsProblem({ email, phone, birthYear: year });
    if (problem) return setMessage({ text: `Not saved. ${problem}`, warn: true });
    const newEmail = email.trim();
    const emailChanged = newEmail.toLowerCase() !== profile.email.toLowerCase();
    const server = liveProfile();
    if (server) {
      const details = { firstName: first.trim(), lastName: last.trim(), phone: phone.trim(), birthYear: year.trim() };
      void server.saveDetails({ ...details, newEmail: emailChanged ? newEmail : undefined }).then((result) => {
        if (!result) return setMessage({ text: 'Not saved. Sign in first.', warn: true });
        if (!result.ok) return setMessage({ text: `Not saved. ${result.message}`, warn: true });
        setProfile({ ...details, pendingEmail: emailChanged ? newEmail : '' });
        setMessage({
          text: emailChanged
            ? `Saved. To finish changing your email, open the link we sent to ${newEmail}. Until then you sign in with ${profile.email}.`
            : 'Saved. Only you can see these details.',
          warn: false,
        });
      });
      return;
    }
    setProfile({
      firstName: first.trim(),
      lastName: last.trim(),
      phone: phone.trim(),
      birthYear: year.trim(),
      pendingEmail: emailChanged ? newEmail : '',
    });
    setMessage({
      text: emailChanged
        ? `Saved. To finish changing your email, open the link we send to ${newEmail}. Until then you sign in with ${profile.email}. (Stand-in: no email is sent yet.)`
        : 'Saved. Only you can see these details.',
      warn: false,
    });
  };

  return (
    <Card title="Private details" testID="card-details" right={<PrivateTag testID="details-private" />}>
      <Text style={type.small}>Only you see these. Friends and the world never do.</Text>
      <View style={[styles.pair, wide && styles.pairWide]}>
        <View style={styles.cell}>
          <TextField label="First name" value={first} onChangeText={setFirst} autoComplete="given-name" testID="first-name" />
        </View>
        <View style={styles.cell}>
          <TextField label="Last name" value={last} onChangeText={setLast} autoComplete="family-name" testID="last-name" />
        </View>
      </View>
      <TextField
        label="Email (used to sign in)"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        testID="email-box"
      />
      {profile.pendingEmail ? (
        <Text style={type.small} testID="email-pending">
          Waiting for you to confirm {profile.pendingEmail}.
        </Text>
      ) : null}
      <TextField
        label="Phone (optional)"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        testID="phone-box"
      />
      <Text style={type.small}>Friends can find you by phone only when Let people find me is on.</Text>
      <TextField
        label="Year of birth (optional)"
        value={year}
        onChangeText={(text) => setYear(text.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
        inputMode="numeric"
        placeholder="For example 1984"
        testID="birth-year"
      />
      <Text style={type.small}>Used only for age groups on the world ranking. Left empty, you still rank on the main World list.</Text>
      <SmallButton label="Save details" accessibilityLabel="Save private details" primary testID="save-details" onPress={save} />
      <Message text={message.text} tone={message.warn ? 'warn' : 'info'} testID="details-message" />
    </Card>
  );
}

const styles = StyleSheet.create({
  pair: { gap: spacing.md },
  pairWide: { flexDirection: 'row' },
  cell: { flex: 1, minWidth: 0 },
});
