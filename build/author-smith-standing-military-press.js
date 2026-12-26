// Smith Standing Military Press: standing tall
// under the Smith bar (feet hip width and planted, knees soft), the vertical rails 3 cm in front of the face. Overhand grip
// a little wider than the shoulders (58 cm between the bar grips); from the top of the chest (bar just over the collarbones,
// elbows in front of the bar) press straight up past the face to nearly straight arms overhead, and lower the same way.
// Keys bottom to top, densified onto the rails. Bilateral. Family b8-01.js overheadSmith (side 'front').
//
const X = require('./families/b8-01');
X.meta({
  id: 'smith-standing-military-press', name: 'Smith Standing Military Press', base: 'smith-behind-neck-press',
  url: '',
  aliases: ['Smith machine standing overhead press', 'Smith standing shoulder press', 'Standing Smith press'],
  set: {
    'exercise.equipment': ['Smith machine'], 'exercise.secondaryBodyParts': ['Upper arms (triceps)', 'Upper chest', 'Core'],
    'exercise.muscles': { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['triceps_r', 'triceps_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l', 'pec_r', 'pec_l'], stabilizer: ['post_deltoid_r', 'post_deltoid_l', 'infraspinatus_r', 'infraspinatus_l', 'core', 'glute_max_r', 'glute_max_l'] },
    'exercise.safety.cautions': ['Set the safety stops just under the lowest bar position (the top of the chest) before the first rep.', 'Practise turning the bar on and off the pegs (a small turn of the wrists) with an empty bar first.', 'The rails fix the bar path: stand so the bar just clears the chin and nose.', 'Stop if sharp pain, a pinching feeling in the front or top of the shoulder, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Shoulder discomfort: stop short of full overhead, or press seated.'],
    'exercise.safety.regressions': ['Seated Smith shoulder press.', 'Seated dumbbell shoulder press.'],
    'exercise.safety.progressions': ['Heavier load in small steps.', 'Standing barbell overhead press (free bar).'],
  },
  phaseLabels: ['Arms overhead', 'Lower in front of the face', 'Bottom: top of the chest'],
  cues: ['Stand tall under the Smith bar so it runs just in front of the face; feet hip width, knees soft, glutes and abs braced. Overhand grip a little wider than the shoulders, turn the bar off the pegs and hold it overhead.', 'Breathe in and lower the bar straight down in front of the face, elbows forward of the bar, chin back a little so it passes.', 'Touch lightly at the top of the chest, just over the collarbones.', 'Breathe out and press straight up the rails to nearly straight arms, head through the arms at the top.', 'Hold the top briefly, re-brace, go again; after the last rep turn the bar back onto the pegs.'],
  kin: [
    ['Grip width', 'A little wider than the shoulders (common coaching)'],
    ['Shoulder elevation (humerus)', 'From upper arms below level at the bottom to overhead (clinical opinion)'],
    ['Elbow flexion', 'Deeply bent at the bottom to nearly straight at the top (clinical opinion)'],
    ['Bar path', 'In front of the face: fixed by the vertical guide rails (machine design)'],
    ['Tempo', 'Controlled, about 2 s down and 1-2 s up (clinical opinion)'],
  ],
  mistakes: [['Leaning back or arching the low back', 'Squeeze the glutes and brace the abs; ribs down.'], ['Standing too far from the bar', 'Stand so the bar just clears the chin and nose.'], ['Flaring the elbows straight out at the bottom', 'Keep the elbows a little in front of the bar.'], ['Shrugging hard at the bottom', 'Keep the shoulders down until the top.']],
});
X.overheadSmith('smith-standing-military-press', { GW: 58, side: 'front' });
