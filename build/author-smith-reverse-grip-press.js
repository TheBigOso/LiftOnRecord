// Smith Reverse Grip Press: flat bench under the
// Smith bar, underhand (supinated) grip a little wider than the shoulders (54 cm between the bar grips), palms toward the
// face and thumbs out; the bar lowers straight down the rails to the lower chest (20 cm toward the feet from the shoulder
// joints) with the elbows tucked close to the trunk (about 20 degrees of flare) and is pressed back up. Pegs 5 cm under the
// top, safety stops 4 cm under the chest touch. Bilateral. Family b8-01.js flatPress (grip 'under').
const X = require('./families/b8-01');
X.meta({
  id: 'smith-reverse-grip-press', name: 'Smith Reverse Grip Press', base: 'smith-bench-press',
  url: '',
  aliases: ['Smith machine reverse-grip bench press', 'Smith underhand bench press', 'Smith supinated bench press'],
  addSources: ['lehman2005'],
  set: {
    'exercise.bodyPart': 'Chest', 'exercise.secondaryBodyParts': ['Front of the shoulders', 'Triceps'],
    'exercise.muscles': { target: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'], synergist: ['triceps_r', 'triceps_l', 'biceps_r', 'biceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'core'], lengthened: ['pec_r', 'pec_l'] },
    'exercise.muscleNotes.pec_r': 'Main pusher; Lehman 2005 found the reverse grip raised clavicular (upper) pectoralis activity compared with an overhand grip.',
    'exercise.muscleNotes.pec_l': 'Main pusher; Lehman 2005 found the reverse grip raised clavicular (upper) pectoralis activity compared with an overhand grip.',
    'exercise.muscleNotes.biceps_r': 'More active with the underhand grip (Lehman 2005); steadies the elbow.',
    'exercise.muscleNotes.biceps_l': 'More active with the underhand grip (Lehman 2005); steadies the elbow.',
  },
  cues: ['Lie on a flat bench under the Smith bar, feet planted. Grip underhand a little wider than the shoulders, palms toward the face, thumbs out; turn the bar off the pegs and hold it with straight arms.', 'Breathe in and lower the bar straight down the rails to the lower chest, elbows tucked close to the sides.', 'Touch the lower chest lightly, no bounce; wrists stacked over the elbows.', 'Breathe out and press straight up the rails to straight arms.', 'Steady the bar at the top before the next rep; after the last rep turn it back onto the pegs.'],
  phaseLabels: [null, null, 'Bar touches the lower chest'],
  kin: [
    ['Bench angle', 'Flat bench (machine design)'],
    ['Grip width', 'Underhand, about shoulder width or a little wider; the reverse grip raised upper pectoralis and biceps activity (Lehman 2005)', ['lehman2005']],
    ['Elbow flexion', 'Arms straight but not locked at the top; deeply bent with the bar on the chest (clinical opinion)'],
    ['Elbow flare (upper arm from the trunk)', 'Close to the trunk, about 15-30 degrees at the bottom (clinical opinion)'],
    ['Bar path', 'Fixed by the vertical rails: straight down to the lower chest and straight back up (common coaching)'],
    ['Knee flexion (feet planted)', 'Feet flat on the floor with the knees bent about 90 degrees, like the bench set-up in Solstad 2020', ['solstad2020']],
    ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion)'],
  ],
  mistakes: [['Wrists bent back under the bar', 'Keep the bar over the heel of the palm, wrist straight.'], ['Elbows flaring out', 'Keep the elbows close to the sides; the reverse grip works best tucked.'], ['Losing the grip at the top', 'Use a lighter load and a full grip (thumbs wrapped).'], ['Bouncing off the chest', 'Lower under control and touch lightly.']],
  post: (m) => { m.exercise.safety.cautions = ['Set the safety stops just under the lowest bar position before the first rep.', 'The underhand grip is harder to hold: start light and wrap the thumbs.', 'Stop if the wrists or elbows hurt.']; },
});
X.flatPress('smith-reverse-grip-press', { GW: 54, bottomDX: 20, flare: 20, dip: 40, grip: 'under', where: 'on the lower chest (bar resting on the rig chest shapes)' });
