/**
 * Stand-in people, friends, friend requests and activity posts for Social (screen 8).
 * Nothing here comes from a server and nothing is sent anywhere. The friendships data,
 * the people search, the activity feed and the contact matching (GYM-20.1, GYM-20.4, GYM-158)
 * replace it when the server is built.
 *
 * A test can set the starting values in the address:
 * - ?social=new: a brand new person with no friends, no requests and no posts.
 * - ?social=first: no friends yet and one request, to see the Share with friends screen.
 * - ?social=many: 15 friends and 9 requests, to see Show more.
 * - ?contacts=none: Allow contacts finds nobody. ?contacts=refused: the phone's own prompt is refused.
 * - ?facebook=none, ?google=none: connecting finds nobody.
 */

/** What a person turned on for friends (GYM-20). Everything is off for a new person. */
export type Sharing = {
  workouts: boolean;
  stats: boolean;
  bodyWeight: boolean;
  photos: boolean;
  leaderboards: boolean;
};

export type Person = {
  id: string;
  /** What others see: profile name and number (GYM-11). */
  profileName: string;
  /** Private. Used only to match a search, never shown (GYM-20). */
  realName: string;
  email: string;
  /** "Let people find me" (GYM-20). Off means search and contact matches never show them. */
  findable: boolean;
  sharing: Sharing;
  /** Stand-in lines shown on their profile page for the parts they turned on. */
  shown: Partial<Record<keyof Sharing, string>>;
};

const none: Sharing = { workouts: false, stats: false, bodyWeight: false, photos: false, leaderboards: false };

export const people: Person[] = [
  {
    id: 'jordan',
    profileName: 'Jordan#0412',
    realName: 'Jordan Reyes',
    email: 'jordan@example.com',
    findable: true,
    sharing: { workouts: true, stats: true, bodyWeight: false, photos: true, leaderboards: true },
    shown: {
      workouts: '4 workouts in the last 7 days',
      stats: 'Best bench press: 225 lb',
      photos: 'Posts comparisons to friends',
      leaderboards: 'Joined friend leaderboards',
    },
  },
  {
    id: 'maya',
    profileName: 'Maya#2090',
    realName: 'Maya Chen',
    email: 'maya@example.com',
    findable: true,
    sharing: { ...none, workouts: true },
    shown: { workouts: '3 workouts in the last 7 days' },
  },
  {
    id: 'dre',
    profileName: 'Dre#1188',
    realName: 'Andre Watts',
    email: 'dre@example.com',
    findable: true,
    sharing: { ...none, workouts: true, stats: true },
    shown: { workouts: '12 day streak', stats: 'Best deadlift: 405 lb' },
  },
  {
    id: 'long',
    profileName: 'TheIncrediblyLongProfileNameLifter#0099',
    realName: 'Pat Longname',
    email: 'pat@example.com',
    findable: true,
    sharing: none,
    shown: {},
  },
  {
    id: 'sky',
    profileName: 'Sky#3141',
    realName: 'Skyler Brooks',
    email: 'sky@example.com',
    findable: true,
    sharing: none,
    shown: {},
  },
  {
    id: 'casey',
    profileName: 'Casey#2201',
    realName: 'Casey Morgan',
    email: 'casey@example.com',
    findable: true,
    sharing: none,
    shown: {},
  },
  {
    id: 'riley',
    profileName: 'Riley#3030',
    realName: 'Riley Kim',
    email: 'riley@example.com',
    findable: true,
    sharing: none,
    shown: {},
  },
  {
    id: 'sam',
    profileName: 'Sam#0007',
    realName: 'Sam Ortiz',
    email: 'sam@example.com',
    findable: true,
    sharing: none,
    shown: {},
  },
  {
    // Turned off "Let people find me": search and matches never show this person.
    id: 'hidden',
    profileName: 'Morgan#5150',
    realName: 'Morgan Hale',
    email: 'morgan@example.com',
    findable: false,
    sharing: none,
    shown: {},
  },
];

/** Extra stand-in people for long lists (?social=many): lifter01 to lifter18. */
export const manyPeople: Person[] = Array.from({ length: 18 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0');
  return {
    id: `lifter${n}`,
    profileName: `Lifter${n}#10${n}`,
    realName: `Stand-in Lifter ${n}`,
    email: `lifter${n}@example.com`,
    findable: true,
    sharing: none,
    shown: {},
  };
});
people.push(...manyPeople);

export function personById(id: string): Person | undefined {
  return people.find((person) => person.id === id);
}

export type PostExercise = { name: string; sets: number; reps: number; weight?: string };

type PostBase = {
  id: string;
  /** A person id, or 'me' for the person's own post. */
  author: string;
  when: string;
  /** Kudos from other people. The person's own kudos is kept apart, so it can be taken back. */
  kudos: number;
};

export type Post =
  | (PostBase & { kind: 'record'; exercise: string; lift: string })
  | (PostBase & { kind: 'workout'; title: string; detail: string })
  | (PostBase & { kind: 'streak'; days: number })
  | (PostBase & {
      kind: 'shared';
      /** Workout, routine or rep scheme (GYM-25). */
      what: 'workout' | 'routine' | 'rep scheme';
      title: string;
      exercises: PostExercise[];
      saves: number;
      /** Weights show only when the friend included them. */
      withWeights: boolean;
    })
  | (PostBase & { kind: 'photos'; pose: string; before: string; after: string });

/** Newest first. Only friends' posts and the person's own show (GYM-20). */
export const standInPosts: Post[] = [
  { id: 'p1', kind: 'record', author: 'jordan', when: '2 h ago', kudos: 7, exercise: 'Barbell Bench Press', lift: '225 lb for 3 reps' },
  { id: 'p2', kind: 'photos', author: 'me', when: '5 h ago', kudos: 3, pose: 'Front', before: 'Sep 1', after: 'Dec 1' },
  { id: 'p3', kind: 'workout', author: 'maya', when: 'Yesterday', kudos: 4, title: 'Finished Legs', detail: '6 exercises, 52 min' },
  {
    id: 'p4',
    kind: 'shared',
    author: 'dre',
    when: 'Yesterday',
    kudos: 5,
    what: 'routine',
    title: 'Pull day',
    exercises: [
      { name: 'Barbell Deadlift', sets: 5, reps: 5, weight: '315 lb' },
      { name: 'Pull-up', sets: 4, reps: 8 },
      { name: 'Barbell Bent Over Row', sets: 4, reps: 10, weight: '155 lb' },
    ],
    saves: 12,
    withWeights: true,
  },
  { id: 'p5', kind: 'streak', author: 'dre', when: '2 days ago', kudos: 9, days: 12 },
  { id: 'p6', kind: 'photos', author: 'jordan', when: '3 days ago', kudos: 6, pose: 'Side', before: 'Aug 15', after: 'Nov 30' },
  {
    id: 'p7',
    kind: 'shared',
    author: 'maya',
    when: '4 days ago',
    kudos: 2,
    what: 'rep scheme',
    title: 'Pyramid 10-8-6-4-2',
    exercises: [{ name: 'Dumbbell Bench Press', sets: 5, reps: 6 }],
    saves: 3,
    withWeights: false,
  },
];

export const standInFriends = ['jordan', 'maya', 'dre'];
export const standInRequests = ['sky', 'long'];

/** Who each way of finding friends turns up (GYM-20, GYM-157, GYM-162). */
export const contactMatches = ['riley', 'sam'];
/** Contacts who are not on the app yet: they get an Invite button. Names stay on the phone. */
export const contactsNotOnApp = ['Chris P.', 'Aunt Linda'];
export const facebookMatches = ['casey'];
export const googleMatches = ['sam'];

/** Stand-in invite code. The server makes the real invite link (GYM-20.6). */
export const standInInviteCode = 'K7Q2-9XPM';
export function inviteLink(code: string): string {
  return `https://liftonrecord.example/invite/${code}`;
}
