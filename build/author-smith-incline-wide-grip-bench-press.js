// Smith Incline Wide Grip Bench Press: the incline press
// (b5-bbpress.js lyingPress: back pad at 30 degrees, buttocks in the crease) with a wide overhand grip (84 cm between the
// bar grips, about 2.3 times the shoulder-joint width), elbows out about 65 degrees from the trunk, bottom on the upper
// chest 14 cm toward the feet from the shoulder joints, and a vertical Smith bar path through the touch point. Pegs 5 cm
// under the top, safety stops 4 cm under the chest touch. Bilateral. Family gear-g3lower.js smithPressAuthor.
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'smith-incline-wide-grip-bench-press', name: 'Smith Incline Wide Grip Bench Press', base: 'smith-incline-close-grip-bench-press',
  url: '',
  aliases: ['Smith machine incline wide-grip bench press', 'Smith incline wide-grip press'],
  set: {
    'exercise.bodyPart': 'Chest', 'exercise.secondaryBodyParts': ['Front of the shoulders', 'Triceps'],
    'exercise.muscles': { target: ['pec_r', 'pec_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'core'], lengthened: ['pec_r', 'pec_l'] },
    'exercise.muscleNotes.triceps_r': 'Straightens the elbows; less active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.muscleNotes.triceps_l': 'Straightens the elbows; less active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.muscleNotes.biceps_r': 'A minor stabiliser; more active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.muscleNotes.biceps_l': 'A minor stabiliser; more active with a wide grip than a narrow one (Saeterbakken 2021).',
    'exercise.prescription.load': 'Barbell load is user-chosen: pick a weight you can lift for the target reps with 1-3 reps in reserve (RIR 1-3, about RPE 7-9).',
    'exercise.safety.cautions': ['Set the safety stops just under the lowest bar position before the first rep; the bar cannot go lower than them.', 'Practise turning the bar on and off the pegs (a small turn of the wrists) with an empty bar first.', 'The rails fix the bar path: place yourself so the movement feels natural for the joints, and do not force range.', 'A very wide grip with the elbows flared stresses the front of the shoulder: keep the grip within about twice shoulder width and stop the bar on the chest (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Shoulder discomfort: bring the grip in a little and shorten the range at the bottom.', 'Wrist discomfort: stack the bar over the heel of the palm.'],
    'exercise.safety.regressions': ['Smith incline bench press with a medium grip.', 'Incline dumbbell press.', 'Incline push-up.'],
    'exercise.safety.progressions': ['Heavier bar in small steps.', 'Pause on the chest (1-2 s).', 'Incline barbell bench press (free bar).'],
  },
  cues: ['Set the back pad to about 30 degrees and place the bench so the Smith bar lines up with the upper chest; glutes in the crease, feet planted. Grip overhand well outside the shoulders, turn the bar off the pegs and hold it up with straight arms.', 'Breathe in and lower the bar to the upper chest, elbows out to the sides (about 60-70 degrees from the body), forearms vertical.', 'Touch the upper chest lightly, no bounce; shoulder blades pinned back on the pad.', 'Breathe out and press straight back up the rails.', 'Arms straight, re-brace and go again; after the last rep turn the bar back onto the pegs.'],
  phaseLabels: [null, null, 'Bar touches the upper chest'],
  mistakes: [['Grip so wide the forearms slant in at the bottom', 'Grip so the forearms are about vertical with the bar on the chest.'], ['Bar landing on the neck or the lower chest', 'Line the bench up so the bar meets the upper chest under the collarbones.'], ['Bouncing the bar off the chest', 'Lower under control and touch lightly before pressing.'], ['Shoulders rolling forward at the top', 'Keep the shoulder blades back and down on the pad.'], ['Hips lifting off the bench', 'Keep the glutes on the bench and the feet planted.']],
  kin: [
    ['Bench angle', 'Back pad at about 30 degrees; 30 degrees gave the highest upper-pectoralis activity, above it the anterior deltoid took over (Rodríguez-Ridao 2020); Lauver 2016 recommends 30 degrees', ['rodriguez2020', 'lauver2016']],
    ['Grip width', 'Wide: about twice the shoulder width; wide grips raised biceps and lowered triceps activity, with similar pectoralis activity (Saeterbakken 2021)', ['saeterbakken2021']],
    ['Elbow flexion', 'Arms straight but not locked at the top; elbows bent about 90 degrees or a little more with the bar on the chest (clinical opinion)', []],
    ['Elbow flare', 'Upper arms about 60-70 degrees from the trunk at the bottom, forearms near vertical (clinical opinion)', []],
    ['Bar path', 'Fixed by the vertical rails: straight down to the upper chest and straight back up (common coaching)', []],
    ['Knee flexion', 'Feet flat on the floor with the knees bent about 90 degrees, like the bench set-up in Solstad 2020', ['solstad2020']],
    ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion; Rodríguez-Ridao 2020 used 2 s down and 2 s up)', ['rodriguez2020']],
  ],
});
const G = require('./families/gear-g3lower'), C = require('./families/b3-chest');
G.smithPressAuthor('smith-incline-wide-grip-bench-press', { angle: 30, GW: 84, bottomDX: 14, flare: 65, dip: 20, foreW: 1.0, wristBot: -10, wristTop: -6, where: 'on the upper chest (bar resting on the rig chest shapes)',
  edit: (ex, { Wb, set }) => { set('Elbow flare', 'setup', 'Arms reaching up to the bar'); set('Elbow flare', 'peak', `≈${Math.round(C.elbowFlare(Wb))}° from the trunk at the bottom`); set('Bench angle', 'setup', 'Back pad at 30°'); set('Bench angle', 'peak', 'Unchanged'); } });
