// Smith Wide Grip Decline Bench Press: the Smith
// decline press set-up (20-degree decline board, head at the low end, feet hooked under the ankle roller) with a wide
// overhand grip (82 cm between the bar grips, about twice the shoulder-joint width), elbows out about 60 degrees from the
// trunk at the bottom, the vertical rails through the lower chest 12 cm toward the feet from the shoulder joints. Pegs under
// the top, safety stops under the chest. Bilateral. Family b8-01.js declinePress.
const X = require('./families/b8-01');
X.meta({
  id: 'smith-wide-grip-decline-bench-press', name: 'Smith Wide Grip Decline Bench Press', base: 'smith-decline-bench-press',
  url: '',
  aliases: ['Smith machine wide-grip decline bench press', 'Smith decline wide-grip press'],
  set: {
    'exercise.bodyPart': 'Chest', 'exercise.secondaryBodyParts': ['Lower chest', 'Front of the shoulders'],
    'exercise.muscles': { target: ['pec_r', 'pec_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'infraspinatus_r', 'infraspinatus_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'core'], lengthened: ['pec_r', 'pec_l'] },
  },
  cues: ['Hook the feet under the ankle roller and lie back on the decline board, eyes under the Smith bar. Grip overhand well outside the shoulders, turn the bar off the pegs and hold it up with straight arms.', 'Breathe in and lower the bar to the lower chest, elbows out to the sides (about 60 degrees from the body), forearms near vertical.', 'Touch the lower chest lightly, no bounce.', 'Breathe out and press straight back up the rails to straight arms.', 'Arms straight, re-brace and go again; after the last rep turn the bar back onto the pegs and sit up carefully.'],
  kin: [
    ['Bench angle', 'Decline of about 15-30 degrees, head low (common coaching)'],
    ['Grip width', 'Wide: about twice the shoulder width; wide grips raised biceps and lowered triceps activity, with similar pectoralis activity (Saeterbakken 2021)', ['saeterbakken2021']],
    ['Elbow flexion', 'Arms straight but not locked at the top; about 90 degrees with the bar on the chest (clinical opinion)'],
    ['Elbow flare (upper arm from the trunk)', 'About 60-70 degrees from the trunk at the bottom (clinical opinion)'],
    ['Bar path', 'Fixed by the vertical rails: straight down to the lower chest and straight back up (common coaching)'],
    ['Legs', 'Knees bent over the end of the bench, feet hooked under the roller (machine design)'],
    ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion)'],
  ],
  mistakes: [['Grip so wide the forearms slant in at the bottom', 'Grip so the forearms are about vertical with the bar on the chest.'], ['Bar landing on the belly or the neck', 'Line the bench up so the bar meets the lower chest.'], ['Bouncing the bar off the chest', 'Lower under control and touch lightly.'], ['Feet slipping off the roller', 'Hook the feet firmly before unracking.']],
});
X.declinePress('smith-wide-grip-decline-bench-press', { GW: 82, flare: 60, dip: 20, DX: 12 });
