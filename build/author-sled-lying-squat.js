// Sled Lying Squat: the vertical sled "lying squat"
// (a vertical leg press): lying on the back on a nearly flat back pad (78 degrees back from vertical) under a plate-loaded
// sled whose footplate runs on straight, nearly vertical rails (prop kind 'sled', type leg_press, sled mode, rails 85
// degrees to the floor). Hands on the side handles. Both feet hip width on the plate: the sled comes down until the knees
// are bent about 90 degrees and the thighs come toward the chest, then is pressed back up to nearly straight legs. The
// carriage follows the balls of the feet on its rails. Bilateral. Family gear-g3lower.js (legPressAuthor); meta b8-06.js.
const F = require('./families/b8-06');
const ID = 'sled-lying-squat';
F.meta({
  id: ID, name: 'Sled Lying Squat', base: 'lever-vertical-leg-press', url: F.gv('videos', 957, 'sled-lying-squat'),
  aliases: ['Vertical sled leg press', 'Lying sled squat', 'Vertical leg press (sled)'],
  equipment: ['Vertical leg press sled (plate-loaded, straight rails)'], measure: { name: 'kneeFlexion', min: 82, max: 100 },
  cues: ['Lie back on the pad with the hips under the sled, feet hip width in the middle of the plate, hands on the handles; press the sled up and turn the safety stops out.',
    'Breathe in and let the sled come straight down, bending the knees toward the chest.', null, null, null],
  kin: F.LP_KIN('Middle of the plate, about hip width (common coaching)', 'Fixed by the rails: the plate moves straight up and down'),
  set: { 'exercise.safety.cautions': F.LP_SAFETY, 'exercise.safety.regressions': ['45-degree sled leg press.', 'Bodyweight squat.'], 'exercise.safety.progressions': ['Single-leg lying sled squat.', 'Slower lowering.'] },
});
const G = require('./families/gear-g3lower');
G.legPressAuthor(ID, { mode: 'sled', seat: { x: -10, y: 30, d: 40, w: 46, t: 8 }, back: { x: -28, y: 32, h: 72, w: 44, t: 9, angle: 78 }, dirDeg: +(process.env.DIR ?? 85), plateTilt: +(process.env.PT ?? 15), h: +(process.env.HH ?? -12), stance: 13, toe: 4, kTop: 10, kBot: 90, thighRise: 25 });
