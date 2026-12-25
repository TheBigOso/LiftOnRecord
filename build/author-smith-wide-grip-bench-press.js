// Smith Wide Grip Bench Press: flat bench under
// the Smith bar, wide overhand grip (84 cm between the bar grips, about twice the shoulder-joint width), elbows out about
// 65 degrees from the trunk at the bottom, bar touching the mid chest 12 cm toward the feet from the shoulder joints on a
// vertical rail line through the touch point. Pegs 5 cm under the top, safety stops 4 cm under the chest touch. Bilateral.
// Family b8-01.js flatPress (b6-01.js pressPath with a vertical path, densified onto the rails).
const X = require('./families/b8-01');
X.meta({
  id: 'smith-wide-grip-bench-press', name: 'Smith Wide Grip Bench Press', base: 'smith-bench-press',
  url: '',
  aliases: ['Smith machine wide-grip bench press', 'Smith wide-grip flat press'],
  set: {
    'exercise.bodyPart': 'Chest', 'exercise.secondaryBodyParts': ['Front of the shoulders', 'Triceps'],
    'exercise.muscles': { target: ['pec_r', 'pec_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'infraspinatus_r', 'infraspinatus_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'core'], lengthened: ['pec_r', 'pec_l'] },
    'exercise.muscleNotes.triceps_r': 'Straightens the elbows; less active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.muscleNotes.triceps_l': 'Straightens the elbows; less active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.muscleNotes.biceps_r': 'A minor stabiliser; more active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.muscleNotes.biceps_l': 'A minor stabiliser; more active with a wide grip than a narrow one (Saeterbakken 2021).',
  },
  cues: ['Lie on a flat bench square under the Smith bar so it lines up with the middle of the chest, feet planted. Grip overhand well outside the shoulders, turn the bar off the pegs and hold it up with straight arms.', 'Breathe in and lower the bar straight down the rails to the mid chest, elbows out to the sides (about 60-70 degrees from the body), forearms near vertical.', 'Touch the chest lightly, no bounce; shoulder blades stay pinned back.', 'Breathe out and press straight up the rails to straight arms.', 'Re-brace with straight arms and go again; after the last rep turn the bar back onto the pegs.'],
  phaseLabels: [null, null, 'Bar touches the mid chest'],
  kin: [
    ['Bench angle', 'Flat bench (machine design)'],
    ['Grip width', 'Wide: about twice the shoulder width; wide grips raised biceps and lowered triceps activity, with similar pectoralis activity (Saeterbakken 2021)', ['saeterbakken2021']],
    ['Elbow flexion', 'Arms straight but not locked at the top; elbows bent about 90 degrees or a little more with the bar on the chest (clinical opinion)'],
    ['Elbow flare (upper arm from the trunk)', 'About 60-70 degrees from the trunk at the bottom, forearms near vertical (clinical opinion)'],
    ['Bar path', 'Fixed by the vertical rails: straight down to the mid chest and straight back up (common coaching)'],
    ['Knee flexion (feet planted)', 'Feet flat on the floor with the knees bent about 90 degrees, like the bench set-up in Solstad 2020', ['solstad2020']],
    ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion)'],
  ],
  mistakes: [['Grip so wide the forearms slant in at the bottom', 'Grip so the forearms are about vertical with the bar on the chest.'], ['Bench placed so the bar lands on the neck or belly', 'Line the bench up so the bar meets the mid chest.'], ['Bouncing the bar off the chest', 'Lower under control and touch lightly before pressing.'], ['Shoulders rolling forward at the top', 'Keep the shoulder blades back and down on the bench.']],
});
X.flatPress('smith-wide-grip-bench-press', { GW: 84, bottomDX: 12, flare: 65, dip: 20, where: 'on the mid chest (bar resting on the rig chest shapes)' });
