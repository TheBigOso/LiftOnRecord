// Sled 45 degree Narrow Stance Leg Press: 45-degree
// plate-loaded sled leg press (prop kind 'sled', type leg_press, sled mode) with the feet close together (ankle centres
// about 14 cm apart), toes straight ahead, in the middle of the plate. Seated with the back on the 55-degree pad, hands on
// the side handles; the sled comes down its rails until the knees are bent about 100 degrees, then is pressed back up.
// Bilateral. Family gear-g3lower.js (legPressAuthor); meta from build/families/b8-06.js.
const F = require('./families/b8-06');
const ID = 'sled-45-narrow-stance-leg-press';
F.meta({
  id: ID, name: 'Sled 45° Narrow Stance Leg Press', base: 'lever-vertical-leg-press', url: F.gv('animated-gifs', 3439, 'sled-45o-narrow-stance-leg-press'),
  aliases: ['Narrow stance leg press', 'Close stance 45-degree leg press', 'Feet together sled leg press'],
  equipment: ['45-degree leg press (plate-loaded sled)'], camera: 'threeQuarter', measure: { name: 'kneeFlexion', min: 90, max: 110 },
  cues: ['Sit with the hips and back flat on the pads, hold the side handles. Feet close together (about a fist apart) in the middle of the plate, toes straight ahead; press the sled up and release the stops.',
    'Breathe in and let the sled come down, the knees travelling straight toward the shoulders.',
    'Stop with the knees about 90-100 degrees, before the lower back starts to curl off the pad.',
    'Breathe out and press through the whole foot, keeping the knees together over the toes.',
    'Legs nearly straight, knees soft; re-set the stops after the last rep.'],
  kin: F.LP_KIN('Feet close together in the middle of the plate: a narrow stance shifts the work toward the quadriceps (common coaching)', 'Sled on 45-degree rails'),
  set: { 'exercise.safety.cautions': F.LP_SAFETY, 'exercise.safety.regressions': ['Hip-width 45-degree leg press.', 'Bodyweight squat to a box.'], 'exercise.safety.progressions': ['Single-leg 45-degree leg press.', 'Pause at the bottom.'], 'exercise.mechanics': 'Compound (hip and knee extension, seated)' },
});
const G = require('./families/gear-g3lower');
G.legPressAuthor(ID, { mode: 'sled', seat: { x: -30, y: 42, d: 40, w: 46, t: 8 }, back: { x: -48, y: 44, h: 70, w: 46, t: 9, angle: 55 }, dirDeg: 45, plateTilt: 30, h: -2, stance: 7, toe: 2, kTop: 10, kBot: 100 });
