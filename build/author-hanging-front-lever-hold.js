// Hanging Front Lever Hold:
// from a still dead hang on a pull-up bar (overhand grip, hands about shoulder width),
// the athlete pulls the straight arms down toward the hips and lifts the whole body, straight from shoulders to feet,
// to horizontal and face up; holds about 3 s with the shoulder blades down and the body braced, then lowers under
// control to the hang. Hands planted on the bar; each key solves the root so the centre of mass stays under the hands
// (b7-03.js leverHang). Bilateral.
const B7 = require('./families/b7-03');
const ID = 'hanging-front-lever-hold';
const K = (pitch, hip, knee, o = {}) => Object.assign({ pitch, hip, knee, ankle: -25, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 0 }, flex: 8 }, o);
B7.leverAuthor({
  id: ID, name: 'Hanging Front Lever Hold', url: B7.gv(ID, 20298), aliases: ['Front lever hold', 'Full front lever', 'Bar front lever'], equipment: ['Pull-up bar'],
  phases: [['setup', 'Dead hang', 0, 0.6, 'inhale', 0.25, 'Hang still from the bar, hands about shoulder width, legs together.'],
    ['raise', 'Lift to the lever', 0.6, 2.0, 'exhale', 0.95, 'Pull the straight arms down toward the hips and lift the straight body to horizontal.'],
    ['hold', 'Hold', 2.0, 5.0, 'hold', 1, 'Hold horizontal, face up: shoulder blades down, abs and glutes tight, toes pointed.'],
    ['lower', 'Lower', 5.0, 6.2, 'inhale', 0.6, 'Lower slowly to the hang without swinging.'],
    ['reset', 'Reset', 6.2, 6.8, 'natural', 0.2, 'Settle in the hang before the next hold.']],
  reps: '3-10 s holds', tempoNorm: 'About 1.5 s up, 3-10 s hold, 1-1.5 s down (clinical opinion)', progression: 'Longer holds; front lever raises and rows',
}, {
  keys: { hang: K(0, 2, 6, { sc: { protract: 2, elevate: 18 } }), set: K(4, 2, 4, { sc: { protract: 0, elevate: 4 } }), lever: K(+(process.env.P ?? 88), 0, 0, { sc: { protract: -4, elevate: -6 }, neck: [2, 4] }) },
  seq: [['hang', 0], ['hang', 0.6], ['set', 0.85], ['lever', 2.0], ['lever', 5.0], ['set', 6.0], ['hang', 6.3], ['hang', 6.8]],
  holdKey: 'lever', startLabel: 'Dead hang', holdLabel: 'Front lever', tempo: ['Hang 0.6 s', '1.4 s up, 3 s hold, 1.3 s down'],
});
