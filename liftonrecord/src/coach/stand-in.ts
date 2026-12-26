/**
 * STAND-IN for the AI coach service (GYM-19.1, GYM-79.2, GYM-78.2).
 * There is no AI service yet. Every reply on screen 10 comes from this file: a few canned answers picked by
 * simple word matching, one suggested next workout with two changed versions, and one critique.
 * Nothing here calls a server or a model. The coach edge function (Claude API, server side only) replaces it.
 * Exercise ids are real library ids, so cards open real exercises and Add to today's workout adds real picks.
 */

/** One exercise the coach suggests, with its numbers. Weight is in pounds; 0 is bodyweight. */
export type CoachExercise = {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weightLb: number;
  reason: string;
};

/** What a canned answer holds. `advice` adds the not medical advice line under it. */
export type CannedReply = {
  text: string;
  suggestions?: CoachExercise[];
  advice: boolean;
};

export const notMedicalAdvice = 'Not medical advice. Stop if anything hurts.';

/** The three quick questions (GYM-79). */
export const quickQuestions = ['Plan my week', 'Swap an exercise', 'How many sets?'] as const;

/** The legs answer in the saved conversation, with the three cards from the mockup. */
const legsSuggestions: CoachExercise[] = [
  { id: 'dumbbell-front-squat', name: 'Dumbbell Front Squat', sets: 4, reps: 8, weightLb: 45, reason: 'Squat pattern without loading your back.' },
  { id: 'dumbbell-stiff-leg-deadlift', name: 'Dumbbell Stiff-Leg Deadlift', sets: 3, reps: 10, weightLb: 40, reason: 'Hamstrings, two days after your deadlifts.' },
  { id: 'sit-up', name: 'Sit-up', sets: 3, reps: 15, weightLb: 0, reason: 'Core finisher.' },
];

/** The conversation a Pro person sees the first time (the saved conversation in the mockup). */
export const savedConversation: { from: 'me' | 'coach'; reply: CannedReply }[] = [
  { from: 'me', reply: { text: 'What should I do for legs today?', advice: false } },
  {
    from: 'coach',
    reply: {
      text: 'You squatted 12 days ago and deadlifted 3 days ago, so keep the back light today. Try these three:',
      suggestions: legsSuggestions,
      advice: true,
    },
  },
];

/** The proposed next workout and the versions "Change it" moves through, in order (GYM-178). */
export const proposalVersions: CoachExercise[][] = [
  [
    { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: 4, reps: 8, weightLb: 160, reason: 'You hit 4 x 8 at 155 lb. Add 5 lb.' },
    { id: 'pull-up', name: 'Pull-up', sets: 3, reps: 8, weightLb: 0, reason: 'Balances the pressing.' },
    { id: 'dumbbell-lateral-raise', name: 'Dumbbell Lateral Raise', sets: 3, reps: 12, weightLb: 15, reason: 'A favorite you have not done yet.' },
  ],
  [
    { id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', sets: 3, reps: 10, weightLb: 60, reason: 'Swapped in for the barbell, as you asked.' },
    { id: 'pull-up', name: 'Pull-up', sets: 3, reps: 8, weightLb: 0, reason: 'Balances the pressing.' },
    { id: 'dumbbell-lateral-raise', name: 'Dumbbell Lateral Raise', sets: 3, reps: 12, weightLb: 15, reason: 'A favorite you have not done yet.' },
  ],
  [
    { id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', sets: 3, reps: 10, weightLb: 60, reason: 'Swapped in for the barbell.' },
    { id: 'pull-up', name: 'Pull-up', sets: 3, reps: 8, weightLb: 0, reason: 'Balances the pressing.' },
    { id: 'push-up', name: 'Push-up', sets: 3, reps: 15, weightLb: 0, reason: 'A shorter finish, as you asked.' },
  ],
];

/** The critique of the workout just done (GYM-78), filled with that workout's name. */
export function critique(workoutName: string): { good: string; change: string } {
  return {
    good: `${workoutName}: every planned set was done, and your bench press matched last time.`,
    change: 'Your last set of push-ups dropped to 9 reps. Rest a little longer before it, or start with 12.',
  };
}

/** The form check reply to the stand-in video (GYM-47, GYM-79). Times are seconds into the clip. */
export const formCheck = {
  title: 'My front squat',
  seconds: 14,
  good: [{ at: 3, text: 'Elbows stay high and the bar path is straight.' }],
  fix: [
    { at: 7, text: 'Your heels lift at the bottom. Try a slightly wider stance.' },
    { at: 11, text: 'You lean forward coming up. Keep your chest up.' },
  ],
};

/** Words that bring the safety answer instead of training advice (GYM-19). */
const painWords = ['pain', 'hurt', 'injur', 'sore joint', 'sharp', 'doctor', 'numb'];

/** The canned answer to one message. `about` is the exercise named by "About (exercise name): ", if any. */
export function replyTo(message: string): CannedReply {
  const text = message.toLowerCase();
  if (painWords.some((word) => text.includes(word))) {
    return {
      text: 'Please stop that exercise for now. I cannot check an injury. See a doctor or a physical therapist before you train it again.',
      advice: false,
    };
  }
  if (text.startsWith('plan my week')) {
    return {
      text: 'From your logs: chest and back yesterday, legs 12 days ago. Monday legs, Wednesday chest and shoulders, Friday back and arms. Keep 4 sets of 10 on each.',
      advice: true,
    };
  }
  if (text.startsWith('swap an exercise')) {
    return {
      text: 'Your deadlift has stayed at 110 kg for 3 sessions. Swap it for this next time, then come back to it:',
      suggestions: [
        { id: 'dumbbell-romanian-deadlift', name: 'Dumbbell Romanian Deadlift', sets: 3, reps: 10, weightLb: 50, reason: 'Same pattern, lighter on the lower back.' },
      ],
      advice: true,
    };
  }
  if (text.startsWith('how many sets')) {
    return {
      text: 'For muscle size, 3 to 4 hard sets per exercise and about 10 to 20 sets per muscle group each week. Your standard of 4 sets of 10 fits that.',
      advice: true,
    };
  }
  if (text.includes('heavier')) {
    return {
      text: 'Your front squat moved well last time. Go a little heavier today:',
      suggestions: [
        { id: 'dumbbell-front-squat', name: 'Dumbbell Front Squat', sets: 4, reps: 8, weightLb: 55, reason: 'Up 10 lb from 45 lb, same sets and reps.' },
      ],
      advice: true,
    };
  }
  if (text.includes('legs')) {
    return { text: 'For legs today, keep the back light. Try these three:', suggestions: legsSuggestions, advice: true };
  }
  const about = /^about (.+?):/i.exec(message);
  if (about) {
    return {
      text: `${about[1]}: keep the same weight until every set reaches the top of your rep range, then add 5 lb. Move slowly on the way down.`,
      advice: true,
    };
  }
  return {
    text: 'Here is what I can tell from your logs: you trained chest yesterday and have 3 favorites. Ask me to plan your week, swap an exercise or set your sets and reps.',
    advice: true,
  };
}

/** What Talk puts in the message box, since there is no speech service yet (GYM-79.3). */
export const heardWords = 'How many sets should I do for chest?';
