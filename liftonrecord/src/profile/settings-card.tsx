/**
 * Profile, Settings, Notices, Sign-in and My suggestions (GYM-115, GYM-117, GYM-191, GYM-201, GYM-127,
 * GYM-136, GYM-20, GYM-66, GYM-95, GYM-167, GYM-168, GYM-16).
 * STAND-IN: billing, notices, sign-in and suggestions are not connected to a server yet.
 * Recently removed workouts reads the saved workouts store (src/pick/saved/saved-store.ts), the one owner of
 * removed workouts; Restore puts a workout back in Saved workouts through it.
 */

import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { colors, radius, spacing, type } from '@/constants/theme';
import { proEndsLine } from '@/home/pro-ends-card';
import { saveLeaderboardPrefs } from '@/leaderboard/store';
import { daysLeft, restoreSaved, savedTitle, useSaved } from '@/pick/saved/saved-store';
import { proCard } from '@/plan/copy';
import { proIsFreeForNow } from '@/plan/everyone-pro';
import { canBuyForReal, restorePro } from '@/plan/plan-store';
import { useOpenMenuLine } from '@/shell/navigate';
import { areaHidden } from '@/slim/slim-loop';
import { menuLines } from '@/shell/routes';
import { useSession } from '@/state/session';

import { DownloadsLine } from './downloads-line';
import { showsSecurityCard } from './security-card';
import { setNotices, setProfile, useProfile, type NoticeKind, type Suggestion } from './store';
import { dayText } from './units';
import { Card, Choice, Message, SmallButton, SwitchRow, shared } from './ui';

const noticeSwitches: { key: NoticeKind; label: string }[] = [
  { key: 'friendRequest', label: 'Friend requests' },
  { key: 'requestAccepted', label: 'Request accepted' },
  { key: 'friendRecord', label: "A friend's new record" },
  { key: 'commentReplies', label: 'Replies to my comments' },
];

/** The Create account password rule (Q1): at least 12 characters with a letter, a number and a special character. */
export function passwordOk(password: string): boolean {
  return password.length >= 12 && /[A-Za-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
}

export function SettingsCard() {
  const session = useSession();
  const profile = useProfile();
  const saved = useSaved();
  // Manage subscription is only for a Pro that was bought: a free for now Pro has no store subscription (GYM-278.3).
  const pro = session.plan === 'pro' && !proIsFreeForNow(session);
  const [billingNote, setBillingNote] = useState(false);
  // Restore purchases for everyone else. While everything is free the Go Pro screen is hidden (GYM-289.1), so this
  // is the only way back for somebody who bought Pro on another device; a restore then brings Manage subscription.
  const [restoring, setRestoring] = useState(false);
  const [restoreNote, setRestoreNote] = useState('');
  const restorePurchases = async () => {
    if (restoring) return;
    setRestoreNote('');
    setRestoring(true);
    if (!canBuyForReal()) {
      // No store in this build: nothing is ever found, and nothing is charged.
      setTimeout(() => {
        setRestoring(false);
        setRestoreNote(proCard.restoreNoneFreeForNow);
      }, 900);
      return;
    }
    const result = await restorePro().catch(() => ({ status: 'failed' as const, reason: 'error' }));
    setRestoring(false);
    if (result.status === 'pro') setRestoreNote('Your purchase is back on this device.');
    else if (result.status === 'checking') setRestoreNote(proCard.checking);
    else if (result.status === 'failed') setRestoreNote(proCard.failed);
    else if (result.status === 'signed-out') setRestoreNote(proCard.signedOut);
    else if (result.status === 'not-set-up') setRestoreNote(proCard.notSetUp);
    else setRestoreNote(proCard.restoreNoneFreeForNow);
  };
  const [showRemoved, setShowRemoved] = useState(false);
  const [message, setMessage] = useState('');
  const left = session.proEndsInDays;
  // After a restore the next row slides under the finger, so a quick second tap is ignored.
  const lastRestore = useRef(0);
  return (
    <Card title="Settings" testID="card-settings">
      {pro ? null : (
        <View style={styles.group}>
          <SmallButton
            label={restoring ? proCard.restoring : proCard.restore}
            testID="restore-purchases"
            disabled={restoring}
            onPress={() => void restorePurchases()}
          />
          <Message text={restoreNote} testID="restore-note" />
        </View>
      )}
      {pro ? (
        <View style={styles.group}>
          <SmallButton label="Manage subscription" testID="manage-subscription" onPress={() => setBillingNote(true)} />
          {left !== null ? (
            <Text style={type.bodyBold} testID="pro-ending">
              {proEndsLine(left)}
            </Text>
          ) : null}
          <Message
            text={billingNote ? 'This opens the App Store, Google Play or web billing page where you bought Pro, so you can cancel there. Billing is not connected yet.' : ''}
            testID="billing-note"
          />
        </View>
      ) : null}
      {/* The Leaderboard's opening sort is a setting for a screen the slim app hides (GYM-314). It comes back
          with the Leaderboard; the stored choice is untouched meanwhile. */}
      {areaHidden('leaderboard') ? null : (
        <View style={styles.group}>
          <Text style={type.fieldLabel}>Leaderboard opens sorted by</Text>
          <Choice
            label="Leaderboard opens sorted by"
            testID="leaderboard-sort"
            value={profile.leaderboardSort}
            onChange={(next) => {
              setProfile({ leaderboardSort: next });
              // Server on: the opening sort lives in leaderboard_prefs (no-op with the switch off).
              saveLeaderboardPrefs();
            }}
            options={[
              { key: 'weight', label: 'Weight moved' },
              { key: 'ratio', label: 'Lift / body weight' },
            ]}
          />
        </View>
      )}
      <DownloadsLine />
      <SmallButton
        label={showRemoved ? 'Hide recently removed workouts' : 'Recently removed workouts'}
        testID="recently-removed"
        onPress={() => setShowRemoved(!showRemoved)}
      />
      {showRemoved ? (
        <View style={styles.list} testID="removed-list">
          {saved.removed.length === 0 ? (
            <Text style={type.small} testID="removed-empty">
              Nothing removed in the last 30 days.
            </Text>
          ) : (
            saved.removed.map(({ workout, removedAt }) => {
              const left = daysLeft({ workout, removedAt });
              const name = savedTitle(workout);
              return (
                <View key={workout.id} style={styles.listRow} testID={`removed-${workout.id}`}>
                  <View style={shared.grow}>
                    <Text style={type.bodyBold} numberOfLines={2}>
                      {name}
                    </Text>
                    <Text style={type.small}>
                      {left} {left === 1 ? 'day' : 'days'} left
                    </Text>
                  </View>
                  <SmallButton
                    label="Restore"
                    accessibilityLabel={`Restore ${name}`}
                    testID={`restore-${workout.id}`}
                    onPress={() => {
                      const now = Date.now();
                      if (now - lastRestore.current < 700) return;
                      lastRestore.current = now;
                      restoreSaved(workout.id);
                      setMessage(`${name} is back in Saved workouts.`);
                    }}
                  />
                </View>
              );
            })
          )}
          <Text style={type.small}>Removed workouts are kept for 30 days, then deleted.</Text>
        </View>
      ) : null}
      <Message text={message} testID="removed-message" />
    </Card>
  );
}

export function NoticesCard() {
  const profile = useProfile();
  return (
    <Card title="Notices" testID="card-notices">
      <Text style={type.small}>Switch off any kind of notice. Reply notices come inside the app and on your phone.</Text>
      {/* The three friend notices go with Social (GYM-314); replies to comments stay, comments are on the Exercise page. */}
      {noticeSwitches.filter((item) => !(areaHidden('social') && item.key !== 'commentReplies')).map((item) => (
        <SwitchRow
          key={item.key}
          label={item.label}
          on={profile.notices[item.key]}
          onChange={(next) => setNotices({ ...profile.notices, [item.key]: next })}
          testID={`notice-${item.key}`}
        />
      ))}
    </Card>
  );
}

export function SignInCard() {
  const session = useSession();
  const profile = useProfile();
  const openLine = useOpenMenuLine();
  const [form, setForm] = useState(false);
  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; warn: boolean }>({ text: '', warn: false });
  const hasFacebook = profile.signInWays.includes('facebook');
  const onlyFacebook = hasFacebook && profile.signInWays.length === 1;
  const ways = profile.signInWays.map((way) => (way === 'email' ? 'email and password' : 'Facebook')).join(' and ');

  const disconnect = () => {
    if (!onlyFacebook) {
      setProfile({ signInWays: profile.signInWays.filter((way) => way !== 'facebook') });
      setMessage({ text: 'Facebook is disconnected. You can still sign in with your email. Your friends stay.', warn: false });
      return;
    }
    setForm(true);
    setMessage({ text: '', warn: false });
  };

  const submit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setMessage({ text: 'Enter an email address like name@example.com.', warn: true });
    if (!passwordOk(password)) return setMessage({ text: 'Use at least 12 characters with a letter, a number and a special character.', warn: true });
    setForm(false);
    setPassword('');
    setProfile({ pendingEmail: email.trim() });
    setMessage({
      text: `We sent a link to ${email.trim()}. Facebook is removed once you open it. (Stand-in: no email is sent yet, so Facebook stays connected.)`,
      warn: false,
    });
  };

  return (
    <Card title="Sign-in" testID="card-sign-in">
      <Text style={type.bodyBold} testID="signed-in-as">
        Signed in as {profile.email}
      </Text>
      <Text style={type.small} testID="sign-in-ways">
        You sign in with {ways}.{showsSecurityCard(session) ? ' Two-factor sign-in is under Security.' : ' Two-factor sign-in is not on this page yet.'}
      </Text>
      {hasFacebook ? <SmallButton label="Disconnect Facebook" testID="disconnect-facebook" onPress={disconnect} /> : null}
      {form ? (
        <View style={styles.form} testID="facebook-form">
          <Text style={type.small}>Facebook is your only way to sign in. Add an email and password first so you are not locked out.</Text>
          <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" testID="fb-email" />
          <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry testID="fb-password" />
          <View style={shared.row}>
            <SmallButton label="Add email and disconnect" primary testID="fb-submit" onPress={submit} />
            <SmallButton
              label="Cancel"
              testID="fb-cancel"
              onPress={() => {
                setForm(false);
                setPassword('');
                setMessage({ text: '', warn: false });
              }}
            />
          </View>
        </View>
      ) : null}
      <Message text={message.text} tone={message.warn ? 'warn' : 'info'} testID="sign-in-message" />
      <SmallButton
        label="Sign out"
        testID="profile-sign-out"
        onPress={() => {
          const line = menuLines.find((l) => l.signsOut);
          if (line) openLine(line);
        }}
      />
    </Card>
  );
}

/** GYM-16.2: what's wrong, the marked moment and the day, for suggestions sent from the suggestion box. */
function suggestionLine(s: Suggestion): string {
  const moment = s.momentSeconds === undefined ? null : `Moment 0:${String(Math.floor(s.momentSeconds)).padStart(2, '0')}`;
  return [s.kind, moment, s.day === undefined ? null : dayText(s.day)].filter(Boolean).join(' · ');
}

export function SuggestionsCard() {
  const profile = useProfile();
  return (
    <Card title="My suggestions" testID="card-suggestions">
      {profile.suggestions.length === 0 ? (
        <Text style={type.small}>You have not sent any suggestions.</Text>
      ) : (
        profile.suggestions.map((s) => (
          <View key={s.id} style={styles.suggestion} testID={`suggestion-${s.id}`}>
            <View style={styles.suggestionHead}>
              <Text style={[type.bodyBold, shared.grow]}>{s.exercise}</Text>
              <Text style={[type.label, styles.status]}>{s.status}</Text>
            </View>
            {s.kind ? <Text style={type.small}>{suggestionLine(s)}</Text> : null}
            <Text style={type.body}>{s.text}</Text>
            <Text style={type.small}>{s.reply ? `App team: ${s.reply}` : 'No reply yet.'}</Text>
          </View>
        ))
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  list: { gap: spacing.sm },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  form: { gap: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  suggestion: { gap: 4, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  suggestionHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  status: { color: colors.accent },
});
