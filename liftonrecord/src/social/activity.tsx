/**
 * Friends' activity (GYM-20, GYM-67, GYM-87, GYM-25, GYM-161, GYM-171, GYM-205): friends' personal
 * records, finished workouts, streaks, shared workouts and posted photo comparisons, newest first.
 * Each friend shows only what they chose to share. The stand-in posts are in stand-in.ts.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useSession } from '@/state/session';

import { type Post } from './stand-in';
import { kudosCount, nameOf, removePost, saveCopy, toggleKudos, useSocial, visiblePosts } from './store';
import { Card, SectionTitle, ShowMore, SmallButton, usePaged } from './ui';

export function Activity({ onOpenFriend }: { onOpenFriend: (id: string) => void }) {
  const social = useSocial();
  const session = useSession();
  const posts = visiblePosts(social, session.plan);
  const page = usePaged(posts);
  return (
    <View style={styles.section} testID="activity">
      <SectionTitle>{"Friends' activity"}</SectionTitle>
      {posts.length === 0 ? (
        <Card testID="activity-empty">
          <Text style={type.body}>Nothing here yet.</Text>
          <Text style={type.small}>When friends share workouts, records and streaks, they show here. Find friends below.</Text>
        </Card>
      ) : (
        page.shown.map((post) => <PostCard key={post.id} post={post} onOpenFriend={onOpenFriend} />)
      )}
      <ShowMore left={page.left} what="posts" onPress={page.more} testID="more-posts" />
    </View>
  );
}

function PostCard({ post, onOpenFriend }: { post: Post; onOpenFriend: (id: string) => void }) {
  const social = useSocial();
  const session = useSession();
  const mine = post.author === 'me';
  const name = mine ? session.profileName : nameOf(post.author);
  const count = kudosCount(post, social);
  const given = social.kudos.includes(post.id);
  const saved = social.saved.includes(post.id);
  const saves = post.kind === 'shared' ? post.saves + (saved ? 1 : 0) : 0;

  return (
    <Card testID={`post-${post.id}`}>
      <View style={styles.head}>
        {mine ? (
          <View style={styles.who}>
            <View style={styles.avatarSlot}>
              <Avatar name={name} />
            </View>
            <View style={styles.headText}>
              <Text style={type.bodyBold} testID={`post-name-${post.id}`}>
                You
              </Text>
              <Text style={type.small}>{post.when}</Text>
            </View>
          </View>
        ) : (
          // The round picture and the name are one button that opens the profile (GYM-161; picture: Ryan, 2026-12-07).
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open ${name}'s profile`}
            testID={`post-name-${post.id}`}
            onPress={() => onOpenFriend(post.author)}
            style={({ pressed }) => [styles.who, pressed && styles.pressed]}>
            <View style={styles.avatarSlot} testID={`post-avatar-${post.id}`}>
              <Avatar name={name} />
            </View>
            <View style={styles.headText}>
              <Text style={styles.name}>{name}</Text>
              <Text style={type.small}>{post.when}</Text>
            </View>
          </Pressable>
        )}
        {mine && post.kind === 'photos' ? (
          <SmallButton
            label="Remove"
            accessibilityLabel="Remove this post from your friends' view"
            testID={`post-remove-${post.id}`}
            onPress={() => removePost(post.id)}
          />
        ) : null}
      </View>

      <PostBody post={post} />

      <View style={styles.foot}>
        {mine ? (
          <Text style={type.small} testID={`kudos-${post.id}`}>
            {count === 1 ? '1 kudos' : `${count} kudos`}
          </Text>
        ) : (
          <SmallButton
            label={`Kudos ${count}`}
            accessibilityLabel={`${given ? 'Take back your kudos for' : 'Give kudos to'} ${name}, ${count} kudos`}
            pressed={given}
            testID={`kudos-${post.id}`}
            onPress={() => toggleKudos(post.id)}
          />
        )}
        {post.kind === 'shared' ? (
          <>
            <Text style={[type.small, styles.saves]} testID={`saves-${post.id}`}>
              {saves === 1 ? '1 save' : `${saves} saves`}
            </Text>
            <SmallButton
              label={saved ? 'Saved' : 'Save to my workouts'}
              accessibilityLabel={saved ? `${post.title} is saved to your workouts` : `Save a copy of ${post.title} to my workouts`}
              variant={saved ? 'secondary' : 'primary'}
              disabled={saved}
              testID={`save-${post.id}`}
              onPress={() => saveCopy(post.id)}
            />
          </>
        ) : null}
      </View>
    </Card>
  );
}

function PostBody({ post }: { post: Post }) {
  switch (post.kind) {
    case 'record':
      return (
        <View style={styles.body}>
          <Text style={styles.kind}>New personal record</Text>
          <Text style={type.bodyBold}>{post.exercise}</Text>
          <Text style={type.body}>{post.lift}</Text>
        </View>
      );
    case 'workout':
      return (
        <View style={styles.body}>
          <Text style={styles.kind}>Workout done</Text>
          <Text style={type.bodyBold}>{post.title}</Text>
          <Text style={type.body}>{post.detail}</Text>
        </View>
      );
    case 'streak':
      return (
        <View style={styles.body}>
          <Text style={styles.kind}>Streak</Text>
          <Text style={type.bodyBold}>{post.days} days in a row</Text>
        </View>
      );
    case 'shared':
      return (
        <View style={styles.body}>
          <Text style={styles.kind}>Shared a {post.what}</Text>
          <Text style={type.bodyBold}>{post.title}</Text>
          {post.exercises.map((exercise) => (
            <View key={exercise.name} style={styles.exercise}>
              <Text style={[type.body, styles.exerciseName]}>{exercise.name}</Text>
              <Text style={type.small}>
                {exercise.sets} x {exercise.reps}
                {post.withWeights && exercise.weight ? `, ${exercise.weight}` : ''}
              </Text>
            </View>
          ))}
        </View>
      );
    case 'photos':
      // Just the two photos with their dates, never the What changed text (GYM-171).
      return (
        <View style={styles.body}>
          <Text style={styles.kind}>Progress photos, {post.pose.toLowerCase()}</Text>
          <View style={styles.photos}>
            {[post.before, post.after].map((date) => (
              <View key={date} style={styles.photoBox} accessible accessibilityLabel={`${post.pose} photo from ${date}`}>
                <View style={styles.photo}>
                  <Text style={type.small}>{post.pose}</Text>
                </View>
                <Text style={type.label}>{date}</Text>
              </View>
            ))}
          </View>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  who: { flex: 1, minWidth: 0, minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatarSlot: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  headText: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
  pressed: { opacity: 0.7 },
  body: { gap: spacing.xs },
  kind: { fontFamily: fonts.bodySemiBold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.accent },
  exercise: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm, paddingVertical: 2 },
  exerciseName: { flexShrink: 1 },
  photos: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  photoBox: { flex: 1, gap: spacing.xs, maxWidth: 220 },
  photo: {
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  saves: { flex: 1, minWidth: 60 },
});
