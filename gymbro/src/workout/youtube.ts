/**
 * "Watch it done" videos per exercise (GYM-56, GYM-40.5): which YouTube videos show each exercise, their
 * thumbnails and the embedded player address. Videos are linked, never downloaded or re-hosted.
 *
 * Only video ids written down in the project's sources are listed here; none is made up:
 * - GYM-56 (issue #446): the eight test videos for the four model exercises, two channels each.
 * - docs/exercises/<exercise>/videos.md (GYM-40 research, 2026-11-26): rows rated a match or a variation.
 *   Rows rated "unsure" are left out (GYM-40: only exact matches and clearly labelled variations are shown).
 * Every video was chosen from its YouTube title, channel and description; no person has watched them yet
 * (GYM-56.4), so each one is marked `watched: false`. The server table (GYM-40.1, GYM-56.3) replaces this list.
 * This file has no imports so its unit test runs in plain Node (scripts/check-videos.py).
 */

export type VideoRating = 'match' | 'variation';

export type ExerciseVideo = {
  /** The 11-character YouTube video id. */
  id: string;
  title: string;
  channel: string;
  startSeconds?: number;
  /** Visual comparison with the animation. Human approval is tracked separately. */
  matchScore?: 1 | 2 | 3 | 4 | 5;
  rating: VideoRating;
  /** Where the id was written down. */
  source: string;
  /** True once a person has watched it and confirmed it shows the exercise (GYM-56.4). */
  watched: boolean;
};

const gym56 = 'GYM-56 (issue #446)';
const docs = (slug: string) => `docs/exercises/${slug}/videos.md`;

type Row = [id: string, title: string, channel: string, rating: VideoRating, matchScore?: ExerciseVideo['matchScore'], startSeconds?: number];

function rows(source: string, list: Row[]): ExerciseVideo[] {
  return list.map(([id, title, channel, rating, matchScore, startSeconds]) => ({
    id, title, channel, rating, source, watched: false, matchScore, startSeconds,
  }));
}

/** Videos by library exercise id, in the order they show: the first is the large card. */
const videosByExercise: Record<string, ExerciseVideo[]> = {
  // The four GYM-56 test exercises (the 3D model exercises).
  'close-grip-dumbbell-press': rows(gym56, [
    ['zZX5AGyg3VQ', 'How To: Close Grip Dumbbell Press | Save Your Shoulders!', 'HybridFitness', 'match'],
    ['hUZ85OKtuDQ', 'How To Do The Close Grip Bench Press With Dumbbells', 'Body Factory Bali', 'match'],
  ]),
  'dumbbell-floor-fly': rows(gym56, [
    ['Z2plyYaToHQ', 'How To Properly Do Dumbbell Floor Flys (No More Shoulder Pain)', 'Coach Nick Fitness', 'match'],
    ['fUWA_KAXKyQ', 'How to Dumbbell Floor Fly', 'Total Body Training', 'match'],
  ]),
  'dumbbell-gorilla-row': rows(gym56, [
    ['sIfC9QsjHys', 'How to Do Gorilla Rows (Kettlebell & Dumbbell)', 'Syracuse Fitness Center', 'match'],
    ['B1AUuOzWG5U', 'Gorilla Rows', 'The Barbell Physio', 'match'],
  ]),
  'dumbbell-pendlay-row': rows(gym56, [
    ['SePa6ADv1gM', 'DB Pendlay Row', 'Coach Kayne', 'match'],
    ['fFdEw3f6WaA', 'Dumbbell Pendlay Row. Strengthen Your Mid Back', 'Chris Borel', 'match'],
  ]),
  // GYM-40 research, Batch 1 (docs/exercises).
  'four-cone-single-foot-lateral-hops': rows(docs('four-cone-single-foot-lateral-hops'), [
    ['eYZRrckDdaQ', 'Next Level Single Leg Stability: Lateral Hurdle Hop and Stick', 'Next Level Rochester', 'variation'],
    ['lDGB171twKs', 'Hurdles - Single leg, Lateral', 'BEFORM Performance Physical Therapy', 'variation'],
    ['7aMbZAmd2qY', '1 Leg Lateral Hurdle Hop with Stick', 'Champion Physical Therapy and Performance', 'variation'],
    ['IjDguatdRKw', 'How To Do Single Leg Lateral Cone Hops (Exercise Demonstration Video and Guide)', 'Live Lean TV Daily Exercises', 'variation'],
  ]),
  'one-to-two-jump-box': rows(docs('one-to-two-jump-box'), [
    ['w5PUa6QYpe0', 'Single Leg Box Jump', 'OPEX Fitness', 'match', 4, 0],
    ['F5fZ3Qau74g', 'Single Leg Box Jump | A Tutorial', 'Signum Fitness & Nutrition', 'match', 4, 87],
    ['IUJnZTs1rKw', 'Single leg box jump (two foot landing)', 'Sean Buckley', 'match', 4, 0],
  ]),
  'one-two-stick-drill': rows(docs('one-two-stick-drill'), [
    ['jdMZABCRxDs', '1-2 Stick w/ Foward Movement', 'Morrill Performance - 4 Spheres Curriculum', 'variation'],
    ['-D67GfDpeUA', 'Lateral 1 2 March', 'Adirondack Club', 'variation'],
    ['QFSdjLw93sA', 'Lateral Shuffle Ladder Drill', 'SKLZ', 'variation'],
  ]),
  'one-two-three-back-drill': rows(docs('one-two-three-back-drill'), [
    ['WKPYMSu7EPQ', 'Box Cone Drill: Sprint Shuffle Back Pedal Shuffle', 'N1 Motion', 'variation'],
    ['uLZKpSWqbr8', 'Forward Backpedal Lateral Moving Cone Drill to Turn and Sprint', 'Dr. Joel Seedman', 'variation'],
    ['1dA2fkfBbTI', 'Triangle Drill', 'XCELER8 Athletics', 'variation'],
  ]),
  'three-leg-chaturanga-pose': rows(docs('three-leg-chaturanga-pose'), [
    ['vYRtAUou0zE', 'How To: Eka Pada Chaturanga // One Foot Yogi Push Up', 'Vision of Being', 'variation'],
    ['CwNtZLRPzIU', 'Eka Pada Chaturanga', 'Body and Shine Wellness', 'variation'],
    ['F9A7g1-lbOE', 'Day 7 Chaturanga Challenge: Eka Pada Chaturanga Dandasana Variation!', 'Bona Yoga', 'variation'],
  ]),
  'three-leg-dog-pose': rows(docs('three-leg-dog-pose'), [
    ['lb0nkqX7Ukg', 'Yoga Basics: Three-Legged Dog with Maria De Noda', 'Maria De Noda', 'match'],
    ['HpO1mproeGg', 'How To: Three Legged Down Dog Leg Lifts [Flexopedia Entry 62]', 'Dani Winks Flexibility', 'variation'],
  ]),
  'three-point-standing-hops': rows(docs('three-point-standing-hops'), [
    ['FoHzSPYsNgA', '4 Corner Hops, Hopping Exercise For Coordination And Multi-Directional Movement', 'Whats Up Dude', 'variation'],
    ['ck3RhZuHYNI', 'Lateral to Forward Hop', 'Made Possible Personal Training', 'variation'],
  ]),
  // Only one row that is not "unsure", so this exercise is on the "needs a second video" list.
  'three-quarter-sit-up': rows(docs('three-quarter-sit-up'), [
    ['Zn5RGEKTM5U', 'Bài tập cơ bụng 3/4 Sit-Up tại nhà hoàn hảo cho nam, nữ | iFitness.vn', 'iFitness.vn', 'variation'],
  ]),
  'three-second-sumo-squat': rows(docs('three-second-sumo-squat'), [
    ['3ysc3vqRNIk', 'sumo 3-2-1 tempo squats', 'Emma Terrazas', 'variation'],
    ['-E9FMiP1F5I', '4 Second Eccentric Sumo Squat', 'Fit With Melanie', 'variation'],
    ['ksmxuw3JDbQ', 'Exercise Tutorial: Bodyweight Sumo Squat', 'Travis Tarrant', 'variation'],
  ]),
  'two-to-one-jump-box': rows(docs('two-to-one-jump-box'), [
    ['hCCp24Xavsg', 'How to: Double Leg to Single Leg Box Jump', 'Core Blend Training', 'match', 5, 13],
    ['kO6y4DS-z5E', 'Box Jump with Single Leg Landing', 'Will Levy', 'match', 5, 5],
    ['JXYT_gFdCDo', 'Standing Box Jump (Single Leg Landing) for Vertical Jump + Balance', 'Elevate Yourself', 'match', 4, 14],
    ['i1J2mZaF59M', 'Double Leg Jump to Single Leg Landing', 'Performance Herts', 'variation', 3, 3],
  ]),
};

const idPattern = /^[\w-]{11}$/;

/** True for a well-formed YouTube video id (11 letters, digits, - or _). */
export function isVideoId(id: string): boolean {
  return idPattern.test(id);
}

/**
 * The videos for an exercise, the large card first. A malformed id is never shown. When the first two come
 * from the same channel, the first video from another channel moves up to second place, so the large card
 * and the first list card show two different people (GYM-56).
 */
export function videosFor(exerciseId: string): ExerciseVideo[] {
  const list = (videosByExercise[exerciseId] ?? []).filter((video) => isVideoId(video.id));
  if (list.length > 2 && list[0].channel === list[1].channel) {
    const other = list.findIndex((video, i) => i > 1 && video.channel !== list[0].channel);
    if (other > 0) list.splice(1, 0, ...list.splice(other, 1));
  }
  return list;
}

/** Every exercise id that has videos listed. */
export function exercisesWithVideos(): string[] {
  return Object.keys(videosByExercise);
}

/** How many different channels an exercise's videos come from. */
export function channelCount(list: readonly ExerciseVideo[]): number {
  return new Set(list.map((video) => video.channel.trim().toLowerCase())).size;
}

/** GYM-56: an exercise with videos needs at least two, from two different channels, or goes on this list. */
export function needsSecondVideo(list: readonly ExerciseVideo[]): boolean {
  return list.length > 0 && channelCount(list) < 2;
}

/** YouTube's own thumbnail photo for the video (480 by 360, exists for every public video). */
export function thumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/**
 * YouTube's embedded player, from the privacy-enhanced domain (no tracking cookies until play). It starts
 * playing at once because the person has just tapped the card, plays inline on phones and suggests no
 * videos from other channels at the end.
 */
export function embedUrl(id: string, startSeconds?: number): string {
  const start = startSeconds !== undefined && Number.isSafeInteger(startSeconds) && startSeconds > 0
    ? `&start=${startSeconds}`
    : '';
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1${start}`;
}

/** The video's page on YouTube, for "Watch on YouTube". */
export function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/** The copy for a video with no signal (CLAUDE.md, offline decision 2026-12-05). */
export const noConnectionMessage = 'No connection. The video will play when you are back online.';
