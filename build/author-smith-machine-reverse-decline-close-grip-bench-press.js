// Smith Machine Reverse Decline Close Grip Bench Press:
// the Smith decline press set-up (20-degree decline board, head at the low end, feet under the ankle roller) with a
// close underhand grip (36 cm between the bar grips, about shoulder-joint width), palms toward the face, thumbs out; elbows
// tucked tight to the ribs (about 15 degrees), the vertical rails through the lower chest 16 cm toward the feet from the
// shoulder joints. Bilateral. Family b8-01.js declinePress (grip 'under').
const X = require('./families/b8-01');
X.meta({
  id: 'smith-machine-reverse-decline-close-grip-bench-press', name: 'Smith Machine Reverse Decline Close Grip Bench Press', base: 'smith-decline-close-grip-bench-press',
  url: '',
  aliases: ['Smith decline reverse close-grip bench press', 'Smith decline underhand close-grip press'],
  addSources: ['lehman2005'],
  set: {
    'exercise.bodyPart': 'Upper Arms', 'exercise.secondaryBodyParts': ['Lower chest', 'Front of the shoulders'],
    'exercise.muscles': { target: ['triceps_r', 'triceps_l', 'pec_r', 'pec_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'core'], lengthened: ['pec_r', 'pec_l'] },
    'exercise.muscleNotes.biceps_r': 'More active with the underhand grip (Lehman 2005); steadies the elbow.',
    'exercise.muscleNotes.biceps_l': 'More active with the underhand grip (Lehman 2005); steadies the elbow.',
  },
  cues: ['Hook the feet under the ankle roller and lie back on the decline board under the Smith bar. Grip underhand about shoulder width, palms toward the face, thumbs out; turn the bar off the pegs.', 'Breathe in and lower the bar to the lower chest, elbows tight to the ribs.', 'Touch the lower chest lightly, no bounce; wrists straight over the forearms.', 'Breathe out and press straight back up the rails, driving the elbows straight.', 'Arms straight, re-brace and go again; after the last rep turn the bar back onto the pegs and sit up carefully.'],
  kin: [
    ['Bench angle', 'Decline of about 15-30 degrees, head low (common coaching)'],
    ['Grip width', 'Close (about shoulder width) and underhand; narrow grips raised triceps activity (Saeterbakken 2021) and the reverse grip raised biceps activity (Lehman 2005)', ['saeterbakken2021', 'lehman2005']],
    ['Elbow flexion', 'Arms straight but not locked at the top; deeply bent with the bar on the chest (clinical opinion)'],
    ['Elbow flare (upper arm from the trunk)', 'Tight to the trunk, about 10-25 degrees at the bottom (clinical opinion)'],
    ['Bar path', 'Fixed by the vertical rails: straight down to the lower chest and straight back up (common coaching)'],
    ['Legs', 'Knees bent over the end of the bench, feet hooked under the roller (machine design)'],
    ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion)'],
  ],
  mistakes: [['Hands too close together', 'Grip about shoulder width; a very narrow underhand grip strains the wrists.'], ['Elbows flaring out', 'Keep the elbows tight to the ribs so the triceps do the pressing.'], ['Wrists bent back', 'Stack the bar over the heel of the palm.'], ['Bouncing off the chest', 'Lower under control and touch lightly.']],
});
X.declinePress('smith-machine-reverse-decline-close-grip-bench-press', { GW: 36, flare: 16, dip: 40, DX: 16, grip: 'under' });
