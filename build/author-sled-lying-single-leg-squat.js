// Sled Lying Single Leg Squat: one-leg vertical
// sled press: lying on the back on the nearly flat pad (78 degrees back from vertical) under the vertical sled (prop kind
// 'sled', type leg_press, sled mode, rails 85 degrees to the floor), hands on the side handles. The right foot pushes the
// middle of the plate; the left foot rests flat on the floor beside the machine. The sled comes down until the right knee
// is bent about 90 degrees, then is pressed back up to a nearly straight leg; the carriage follows the ball of the right
// foot. Authored on the right leg. Family gear-g3lower.js (legPressAuthor); meta b8-06.js.
const F = require('./families/b8-06');
const ID = 'sled-lying-single-leg-squat';
F.meta({
  id: ID, name: 'Sled Lying Single Leg Squat', base: 'sled-45-degrees-one-leg-press', url: F.gv('videos', 23516, 'sled-lying-single-leg-squat'),
  aliases: ['Single-leg vertical sled press', 'One-leg lying sled squat', 'Single-leg vertical leg press (sled)'],
  equipment: ['Vertical leg press sled (plate-loaded, straight rails)'], measure: { name: 'kneeFlexion', min: 82, max: 100 }, camera: 'side',
  cues: ['Lie back on the pad with the hips under the sled and hold the handles. Right foot in the middle of the plate, the left foot flat on the floor beside the machine. Press the sled up and turn the safety stops out.',
    'Breathe in and let the sled come straight down, the right knee bending toward the chest and tracking over the toes.',
    'Stop with the knee about 90 degrees and the hips still on the pad.', null, null],
  kin: F.LP_KIN('Right foot in the middle of the plate; the free foot rests on the floor (common coaching)', 'Fixed by the rails: the plate moves straight up and down'),
  set: { 'exercise.safety.cautions': F.LP_SAFETY, 'exercise.safety.regressions': ['Two-leg lying sled squat.', 'Single-leg 45-degree leg press.'], 'exercise.safety.progressions': ['Pause at the bottom.', 'Slower lowering.'] },
});
const G = require('./families/gear-g3lower');
G.legPressAuthor(ID, { mode: 'sled', legs: 'r', seat: { x: -10, y: 30, d: 40, w: 46, t: 8 }, back: { x: -28, y: 32, h: 72, w: 44, t: 9, angle: 78 }, dirDeg: 85, plateTilt: 15, h: -12, stance: 10, toe: 0, kTop: 10, kBot: 90, thighRise: 25, freeFoot: [+(process.env.FX ?? 46), +(process.env.FZ ?? 22)] });
