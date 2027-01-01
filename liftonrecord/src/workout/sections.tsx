/**
 * The lower sections of the Workout screen, in the GYM-60 order: Why it works, Your stats,
 * Easier harder similar, Watch it done, the suggestion box and Comments. No server exists yet,
 * so each works on stand-in data in this session only (see stand-in.ts).
 */

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type LayoutChangeEvent } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { areTimes, isTimed, timeText as minutesText } from '@/exercises/timed';
import type { Exercise } from '@/pick/library';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';
import { useTodayWorkout, type PlannedSet } from '@/state/today-workout';
import { BarChart } from '@/stats/bar-chart';
import { allWorkouts, rangeStops } from '@/stats/data';
import { RangeSlider, rangeIds } from '@/stats/range-slider';

import { formatNumber } from './sets';
import { useAppTeamAdmin } from './app-team';
import { appTeamDraft, appTeamPostedText, appTeamReply, canReplyAsAppTeam, commentThreads } from './comment-threads';
import { addWaiting, commentsFor, newCommentId, setComments, toggleLike, useCommunity } from './community';
import { timeText, youTubeId, type Comment } from './stand-in';
import { hasOwnDrag } from './use-exercise-swipe';
import { suggestionKinds } from './suggestion-limit';
import { saveSuggestion } from './suggestions';
import { Chip, LinkButton, Note, Section, styles as ui } from './ui';
import { openingStop, rangeStats, sessionsFor, type StatsBar } from './your-stats';
import { WatchItDone } from './watch-it-done';

type Layout = (event: LayoutChangeEvent) => void;

// Why it works (GYM-58.4, GYM-39.6) lives in its own file.
export { WhyItWorks } from './why-it-works-section';

/** The slider stop Your stats shows, kept while the app is open, so switching exercise keeps the range (GYM-61). */
let yourStatsStop = openingStop;

/**
 * Your stats (GYM-61, GYM-84, GYM-65.5): the person's own stats for the exercise on screen, from every finished
 * workout and the history (the same list as the Stats page) plus the workout in progress, for one stop of the
 * shared eleven-stop slider. Checking off a set updates everything at once.
 */
export function YourStats({
  plan,
  id,
  name,
  units,
  rows,
  onLayout,
  onAllStats,
  onGoPro,
}: {
  plan: 'free' | 'pro';
  id: string;
  name: string;
  units: 'lb' | 'kg';
  rows: PlannedSet[];
  onLayout?: Layout;
  /** Left out where leaving the page would lose the person's place (GYM-389): the link is not shown then. */
  onAllStats?: () => void;
  onGoPro: () => void;
}) {
  const session = useSession();
  const today = useTodayWorkout();
  const [stop, setStopState] = useState(yourStatsStop);
  if (plan === 'free') {
    return (
      <Section title="Your stats" testID="your-stats" onLayout={onLayout}>
        <View style={styles.locked} testID="stats-locked">
          <Icon name="lock" size={28} color={colors.accent} />
          <Text style={[type.bodyBold, styles.center]}>Your stats for {name} are part of Pro</Text>
          <Text style={[type.small, styles.center]}>Best set, estimated one-rep max, sessions and the chart.</Text>
          <Button label="Go Pro" variant="primary" testID="stats-go-pro" onPress={onGoPro} />
        </View>
      </Section>
    );
  }
  const setStop = (next: number) => {
    yourStatsStop = next;
    setStopState(next);
  };
  const { days, spoken: rangeWord } = rangeStops[stop];
  // Logged by time: the same card in minutes, where a bodyweight exercise shows reps (GYM-471).
  const timed = areTimes(rows) || (rows.length === 0 && isTimed(id));
  const stats = rangeStats(sessionsFor(allWorkouts(today.finished, session.history, units), id, rows, timed), days, units, undefined, timed);
  const { bars, best, bodyweight } = stats;
  const spokenSet = (weight: number, reps: number) => (timed ? minutesText(reps) : weight > 0 ? `${formatNumber(weight)} ${units} for ${formatNumber(reps)} reps` : `bodyweight for ${formatNumber(reps)} reps`);
  const what = timed ? 'Minutes' : bodyweight ? 'Reps in the top set' : 'Top set';
  const logged = bars.filter((bar) => !bar.blank);
  // Many sessions make thin bars with no room for words: the first and last date go under them instead (GYM-358).
  const crowded = bars.length > 8;
  const hasBlank = logged.length < bars.length;
  const valueText = (bar: StatsBar) => (bar.blank || crowded ? '' : formatNumber(bodyweight ? bar.reps : bar.weight));
  // A blank day has no reps, so with blanks the reps go under the date and not on a line.
  const labelText = (bar: StatsBar) => (crowded ? '' : timed && days <= 1 ? 'Today' : hasBlank && !bar.blank && !bodyweight ? `${bar.label}\n${formatNumber(bar.reps)} reps` : bar.label);
  return (
    <Section title="Your stats" testID="your-stats" onLayout={onLayout}>
      {stats.comparison ? (
        <Text style={type.bodyBold} testID="stats-compare" accessibilityLiveRegion="polite">
          {stats.comparison}
        </Text>
      ) : null}
      <View {...hasOwnDrag}>
        <RangeSlider value={stop} onChange={setStop} rangeWord={rangeWord} ids={rangeIds} />
      </View>
      <View style={styles.numbers} testID="stats-numbers">
        <Stat label={timed ? 'Longest' : 'Best set'} testID="stats-best" value={best ? (timed ? minutesText(best.reps) : best.weight > 0 ? `${formatNumber(best.weight)} ${units} × ${formatNumber(best.reps)}` : `Bodyweight × ${formatNumber(best.reps)}`) : 'None yet'} />
        {timed ? null : <Stat label="Est. one-rep max" testID="stats-one-rep-max" value={stats.oneRepMax > 0 ? `${formatNumber(stats.oneRepMax)} ${units}` : 'None yet'} />}
        <Stat label="Sessions" testID="stats-sessions" value={String(stats.sessions)} />
      </View>
      <BarChart
        framed={false}
        testID="stats-chart"
        title={days <= 1 && !timed ? `Today's sets, ${name}` : `${what}, ${name}`}
        note={stats.enoughHistory ? undefined : 'Do this exercise again to see your progress'}
        emptyText={stats.enoughHistory ? 'Nothing logged in this range.' : timed ? 'Log your time to see it here.' : 'Check off a set to see it here.'}
        barLegend={timed ? 'Bars: minutes, today in orange' : bodyweight ? 'Bars: reps (bodyweight), today in orange' : `${units === 'lb' ? 'Pounds' : 'Kilograms'} (bars), today in orange`}
        lineLegend={bodyweight || crowded || hasBlank ? undefined : 'Reps (line)'}
        summary={`${what} of ${name}, ${rangeWord}: ${logged.length ? logged.map((bar) => `${bar.label} ${spokenSet(bar.weight, bar.reps)}`).join('; ') : 'nothing logged'}`}
        bars={bars.map((bar) => ({
          key: bar.key,
          label: labelText(bar),
          blank: bar.blank,
          value: bodyweight ? bar.reps : bar.weight,
          valueText: valueText(bar),
          ...(bodyweight || crowded || hasBlank ? {} : { line: bar.reps }),
          highlight: bar.today,
          spoken: `${bar.label}${bar.today && bar.label !== 'Today' ? ', today' : ''}: ${bar.blank ? 'nothing logged' : spokenSet(bar.weight, bar.reps)}`,
        }))}
      />
      {crowded ? (
        <View style={styles.chartDates} testID="stats-chart-dates">
          <Text style={type.small}>{bars[0].label}</Text>
          <Text style={type.small}>{bars[bars.length - 1].label}</Text>
        </View>
      ) : null}
      {onAllStats ? <LinkButton label="All your stats" testID="all-stats" onPress={onAllStats} /> : null}
    </Section>
  );
}

function Stat({ label, value, testID }: { label: string; value: string; testID?: string }) {
  return (
    <View style={styles.stat} testID={testID}>
      <Text style={type.label}>{label}</Text>
      <Text style={type.bodyBold}>{value}</Text>
    </View>
  );
}

export function Related({
  related,
  onLayout,
  onAll,
  onSwap,
  onAdd,
  canChange,
}: {
  related: { easier: Exercise[]; harder: Exercise[]; similar: Exercise[] };
  onLayout?: Layout;
  onAll: () => void;
  onSwap: (id: string) => void;
  /** False when it is already in today's workout. */
  onAdd: (id: string) => boolean;
  /** False when the exercise on screen is not in today's workout, so there is nothing to swap. */
  canChange: boolean;
}) {
  const [chosen, setChosen] = useState('');
  const [message, setMessage] = useState('');
  const card = (exercise: Exercise, kind: string) => {
    const on = chosen === exercise.id;
    return (
      <Pressable
        key={exercise.id}
        accessibilityRole="button"
        accessibilityLabel={`${kind}: ${exercise.name}`}
        accessibilityState={{ selected: on }}
        aria-pressed={on}
        testID={`related-${exercise.id}`}
        onPress={() => {
          setChosen(on ? '' : exercise.id);
          setMessage('');
        }}
        style={({ pressed }) => [styles.relCard, on && styles.relOn, pressed && ui.pressed]}>
        <Text style={type.label}>{kind}</Text>
        <Text numberOfLines={2} style={type.bodyBold}>
          {exercise.name}
        </Text>
      </Pressable>
    );
  };
  return (
    <Section title="Easier, harder, similar" testID="related" onLayout={onLayout}>
      <View style={styles.relGrid}>
        {related.easier.map((e) => card(e, 'Easier'))}
        {related.harder.map((e) => card(e, 'Harder'))}
      </View>
      <Text style={type.bodyBold}>Similar exercises</Text>
      <View style={styles.relGrid}>{related.similar.map((e) => card(e, 'Similar'))}</View>
      <Text style={type.small}>Stand-in picks from the same muscle group until the catalog links exercises (GYM-54).</Text>
      <Note text={message} testID="related-message" />
      <View style={ui.row}>
        <Button
          label="Swap it in for this exercise"
          lines={2}
          variant="secondary"
          testID="related-swap"
          style={styles.grow}
          onPress={() => {
            if (!chosen) return setMessage('Pick an exercise above first.');
            if (!canChange) return setMessage('This exercise is not in today’s workout.');
            onSwap(chosen);
            setChosen('');
            setMessage('Swapped in.');
          }}
        />
        <Button
          label="Add it to today's workout"
          variant="secondary"
          testID="related-add"
          style={styles.grow}
          onPress={() => {
            if (!chosen) return setMessage('Pick an exercise above first.');
            const added = onAdd(chosen);
            setChosen('');
            setMessage(added ? 'Added to the end of today’s workout.' : 'That one is already in today’s workout.');
          }}
        />
      </View>
      <LinkButton label="All exercises" testID="related-all" onPress={onAll} />
    </Section>
  );
}

export function Videos({ id, name, onLayout, children }: { id: string; name: string; onLayout?: Layout; children?: ReactNode }) {
  const [link, setLink] = useState('');
  const [message, setMessage] = useState('');
  const community = useCommunity();
  const mine = community.waiting[id] ?? [];
  const add = () => {
    const videoId = youTubeId(link);
    if (!link.trim()) return setMessage('Paste a YouTube link first.');
    if (!videoId) return setMessage('That is not a YouTube link.');
    if (mine.includes(videoId)) return setMessage('That video is already added to this exercise.');
    const total = Object.values(community.waiting).reduce((sum, list) => sum + list.length, 0);
    if (total >= 5) return setMessage('Up to 5 links can wait for review at a time.');
    addWaiting(id, videoId);
    setLink('');
    setMessage('Thanks. Your link shows to everyone once the app team approves it.');
  };
  return (
    <Section title="Watch it done" testID="videos" onLayout={onLayout}>
      <WatchItDone exerciseId={id} name={name} />
      {mine.map((videoId) => (
        <Text key={videoId} style={type.small} testID="video-waiting">
          youtu.be/{videoId}: Waiting for review
        </Text>
      ))}
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel="Add a YouTube link"
          placeholder="Paste a YouTube link"
          placeholderTextColor={colors.textMuted}
          testID="video-link"
          value={link}
          onChangeText={setLink}
          onSubmitEditing={add}
          style={styles.input}
        />
        <Button label="Add" variant="secondary" testID="video-add" onPress={add} />
      </View>
      <Note text={message} testID="video-message" />
      {children}
    </Section>
  );
}

/** GYM-16.2: Send saves the suggestion (see suggestions.ts); one per kind per exercise per day (suggestion-limit.ts). */
export function SuggestionBox({ id, name, at }: { id: string; name: string; at: number }) {
  const [kind, setKind] = useState<string>('');
  const [textValue, setText] = useState('');
  const [moment, setMoment] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const send = () => {
    const answer = saveSuggestion({ exerciseId: id, exerciseName: name, kind, details: textValue, momentSeconds: moment });
    setMessage(answer.message);
    if (answer.ok) setSent(true);
    if (!answer.ok) return;
    setText('');
    setKind('');
    setMoment(null);
  };
  return (
    <Section title="Something wrong with this exercise?" testID="suggestion-box">
      <Text style={type.small}>Private to the app team.</Text>
      <View style={ui.row}>
        {suggestionKinds.map(({ label }) => (
          <Chip key={label} label={label} selected={kind === label} testID={`suggest-type-${label.replace(/ /g, '-')}`} onPress={() => setKind(kind === label ? '' : label)} />
        ))}
      </View>
      <TextInput
        accessibilityLabel="What should change?"
        placeholder="What should change?"
        placeholderTextColor={colors.textMuted}
        testID="suggest-text"
        value={textValue}
        onChangeText={(value) => setText(value.slice(0, 1000))}
        maxLength={1000}
        multiline
        style={[styles.input, styles.multi]}
      />
      <Text style={type.small}>{textValue.length} of 1,000</Text>
      <View style={ui.row}>
        <Chip
          label={moment === null ? `Mark the moment (${timeText(at)})` : `Moment marked: ${timeText(moment)}`}
          testID="suggest-moment"
          selected={moment !== null}
          onPress={() => setMoment(moment === null ? at : null)}
        />
      </View>
      <Button label="Send suggestion" variant="primary" testID="suggest-send" onPress={send} />
      <Note text={message} testID="suggest-message" />
      {sent ? <LinkButton label="See My suggestions" testID="suggest-see-mine" onPress={() => open(`${screens.profile.path}?part=suggestions`)} /> : null}
    </Section>
  );
}

const pageSize = 20;

export function Comments({ id, profileName, onLayout }: { id: string; profileName: string; onLayout?: Layout }) {
  const [sort, setSort] = useState<'newest' | 'liked'>('newest');
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState('');
  const [shown, setShown] = useState(pageSize);
  const [message, setMessage] = useState('');
  // GYM-15.4: the comment the admin is answering as the App team, if any.
  const [teamReplyTo, setTeamReplyTo] = useState('');
  const isAdmin = useAppTeamAdmin();
  const community = useCommunity();
  const list = commentsFor(community, id);
  const sorted = commentThreads(list, sort);
  const teamParent = isAdmin ? list.find((c) => c.id === teamReplyTo) : undefined;
  const update = (next: Comment[]) => setComments(id, next);
  const post = () => {
    if (!draft.trim()) return setMessage('Write something first.');
    if (teamParent && !editing) {
      const reply = appTeamReply(teamParent, draft, profileName, newCommentId());
      if (reply) update([reply, ...list.map((c) => ({ ...c, minutesAgo: c.minutesAgo + 1 }))]);
      setTeamReplyTo('');
      setMessage(appTeamPostedText(teamParent));
    } else if (editing) {
      update(list.map((c) => (c.id === editing ? { ...c, text: draft.trim() } : c)));
      setEditing('');
      setMessage('Comment changed.');
    } else {
      update([{ id: newCommentId(), author: profileName, text: draft.trim(), minutesAgo: 0, likes: 0, mine: true }, ...list.map((c) => ({ ...c, minutesAgo: c.minutesAgo + 1 }))]);
      setSort('newest');
      setMessage('Posted.');
    }
    setDraft('');
  };
  return (
    <Section title="Comments" testID="comments" onLayout={onLayout}>
      <View style={ui.row}>
        <Chip label="Newest" selected={sort === 'newest'} testID="comments-newest" onPress={() => setSort('newest')} />
        <Chip label="Most liked" selected={sort === 'liked'} testID="comments-liked" onPress={() => setSort('liked')} />
      </View>
      <TextInput
        accessibilityLabel={editing ? 'Change your comment' : 'Add a public comment'}
        placeholder="Add a public comment"
        placeholderTextColor={colors.textMuted}
        testID="comment-text"
        value={draft}
        onChangeText={setDraft}
        multiline
        style={[styles.input, styles.multi]}
      />
      {teamParent && !editing ? (
        <View style={styles.teamNote} testID="comment-team-replying">
          <AppTeamBadge />
          <Text style={[type.small, styles.grow]}>Replying to {teamParent.author}. They get a notice.</Text>
        </View>
      ) : null}
      <View style={ui.row}>
        <Button label={editing ? 'Save comment' : teamParent ? 'Post as app team' : 'Post comment'} variant="primary" testID="comment-post" onPress={post} style={styles.grow} />
        {editing || teamParent ? (
          <Button
            label="Cancel"
            variant="quiet"
            testID="comment-cancel"
            onPress={() => {
              setEditing('');
              setTeamReplyTo('');
              setDraft('');
            }}
          />
        ) : null}
      </View>
      <Text style={type.small}>Comments are public.</Text>
      <Note text={message} testID="comment-message" />
      <View style={styles.comments} testID="comment-list">
        {sorted.slice(0, shown).flatMap((thread) => [thread.comment, ...thread.replies]).map((c) => {
          const isLiked = community.liked.includes(`${id}:${c.id}`);
          const parent = c.replyTo ? list.find((x) => x.id === c.replyTo) : undefined;
          return (
            <View key={c.id} style={[styles.comment, parent && styles.reply]} testID={`comment-${c.id}`}>
              <View style={styles.author}>
                <Text style={type.bodyBold}>{c.author}</Text>
                {c.appTeam ? <AppTeamBadge testID={`comment-badge-${c.id}`} /> : null}
              </View>
              {parent ? <Text style={type.small}>Reply to {parent.author}</Text> : null}
              <Text style={type.body}>{c.text}</Text>
              <View style={styles.commentActions}>
                <Chip
                  label={`Like ${c.likes}`}
                  accessibilityLabel={isLiked ? `Take back your like, ${c.likes} likes` : `Like, ${c.likes} likes`}
                  selected={isLiked}
                  testID={`comment-like-${c.id}`}
                  onPress={() => toggleLike(id, c.id)}
                />
                {c.mine ? (
                  <>
                    <Chip
                      label="Edit"
                      testID={`comment-edit-${c.id}`}
                      onPress={() => {
                        setEditing(c.id);
                        setTeamReplyTo('');
                        setDraft(c.text);
                      }}
                    />
                    <Chip
                      label="Delete"
                      testID={`comment-delete-${c.id}`}
                      onPress={() => {
                        update(list.filter((x) => x.id !== c.id));
                        setMessage('Comment deleted.');
                      }}
                    />
                  </>
                ) : (
                  <>
                    <Chip label="Reply" accessibilityLabel={`Reply to ${c.author}`} testID={`comment-reply-${c.id}`} onPress={() => { setTeamReplyTo(''); setDraft(`@${c.author} `); }} />
                    {canReplyAsAppTeam(isAdmin, c) ? (
                      <Chip
                        label="Reply as app team"
                        accessibilityLabel={`Reply to ${c.author} as the app team`}
                        testID={`comment-team-reply-${c.id}`}
                        onPress={() => {
                          setEditing('');
                          setTeamReplyTo(c.id);
                          setDraft(appTeamDraft(c));
                          setMessage('');
                        }}
                      />
                    ) : null}
                    <Chip label="Report" accessibilityLabel={`Report the comment by ${c.author}`} testID={`comment-report-${c.id}`} onPress={() => setMessage('Sent to the app team. Nothing is hidden.')} />
                  </>
                )}
              </View>
            </View>
          );
        })}
      </View>
      {sorted.length > shown ? <Button label="Show more" variant="secondary" testID="comments-more" onPress={() => setShown(shown + pageSize)} /> : null}
    </Section>
  );
}

/** The orange App team badge on replies from Ryan's admin account (GYM-15.4). */
function AppTeamBadge({ testID }: { testID?: string }) {
  return (
    <View style={styles.badge} testID={testID} accessibilityLabel="App team">
      <Text style={styles.badgeText}>App team</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chartDates: { flexDirection: 'row', justifyContent: 'space-between' },
  center: { textAlign: 'center' },
  locked: { alignItems: 'center', gap: spacing.sm, padding: spacing.lg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.accentSoft },
  numbers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stat: { flexGrow: 1, flexBasis: 120, gap: 2, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  relGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  relCard: { flexGrow: 1, flexBasis: 140, minHeight: touchTarget + 20, gap: 2, padding: spacing.md, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  relOn: { borderColor: colors.accent },
  grow: { flexGrow: 1, flexBasis: 200 },
  inputRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  input: {
    flexGrow: 1,
    flexBasis: 200,
    minHeight: touchTarget + 4,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  multi: { minHeight: 88, paddingTop: spacing.sm, textAlignVertical: 'top' },
  comments: { gap: spacing.sm },
  comment: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  commentActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  reply: { marginLeft: spacing.lg, borderLeftWidth: 3, borderLeftColor: colors.accent },
  author: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  badge: { backgroundColor: colors.accent, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  teamNote: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.accentSoft },
});
