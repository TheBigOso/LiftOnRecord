// Hanging Advanced Tucked Front Lever Hold:
// from a still dead hang on a pull-up bar (overhand grip, hands about shoulder
// width), the athlete lifts into a tuck and then opens it: back flat (no rounding), hips bent about 90 degrees and
// knees about 90 degrees so the shins are level, straight arms pulling down toward the hips, trunk horizontal and face
// up; holds about 3 s, then lowers to the hang. A longer lever than the tuck front lever. Hands planted on the bar; each key solves the root so the centre of mass stays under the hands
// (b7-03.js leverHang). Bilateral.
const B7 = require('./families/b7-03');
const ID = 'hanging-advanced-tucked-front-lever-hold';
const K = (pitch, hip, knee, o = {}) => Object.assign({ pitch, hip, knee, ankle: -25, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 0 }, flex: 8 }, o);
B7.leverAuthor({
  id: ID, name: 'Hanging Advanced Tucked Front Lever Hold', url: B7.gv(ID, 20297), aliases: ['Advanced tuck front lever', 'Flat-back tuck front lever', 'Advanced tuck lever hold'], equipment: ['Pull-up bar'], difficulty: 'Advanced',
  phases: [['setup', 'Dead hang', 0, 0.6, 'inhale', 0.2, 'Hang still from the bar, hands about shoulder width.'],
    ['raise', 'Tuck and lift', 0.6, 2.0, 'exhale', 0.85, 'Lift the knees, press the straight arms down and tip the back up to horizontal, then flatten the back so the hips open to about 90 degrees.'],
    ['hold', 'Hold', 2.0, 5.0, 'hold', 1, 'Hold the back flat and horizontal, hips and knees about 90 degrees, arms straight, shoulder blades down.'],
    ['lower', 'Lower', 5.0, 6.2, 'inhale', 0.5, 'Lower slowly and open out to the hang.'],
    ['reset', 'Reset', 6.2, 6.8, 'natural', 0.2, 'Settle in the hang.']],
  reps: '5-15 s holds', tempoNorm: 'About 1.5 s up, 5-15 s hold, 1-1.5 s down (clinical opinion)', progression: 'One-leg or straddle front lever, then the full front lever',
  safety: { regressions: ['Hanging tucked front lever hold.'], progressions: ['Straddle front lever.', 'Hanging front lever hold.'] },
}, {
  keys: { hang: K(0, 2, 6, { sc: { protract: 2, elevate: 18 } }), set: K(8, 40, 50, { sc: { protract: 0, elevate: 4 } }),
    tuck: K(+(process.env.P ?? 85), 92, 92, { spine: [0, 0, 0], neck: [2, 4], ankle: -30, sc: { protract: 0, elevate: -6 } }) },
  seq: [['hang', 0], ['hang', 0.6], ['set', 1.1], ['tuck', 2.0], ['tuck', 5.0], ['set', 5.8], ['hang', 6.3], ['hang', 6.8]],
  holdKey: 'tuck', startLabel: 'Dead hang', holdLabel: 'Advanced tuck front lever', tempo: ['Hang 0.6 s', '1.4 s up, 3 s hold, 1.3 s down'],
});
