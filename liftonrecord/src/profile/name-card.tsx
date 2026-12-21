/**
 * Profile, Name and photo (GYM-66, GYM-94, GYM-11, GYM-169, GYM-170, GYM-197, GYM-160).
 * The name and number at the top change while the person types. Save checks the pair.
 * STAND-IN: the "taken" check runs against a short list in the store, not the server.
 * The profile name lives in the session (`profileName`), so Save writes it there with setSession.
 */

import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { areaHidden } from '@/slim/slim-loop';
import { PRO_FREE_FOR_NOW, proIsFreeForNow } from '@/plan/everyone-pro';
import { setSession, useSession } from '@/state/session';

import { freeNumber, liveProfile, pairTaken, setProfile, splitProfileName, useProfile } from './store';
import { Card, LockedCard, Message, SmallButton, shared } from './ui';
import { dayText, today } from './units';

const NAME_MAX = 24;

export function nameProblem(name: string): string {
  const clean = name.trim();
  if (!clean) return 'Enter a profile name.';
  if (clean.includes('#')) return 'A profile name cannot contain #.';
  if (clean.length > NAME_MAX) return `A profile name can be at most ${NAME_MAX} characters.`;
  return '';
}

/** Only digits, at most four, no leading zeros (GYM-66): "0042" becomes "42". */
export function cleanTag(text: string): string {
  return text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 4);
}

export function BigAvatar({ name, picture, url }: { name: string; picture: boolean; url?: string | null }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={picture ? 'Profile picture' : `Profile initial ${name.trim().charAt(0).toUpperCase() || 'none'}`}
      style={[styles.avatar, picture && styles.avatarPicture]}
      testID={picture ? 'profile-picture' : 'profile-initial'}>
      {picture && url ? (
        <Image source={{ uri: url }} style={styles.pictureImage} resizeMode="cover" accessibilityIgnoresInvertColors />
      ) : picture ? (
        <Text style={styles.pictureText}>Photo</Text>
      ) : (
        <Text style={styles.initial}>{name.trim().charAt(0).toUpperCase() || '?'}</Text>
      )}
    </View>
  );
}

export function NameCard({ onShowQr }: { onShowQr: () => void }) {
  const session = useSession();
  const profile = useProfile();
  const pro = session.plan === 'pro';
  const saved = splitProfileName(session.profileName);
  const [name, setName] = useState(saved.name);
  const [tag, setTag] = useState(saved.tag);
  const [locked, setLocked] = useState<'' | 'photo' | 'tag'>('');
  const [message, setMessage] = useState<{ text: string; warn: boolean }>({ text: '', warn: false });

  const shownTag = pro ? tag : saved.tag;
  const changed = name.trim() !== saved.name || (pro && shownTag !== saved.tag);
  const problem = nameProblem(name) || (pro && (!shownTag || Number(shownTag) < 1) ? 'Enter a number from 1 to 9999.' : '');
  const pair = `${name.trim()}#${shownTag}`;
  const taken = !problem && changed && pairTaken(name, shownTag, session.profileName);

  let help: string;
  if (problem) help = problem;
  else if (!changed) help = pro ? `${pair} is yours.` : `${pair} is yours. The app gave your number. Pro lets you pick one.`;
  else if (taken) help = pro ? `${pair} is taken. Pick another number.` : `${pair} is taken. Save gives you a new free number.`;
  else help = `${pair} is free.`;

  // The line at the top previews only a name and number that could be saved.
  const preview = `${nameProblem(name) ? saved.name : name.trim()}#${shownTag && Number(shownTag) >= 1 ? shownTag : saved.tag}`;

  const save = () => {
    if (problem) return setMessage({ text: `Not saved. ${problem}`, warn: true });
    if (!changed) return setMessage({ text: 'Nothing changed.', warn: false });
    const last = profile.nameChangedDay;
    if (last !== null && today() - last < 30) {
      return setMessage({
        text: `Not saved. Your name or number can change once every 30 days. Next change: ${dayText(last + 30)}.`,
        warn: true,
      });
    }
    const server = liveProfile();
    if (server) {
      // The server checks the pair, gives a Free person a new number on a clash and refuses Pro (GYM-169, GYM-197).
      setMessage({ text: 'Saving...', warn: false });
      void server.changeName(name, pro ? Number(shownTag) : null).then((result) => {
        if (!result) return setMessage({ text: 'Not saved. Sign in first.', warn: true });
        if (!result.ok) return setMessage({ text: `Not saved. ${result.message}`, warn: true });
        const now = splitProfileName(result.profileName);
        setSession({ profileName: result.profileName });
        setProfile({ nameChangedDay: today() });
        setName(now.name);
        setTag(now.tag);
        const note = result.tagChanged && !pro ? ` Your number changed to #${now.tag} because #${shownTag} was taken for that name.` : '';
        setMessage({ text: `Saved. You are now ${result.profileName}.${note}`, warn: false });
      });
      return;
    }
    let number = shownTag;
    let note = '';
    if (taken) {
      if (pro) return setMessage({ text: `Not saved. ${pair} is taken. Pick another number.`, warn: true });
      const free = freeNumber(name, session.profileName);
      if (free === null) return setMessage({ text: 'Not saved. Every number is taken for that name. Pick another name.', warn: true });
      note = ` Your number changed to #${free} because #${shownTag} was taken for that name.`;
      number = String(free);
    }
    const full = `${name.trim()}#${number}`;
    setSession({ profileName: full });
    setProfile({ nameChangedDay: today() });
    setName(name.trim());
    setTag(number);
    setMessage({ text: `Saved. You are now ${full}.${note}`, warn: false });
  };

  return (
    <Card title="Name and photo" testID="card-name">
      <View style={styles.identity}>
        <BigAvatar name={nameProblem(name) ? saved.name : name} picture={pro && profile.hasPicture} url={profile.avatarUrl} />
        <View style={shared.grow}>
          <Text style={styles.fullName} numberOfLines={2} testID="profile-full-name">
            {preview}
          </Text>
          <Text style={type.small} testID="profile-plan">
            {proIsFreeForNow(session) ? PRO_FREE_FOR_NOW : `${pro ? 'Pro' : 'Free'} plan`}
          </Text>
        </View>
      </View>
      <View style={shared.row}>
        {/* The QR code only sends a friend request, and Social is hidden (GYM-314), so the button is off with it. */}
        {areaHidden('social') ? null : <SmallButton label="Show my QR code" testID="show-qr" onPress={onShowQr} />}
        <SmallButton
          label="Change photo"
          testID="change-photo"
          onPress={() => {
            if (!pro) return setLocked('photo');
            const server = liveProfile();
            if (server) {
              // Uploads to avatars/<user id>/<uuid>.<ext>, then set_avatar (GYM-94).
              void server.changeAvatar(pro).then((result) => {
                if (!result) return setMessage({ text: 'Not saved. Sign in first.', warn: true });
                if (!result.ok) return setMessage({ text: result.message, warn: true });
                setProfile({ hasPicture: true, avatarUrl: 'url' in result ? result.url : null });
                setMessage({ text: 'Profile picture saved.', warn: false });
              });
              return;
            }
            setProfile({ hasPicture: true });
            setMessage({ text: 'Stand-in picture set. The camera and photo library come in a later ticket.', warn: false });
          }}
        />
      </View>
      {liveProfile() && pro && profile.hasPicture ? (
        <SmallButton
          label="Remove photo"
          accessibilityLabel="Remove profile picture"
          testID="remove-photo"
          onPress={() =>
            void liveProfile()
              ?.removeAvatar()
              .then((result) => {
                if (result && !result.ok) return setMessage({ text: `Not removed. ${result.message}`, warn: true });
                setProfile({ hasPicture: false, avatarUrl: null });
                setMessage({ text: 'Profile picture removed. Your initial shows instead.', warn: false });
              })
          }
        />
      ) : null}
      {locked === 'photo' ? <LockedCard testID="locked-photo" text="Go Pro to use your own profile picture. Free shows your initial." /> : null}
      <TextField
        label="Profile name"
        value={name}
        maxLength={NAME_MAX + 4}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setName}
        testID="profile-name"
      />
      {pro ? (
        <TextField
          label="Tag number"
          value={tag}
          keyboardType="number-pad"
          inputMode="numeric"
          onChangeText={(text) => setTag(cleanTag(text))}
          testID="tag-number"
        />
      ) : (
        <View style={styles.field}>
          <Text style={type.label}>Tag number</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Tag number ${saved.tag}. Pro lets you pick your number.`}
            testID="tag-number-locked"
            onPress={() => setLocked('tag')}
            style={({ pressed }) => [styles.fakeInput, pressed && { opacity: 0.7 }]}>
            <Text style={type.body}>#{saved.tag}</Text>
            <Text style={type.small}>Pro</Text>
          </Pressable>
        </View>
      )}
      {locked === 'tag' ? <LockedCard testID="locked-tag" text="Go Pro to pick your own number from 1 to 9999. A number you pick stays yours for good." /> : null}
      <Text style={[type.small, taken || problem ? styles.helpWarn : null]} testID="name-help" accessibilityLiveRegion="polite">
        {help}
      </Text>
      <Text style={type.small}>Your name or number can change once every 30 days.</Text>
      <SmallButton label="Save name" accessibilityLabel="Save profile name and tag number" primary testID="save-name" onPress={save} />
      <Message text={message.text} tone={message.warn ? 'warn' : 'info'} testID="name-message" />
    </Card>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
  },
  avatarPicture: { borderColor: colors.accent, borderWidth: 2, backgroundColor: '#3A3A3A' },
  initial: { fontFamily: fonts.displayBold, fontSize: 30, color: colors.text },
  pictureImage: { width: '100%', height: '100%', borderRadius: radius.full },
  pictureText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.textMuted },
  fullName: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.text, overflowWrap: 'anywhere' } as never,
  field: { gap: spacing.xs + 2 },
  fakeInput: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helpWarn: { color: '#FFA35C' },
});
