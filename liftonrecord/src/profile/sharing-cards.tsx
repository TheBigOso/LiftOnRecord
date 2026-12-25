/**
 * Profile, What friends can see, What the world can see and Contacts (GYM-20, GYM-46, GYM-66,
 * GYM-139, GYM-148, GYM-151, GYM-163, GYM-164, GYM-172). Every switch starts off for a new person.
 * STAND-IN: switches are kept on this device only. The world switches should stay in step with the
 * same switches under the Leaderboard; until a shared store exists they live here (see the change note).
 */

import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { colors, radius, spacing, type } from '@/constants/theme';
import { saveLeaderboardPrefs } from '@/leaderboard/store';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { deleteContactMatches } from '@/social/store';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';

import { liveProfile, setProfile, setSharing, useProfile, type FriendShare, type WorldShare } from './store';
import { Card, Message, SmallButton, SwitchRow } from './ui';
import { weightText } from './units';

const friendSwitches: { key: FriendShare; label: string }[] = [
  { key: 'workouts', label: 'Workouts done' },
  { key: 'stats', label: 'Stats' },
  { key: 'bodyWeight', label: 'Body weight trend' },
  { key: 'photos', label: 'Progress photos' },
  { key: 'leaderboards', label: 'Join leaderboards' },
];

const worldSwitches: { key: WorldShare; label: string; hint?: string }[] = [
  { key: 'world', label: 'Show me to the whole world' },
  { key: 'weightClass', label: 'Show me in weight class rankings' },
  { key: 'ratio', label: 'Show my lift divided by body weight' },
  { key: 'ageGroup', label: 'Show me in age group rankings', hint: 'Off: you still rank on the main World list.' },
];

/** Exactly what a friend sees with the switches as they are now. Never the private details. */
function FriendView({ onClose }: { onClose: () => void }) {
  const session = useSession();
  const profile = useProfile();
  const { units } = useTodayWorkout();
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = ref.current as unknown as { scrollIntoView?: (options: object) => void } | null;
    node?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, []);
  const shown = friendSwitches.filter((item) => profile.friends[item.key]);
  const latest = profile.weighIns[profile.weighIns.length - 1];
  const lines: Record<FriendShare, string> = {
    workouts: `Workouts done: ${session.history.length > 0 ? 'their recent workouts' : 'none yet'}`,
    stats: 'Stats: their top weights and sessions',
    bodyWeight: `Body weight trend${latest ? `: latest ${weightText(latest.weight, units)}` : ''}`,
    photos: `Progress photos: ${profile.photos.length} ${profile.photos.length === 1 ? 'photo' : 'photos'}`,
    leaderboards: 'Shows on your friend leaderboards',
  };
  return (
    <View ref={ref} style={styles.panel} testID="friend-view">
      <Text accessibilityRole="header" style={type.bodyBold}>
        What a friend sees
      </Text>
      <View style={styles.who}>
        <Avatar name={session.profileName} />
        <Text style={[type.bodyBold, styles.whoName]} numberOfLines={2}>
          {session.profileName}
        </Text>
      </View>
      {shown.length === 0 ? (
        <Text style={type.small} testID="friend-view-nothing">
          Only your profile name, number and {session.plan === 'pro' && profile.hasPicture ? 'picture' : 'initial'}. Everything else is off.
        </Text>
      ) : (
        shown.map((item) => (
          <Text key={item.key} style={type.body} testID={`friend-view-${item.key}`}>
            {lines[item.key]}
          </Text>
        ))
      )}
      <Text style={type.small}>Friends never see your first and last name, email, phone or year of birth.</Text>
      <SmallButton label="Close" accessibilityLabel="Close what a friend sees" testID="friend-view-close" onPress={onClose} />
    </View>
  );
}

export function FriendsCard() {
  const profile = useProfile();
  const [preview, setPreview] = useState(false);
  return (
    <Card title="What friends can see" testID="card-friends">
      <Text style={type.small}>All off until you turn them on. Each one saves at once.</Text>
      {friendSwitches.map((item) => (
        <SwitchRow
          key={item.key}
          label={item.label}
          hint={item.key === 'photos' ? 'Shares your photo list. Separate from posting one comparison.' : undefined}
          on={profile.friends[item.key]}
          onChange={(next) => setSharing({ friends: { ...profile.friends, [item.key]: next } })}
          testID={`friend-${item.key}`}
        />
      ))}
      <SwitchRow
        label="Let people find me"
        hint="By phone number or email. Off: you never show up in contact matches."
        on={profile.letPeopleFindMe}
        onChange={(next) => setSharing({ letPeopleFindMe: next })}
        testID="find-me"
      />
      <SmallButton
        label={preview ? 'Hide what friends see' : 'Preview what friends see'}
        testID="preview-friends"
        onPress={() => setPreview(!preview)}
      />
      {preview ? <FriendView onClose={() => setPreview(false)} /> : null}
    </Card>
  );
}

export function WorldCard() {
  const profile = useProfile();
  return (
    <Card title="What the world can see" testID="card-world">
      <Text style={type.small}>All off until you turn them on. Only your profile name and number show. These work on Free too.</Text>
      {worldSwitches.map((item) => (
        <SwitchRow
          key={item.key}
          label={item.label}
          hint={item.hint}
          on={profile.world[item.key]}
          onChange={(next) => {
            setProfile({ world: { ...profile.world, [item.key]: next } });
            // Server on: the world switches live in leaderboard_prefs (no-op with the switch off).
            saveLeaderboardPrefs();
          }}
          testID={`world-${item.key}`}
        />
      ))}
    </Card>
  );
}

export function ContactsCard() {
  const profile = useProfile();
  const [message, setMessage] = useState('');
  return (
    <Card title="Contacts" testID="card-contacts">
      <SwitchRow
        label="Find friends from my contacts"
        hint="Contacts are checked on your phone and never uploaded."
        on={profile.contacts}
        onChange={(next) => {
          setMessage('');
          if (next) {
            // The consent screen comes first; the switch turns on only after Allow contacts there.
            open(screens.consent.path);
          } else {
            setProfile({ contacts: false });
          }
        }}
        testID="contacts-switch"
      />
      <SmallButton
        label="Delete my contact matches"
        testID="delete-matches"
        onPress={() => {
          const server = liveProfile();
          if (server) {
            // delete_contact_matches on the server (GYM-164), then the matches shown on this device.
            return void server.deleteContactMatches().then((result) => {
              if (result && !result.ok) return setMessage(`Not deleted. ${result.message}`);
              deleteContactMatches();
              setMessage('Contact matches deleted. Friends you accepted stay friends.');
            });
          }
          // Social's matches go (People you may know from contacts); friends stay friends.
          deleteContactMatches();
          setMessage('Contact matches deleted. Friends you accepted stay friends.');
        }}
      />
      <Message text={message} testID="contacts-message" />
    </Card>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.background,
  },
  who: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  whoName: { flex: 1, minWidth: 0 },
});
