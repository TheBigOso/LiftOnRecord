/**
 * Profile, Progress photos (GYM-12, GYM-66, GYM-172, GYM-174, GYM-175, GYM-176).
 * STAND-IN: no camera, photo library, upload or photo AI service exists yet. Add puts a clearly labelled
 * stand-in tile with today's date in the list on this device. Nothing leaves the device.
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, radius, spacing, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { PhotoTile, poseLabel } from './photo-tile';
import { deletePhotos, getProfile, liveProfile, newId, setPhotoPermission, setProfile, useProfile, type Pose } from './store';
import { Card, LockedCard, Message, PrivateTag, SmallButton, SwitchRow } from './ui';
import { dayText, today } from './units';

/** Adds today's stand-in photo for a pose, replacing today's photo of that pose if there is one. */
export function addTodayPhoto(pose: Pose) {
  const profile = getProfile();
  const day = today();
  const old = profile.photos.find((photo) => photo.pose === pose && photo.day === day);
  if (old) deletePhotos([old.id]);
  const latest = profile.weighIns[profile.weighIns.length - 1];
  setProfile({
    photos: [...getProfile().photos, { id: newId('p'), pose, day, weight: latest ? latest.weight : null }],
  });
}

/**
 * Server on: picks a picture (picker.ts), uploads it as today's photo for the pose and puts it in the list,
 * replacing today's photo of that pose. Answers the line to show, or null when the server is not in use
 * (the caller then keeps the stand-in).
 */
export function addTodayPhotoOnServer(pose: Pose): Promise<string> | null {
  const server = liveProfile();
  if (!server) return null;
  const profile = getProfile();
  const day = today();
  const old = profile.photos.find((photo) => photo.pose === pose && photo.day === day) ?? null;
  const latest = profile.weighIns[profile.weighIns.length - 1];
  return server.addPhoto(pose, latest ? latest.weight : null, old).then((result) => {
    if (!result) return 'Not saved. Sign in first.';
    if (!result.ok) return `Not saved. ${result.message}`;
    const now = getProfile();
    setProfile({ photos: [...now.photos.filter((photo) => photo.id !== old?.id), result.photo] });
    return `${poseLabel(pose)} photo saved for ${dayText(day)}.`;
  });
}

/** The poses Add asks for on Profile (Ryan, 2026-12-07). Flexed is taken on Progress photos. */
const addPoses: Pose[] = ['front', 'side', 'back'];

export function PhotosCard() {
  const session = useSession();
  const profile = useProfile();
  const size = useScreenSize();
  const pro = session.plan === 'pro';
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState('');
  // Add asks which pose first; the X asks before removing (Ryan, 2026-12-07).
  const [askPose, setAskPose] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const toRemove = profile.photos.find((photo) => photo.id === removing) ?? null;
  const columns = size === 'phone' ? 3 : 4;
  const newestFirst = [...profile.photos].sort((a, b) => b.day - a.day);

  return (
    <Card title="Progress photos" testID="card-photos" right={<PrivateTag testID="photos-private" />}>
      <Text style={type.small} testID="photos-help">
        Your photos stay private unless you turn on Progress photos under What friends can see, or post one comparison on Progress photos.
      </Text>
      <SmallButton
        label="Add a progress photo"
        primary
        testID="add-photo"
        onPress={() => {
          setAskPose(true);
          setRemoving(null);
          setMessage('');
        }}
      />
      {askPose ? (
        <View style={styles.ask} testID="add-photo-pose" role="dialog" aria-label="Which pose?">
          <Text style={type.bodyBold}>Which pose?</Text>
          <Text style={type.small}>Today&apos;s photo in that pose is replaced if you already took one.</Text>
          <View style={styles.askRow}>
            {addPoses.map((pose) => (
              <SmallButton
                key={pose}
                label={poseLabel(pose)}
                accessibilityLabel={`Add a ${poseLabel(pose)} photo`}
                testID={`add-photo-${pose}`}
                style={styles.askButton}
                onPress={() => {
                  setAskPose(false);
                  const onServer = addTodayPhotoOnServer(pose);
                  if (onServer) return void onServer.then(setMessage);
                  addTodayPhoto(pose);
                  setMessage(`Stand-in ${poseLabel(pose)} photo added for ${dayText(today())}. The camera and photo library come in a later ticket.`);
                }}
              />
            ))}
          </View>
          <SmallButton label="Cancel" accessibilityLabel="Cancel adding a photo" testID="add-photo-cancel" onPress={() => setAskPose(false)} />
        </View>
      ) : null}
      <Message text={message} testID="photos-message" />
      {newestFirst.length === 0 ? (
        <Text style={type.small} testID="photos-empty">
          No progress photos yet.
        </Text>
      ) : (
        <View style={styles.grid} testID="photo-tiles">
          {newestFirst.map((photo) => (
            <View key={photo.id} style={[styles.cell, { width: `${100 / columns}%` }]} testID={`photo-${photo.id}`}>
              <PhotoTile photo={photo}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${poseLabel(photo.pose)} photo from ${dayText(photo.day)}`}
                  testID={`photo-remove-${photo.id}`}
                  onPress={() => {
                    setRemoving(photo.id);
                    setAskPose(false);
                    setMessage('');
                  }}
                  style={({ pressed }) => [styles.remove, pressed && { opacity: 0.7 }]}>
                  <Icon name="close" size={18} />
                </Pressable>
              </PhotoTile>
              <Text style={[type.label, styles.date]} numberOfLines={1}>
                {dayText(photo.day)}
              </Text>
            </View>
          ))}
        </View>
      )}
      {toRemove ? (
        <View style={[styles.ask, styles.askDanger]} testID="remove-photo-confirm" role="alertdialog" aria-label="Remove this photo?">
          <Text style={type.bodyBold}>Remove this photo? This can&apos;t be undone.</Text>
          <Text style={type.small}>
            {poseLabel(toRemove.pose)} photo from {dayText(toRemove.day)}
          </Text>
          <View style={styles.askRow}>
            <SmallButton
              label="Remove"
              danger
              accessibilityLabel={`Remove the ${poseLabel(toRemove.pose)} photo from ${dayText(toRemove.day)}`}
              testID="remove-photo-yes"
              style={styles.askButton}
              onPress={() => {
                deletePhotos([toRemove.id]);
                setRemoving(null);
                setMessage(`Removed the ${poseLabel(toRemove.pose)} photo from ${dayText(toRemove.day)}.`);
              }}
            />
            <SmallButton label="Cancel" accessibilityLabel="Cancel and keep the photo" testID="remove-photo-no" style={styles.askButton} onPress={() => setRemoving(null)} />
          </View>
        </View>
      ) : null}
      <SmallButton
        label="Compare with my last photo"
        testID="compare-last"
        onPress={() => (pro ? open(screens.progressPhotos.path) : setLocked(true))}
      />
      {locked && !pro ? (
        <LockedCard testID="locked-compare" text="Go Pro to see your last photo next to today's and what changed." />
      ) : null}
      {pro ? (
        <SwitchRow
          label="Photo comparison permission"
          hint={
            profile.photoPermission === 'allowed'
              ? 'On: you allowed photos to be compared. Turn off to take it back.'
              : 'Off: no comparison runs. You are asked again before the next one.'
          }
          on={profile.photoPermission === 'allowed'}
          disabled={profile.photoPermission !== 'allowed'}
          onChange={() => {
            setPhotoPermission('unasked');
            setMessage('Permission taken back. No comparison runs until you allow it again.');
          }}
          testID="photo-permission"
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
  cell: { padding: spacing.xs, gap: 4 },
  date: { textAlign: 'center' },
  ask: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.background },
  askDanger: { borderColor: '#5A2A26' },
  askRow: { flexDirection: 'row', gap: spacing.sm },
  askButton: { flex: 1, minWidth: 0 },
  remove: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: colors.line,
  },
});
