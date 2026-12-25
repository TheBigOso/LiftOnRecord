/**
 * Profile, Security (GYM-03.9): two-factor sign-in with an authenticator app and a backup phone. Turn it on (scan
 * the QR code or type the key, then type the 6 digit code), add, change or remove the backup phone, and turn it off.
 *
 * Who sees it (Ryan, 2026-12-08, GYM-03): the owner and developer accounts, which must use two-factor, so for them
 * Turn off explains that it has to stay on. Two-factor for everyone else stays out of the first build; when that
 * changes, TWO_FACTOR_FOR_EVERYONE turns the card on for every account, and they can turn it off after a question.
 *
 * STAND-IN (switch off): nothing is sent to a server. The QR code and key are made up (security-core.ts) and cannot
 * be scanned, any 6 digit code is taken, and no text message is sent. The rules live in security-core.ts.
 * Server build: real two-factor is the sign-in step (src/auth/mfa.tsx, GYM-03.8) and is not changed here; the card
 * only says so, and offers nothing that would change the real sign-in.
 */

import { useState, useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { colors, radius, spacing, type } from '@/constants/theme';
import { serverBuild } from '@/server/gate';
import { useSession, type Session } from '@/state/session';

import { CELLS, pattern } from './qr-sheet';
import {
  REQUIRED_NOTE,
  STAND_IN_KEY,
  cancelPhone,
  cancelSetup,
  canTurnOff,
  cleanCode,
  confirmPhone,
  groupKey,
  messages,
  phoneEnding,
  removePhone,
  sendPhoneCode,
  startSetup,
  startingSecurity,
  statusLine,
  turnOff,
  verifySetup,
  type Security,
} from './security-core';
import { Card, Message, SmallButton, shared } from './ui';

/** Ryan, 2026-12-04 and 2026-12-08: two-factor for accounts other than the owner and developers is not in the first build. */
const TWO_FACTOR_FOR_EVERYONE = false;

/** Does this account see the Security card? Also used by the Sign-in card to point to it. */
export function showsSecurityCard(session: Pick<Session, 'isDeveloper'>): boolean {
  return TWO_FACTOR_FOR_EVERYONE || session.isDeveloper;
}

// The stand-in state, kept while the person moves between screens and reset on reload, like the rest of Profile.
let current: Security = startingSecurity;
const listeners = new Set<() => void>();
function setSecurity(next: Security) {
  current = next;
  listeners.forEach((listener) => listener());
}
function useSecurity(): Security {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => current,
    () => current
  );
}

const CELL = 7;

export function SecurityCard() {
  const session = useSession();
  const state = useSecurity();
  // The owner and developers must keep two-factor on (Ryan, 2026-12-08).
  const required = session.isDeveloper;
  const [code, setCode] = useState('');
  const [phoneForm, setPhoneForm] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [askOff, setAskOff] = useState(false);
  const [message, setMessage] = useState<{ text: string; warn: boolean }>({ text: '', warn: false });

  if (!showsSecurityCard(session)) return null;

  if (serverBuild) {
    return (
      <Card title="Security" testID="card-security">
        <Text style={type.bodyBold}>Two-factor sign-in</Text>
        <Text style={type.small} testID="security-server-note">
          Your authenticator app is asked for each time you sign in. {REQUIRED_NOTE} Changing two-factor on this page is not
          connected to the server yet.
        </Text>
      </Card>
    );
  }

  const say = (text: string, warn = false) => setMessage({ text, warn });

  const verify = () => {
    const answer = verifySetup(state, code);
    say(answer.message, !answer.ok);
    if (answer.ok) {
      setCode('');
      setSecurity(answer.state);
    }
  };

  const sendCode = () => {
    const answer = sendPhoneCode(state, phone);
    say(answer.message, !answer.ok);
    if (answer.ok) {
      setPhoneCode('');
      setSecurity(answer.state);
    }
  };

  const addPhone = () => {
    const answer = confirmPhone(state, phoneCode);
    say(answer.message, !answer.ok);
    if (answer.ok) {
      setPhoneForm(false);
      setPhone('');
      setPhoneCode('');
      setSecurity(answer.state);
    }
  };

  const stopPhone = () => {
    setPhoneForm(false);
    setPhone('');
    setPhoneCode('');
    setSecurity(cancelPhone(state));
    say('');
  };

  const cells = pattern(`two-factor:${session.profileName}:${state.setupVersion}`);

  return (
    <Card title="Security" testID="card-security">
      <Text style={type.bodyBold} testID="security-status">
        {statusLine(state)}
      </Text>
      <Text style={type.small} testID="security-help">
        Two-factor asks for a 6 digit code from an authenticator app each time you sign in, so a password alone is not
        enough. {REQUIRED_NOTE}
      </Text>

      {state.twoFactor === 'off' ? (
        <SmallButton
          label="Turn on two-factor"
          primary
          testID="security-turn-on"
          onPress={() => {
            setCode('');
            say('');
            setSecurity(startSetup(state));
          }}
        />
      ) : null}

      {state.twoFactor === 'setting-up' ? (
        <View style={styles.panel} testID="security-setup">
          <Text style={type.bodyBold}>1. Scan this code</Text>
          <Text style={type.small}>Use an authenticator app, for example Google Authenticator or 1Password.</Text>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel="QR code to add Lift On Record to your authenticator app (stand-in, cannot be scanned)"
            style={[styles.qr, { width: CELL * CELLS + 24, height: CELL * CELLS + 24 }]}
            testID="security-qr">
            <View style={[styles.grid, { width: CELL * CELLS }]}>
              {cells.map((dark, i) => (
                <View key={i} style={{ width: CELL, height: CELL, backgroundColor: dark ? '#000000' : '#FFFFFF' }} />
              ))}
            </View>
          </View>
          <Text style={type.small}>Cannot scan? Type this key into the app instead:</Text>
          <Text selectable style={[type.bodyBold, styles.key]} testID="security-key">
            {groupKey(STAND_IN_KEY)}
          </Text>
          <Text style={type.small} testID="security-stand-in">
            Stand-in: this code and key are made up and cannot be scanned. Any 6 digits are taken.
          </Text>
          <Text style={type.bodyBold}>2. Type the code</Text>
          <TextField
            label="6 digit code"
            testID="security-code"
            value={code}
            onChangeText={(text) => {
              setCode(cleanCode(text));
              say('');
            }}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            returnKeyType="done"
            onSubmitEditing={verify}
          />
          <View style={shared.row}>
            <SmallButton label="Verify and turn on" primary testID="security-verify" style={styles.button} onPress={verify} />
            <SmallButton
              label="Cancel"
              testID="security-cancel"
              style={styles.button}
              onPress={() => {
                setCode('');
                setSecurity(cancelSetup(state));
                say(messages.setupCancelled);
              }}
            />
          </View>
        </View>
      ) : null}

      {state.twoFactor === 'on' ? (
        <>
          <View style={styles.group} testID="security-backup">
            <Text style={type.label}>Backup phone</Text>
            {state.phone ? (
              <Text style={type.body} testID="security-phone">
                Codes can be texted to the phone ending in {phoneEnding(state.phone)}.
              </Text>
            ) : (
              <Text style={type.small} testID="security-phone-none">
                Add a phone so a code can be texted to you if you lose your authenticator app.
              </Text>
            )}
            {!phoneForm && !state.pendingPhone ? (
              <View style={shared.row}>
                {state.phone ? (
                  <>
                    <SmallButton
                      label="Change"
                      accessibilityLabel="Change backup phone"
                      testID="security-phone-change"
                      onPress={() => {
                        say('');
                        setPhoneForm(true);
                      }}
                    />
                    <SmallButton
                      label="Remove"
                      accessibilityLabel="Remove backup phone"
                      testID="security-phone-remove"
                      onPress={() => {
                        const answer = removePhone(state);
                        setSecurity(answer.state);
                        say(answer.message);
                      }}
                    />
                  </>
                ) : (
                  <SmallButton
                    label="Add a backup phone"
                    testID="security-phone-add"
                    onPress={() => {
                      say('');
                      setPhoneForm(true);
                    }}
                  />
                )}
              </View>
            ) : null}
            {phoneForm && !state.pendingPhone ? (
              <View style={styles.panel} testID="security-phone-form">
                <TextField
                  label="Phone number"
                  testID="security-phone-number"
                  value={phone}
                  onChangeText={(text) => {
                    setPhone(text);
                    say('');
                  }}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  onSubmitEditing={sendCode}
                />
                <View style={shared.row}>
                  <SmallButton label="Send code" primary testID="security-phone-send" style={styles.button} onPress={sendCode} />
                  <SmallButton label="Cancel" testID="security-phone-cancel" style={styles.button} onPress={stopPhone} />
                </View>
              </View>
            ) : null}
            {state.pendingPhone ? (
              <View style={styles.panel} testID="security-phone-check">
                <TextField
                  label="6 digit code from the text"
                  testID="security-phone-code"
                  value={phoneCode}
                  onChangeText={(text) => {
                    setPhoneCode(cleanCode(text));
                    say('');
                  }}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  onSubmitEditing={addPhone}
                />
                <View style={shared.row}>
                  <SmallButton label="Add phone" primary testID="security-phone-confirm" style={styles.button} onPress={addPhone} />
                  <SmallButton label="Cancel" testID="security-phone-cancel" style={styles.button} onPress={stopPhone} />
                </View>
              </View>
            ) : null}
          </View>
          {askOff ? (
            <View style={styles.ask} testID="security-off-ask" role="alertdialog" aria-label="Turn off two-factor?">
              <Text style={type.bodyBold}>Turn off two-factor?</Text>
              <Text style={type.small}>You sign in with your password only, and the backup phone is removed.</Text>
              <View style={shared.row}>
                <SmallButton
                  label="Turn off"
                  accessibilityLabel="Yes, turn off two-factor"
                  danger
                  testID="security-off-yes"
                  style={styles.button}
                  onPress={() => {
                    const answer = turnOff(state, required);
                    setAskOff(false);
                    setPhoneForm(false);
                    setSecurity(answer.state);
                    say(answer.message);
                  }}
                />
                <SmallButton label="Keep it on" testID="security-off-no" style={styles.button} onPress={() => setAskOff(false)} />
              </View>
            </View>
          ) : (
            <SmallButton
              label="Turn off two-factor"
              danger
              testID="security-turn-off"
              onPress={() => {
                if (!canTurnOff(required)) return say(turnOff(state, required).message, true);
                say('');
                setAskOff(true);
              }}
            />
          )}
        </>
      ) : null}

      <Message text={message.text} tone={message.warn ? 'warn' : 'info'} testID="security-message" />
    </Card>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  panel: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  ask: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: '#5A2A26', backgroundColor: colors.background },
  qr: { alignSelf: 'flex-start', padding: 12, backgroundColor: '#FFFFFF', borderRadius: radius.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  key: { letterSpacing: 1 },
  button: { flex: 1, minWidth: 140 },
});
