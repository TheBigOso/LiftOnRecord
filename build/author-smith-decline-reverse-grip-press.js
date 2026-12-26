// Smith Decline Reverse Grip Press: the Smith
// decline press set-up (20-degree decline board, head at the low end, feet hooked under the ankle roller) with an underhand
// (supinated) grip a little wider than the shoulders (52 cm between the bar grips), palms toward the face, thumbs out;
// elbows tucked about 20 degrees from the trunk, the vertical rails through the lower chest 16 cm toward the feet from the
// shoulder joints. Bilateral. Family b8-01.js declinePress (grip 'under').
const X = require('./families/b8-01');
X.meta({
  id: 'smith-decline-reverse-grip-press', name: 'Smith Decline Reverse Grip Press', base: 'smith-decline-bench-press',
  url: '',
  aliases: ['Smith machine decline reverse-grip bench press', 'Smith decline underhand press'],
  addSources: ['lehman2005'],
  set: {
    'exercise.bodyPart': 'Chest', 'exercise.secondaryBodyParts': ['Front of the shoulders', 'Triceps'],
    'exercise.muscles': { target: ['pec_r', 'pec_l', 'triceps_r', 'triceps_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'core'], lengthened: ['pec_r', 'pec_l'] },
    'exercise.muscleNotes.biceps_r': 'More active with the underhand grip (Lehman 2005); steadies the elbow.',
    'exercise.muscleNotes.biceps_l': 'More active with the underhand grip (Lehman 2005); steadies the elbow.',
  },
  cues: ['Hook the feet under the ankle roller and lie back on the decline board under the Smith bar. Grip underhand a little wider than the shoulders, palms toward the face, thumbs out; turn the bar off the pegs.', 'Breathe in and lower the bar to the lower chest, elbows tucked close to the sides.', 'Touch the lower chest lightly, no bounce; wrists straight.', 'Breathe out and press straight back up the rails to straight arms.', 'Arms straight, re-brace and go again; after the last rep turn the bar back onto the pegs and sit up carefully.'],
  kin: [
    ['Bench angle', 'Decline of about 15-30 degrees, head low (common coaching)'],
    ['Grip width', 'Underhand, about shoulder width or a little wider; the reverse grip raised upper pectoralis and biceps activity on a flat bench (Lehman 2005)', ['lehman2005']],
    ['Elbow flexion', 'Arms straight but not locked at the top; deeply bent with the bar on the chest (clinical opinion)'],
    ['Elbow flare (upper arm from the trunk)', 'Close to the trunk, about 15-30 degrees at the bottom (clinical opinion)'],
    ['Bar path', 'Fixed by the vertical rails: straight down to the lower chest and straight back up (common coaching)'],
    ['Legs', 'Knees bent over the end of the bench, feet hooked under the roller (machine design)'],
    ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion)'],
  ],
  mistakes: [['Wrists bent back under the bar', 'Keep the bar over the heel of the palm, wrist straight.'], ['Elbows flaring out', 'Keep the elbows close to the sides.'], ['Losing the grip', 'Start light and wrap the thumbs around the bar.'], ['Bouncing off the chest', 'Lower under control and touch lightly.']],
});
X.declinePress('smith-decline-reverse-grip-press', { GW: 52, flare: 22, dip: 38, DX: 16, grip: 'under' });
