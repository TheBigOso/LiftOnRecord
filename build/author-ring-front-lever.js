// Ring Front Lever:
// hanging from gymnastic rings (wooden rings on vertical straps from an overhead bar, gripped
// overhand, hands about shoulder width), the athlete pulls the straight arms down toward the hips and lifts the straight
// body to horizontal, face up; holds about 3 s with the shoulder blades down and the body braced, then lowers to the
// hang. Hands planted in the rings; each key solves the root so the centre of mass stays under the hands; each ring
// hangs on its strap and is turned in the hand to point up it (b7-03.js leverHang with rings, gear-bars.js
// ringTiltFit). Bilateral.
const B7 = require('./families/b7-03');
const ID = 'ring-front-lever';
const K = (pitch, hip, knee, o = {}) => Object.assign({ pitch, hip, knee, ankle: -25, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 0 }, flex: 8 }, o);
B7.leverAuthor({
  id: ID, name: 'Ring Front Lever', url: B7.gv(ID, 17993), aliases: ['Front lever on rings', 'Rings front lever hold', 'Gymnastic rings front lever'], equipment: ['Gymnastic rings'],
  phases: [['setup', 'Hang on the rings', 0, 0.6, 'inhale', 0.25, 'Hang still from the rings, arms straight, legs together.'],
    ['raise', 'Lift to the lever', 0.6, 2.0, 'exhale', 0.95, 'Pull the straight arms down toward the hips and lift the straight body to horizontal; keep the rings still.'],
    ['hold', 'Hold', 2.0, 5.0, 'hold', 1, 'Hold horizontal, face up: shoulder blades down, abs and glutes tight, toes pointed.'],
    ['lower', 'Lower', 5.0, 6.2, 'inhale', 0.6, 'Lower slowly to the hang without swinging the rings.'],
    ['reset', 'Reset', 6.2, 6.8, 'natural', 0.2, 'Settle in the hang before the next hold.']],
  reps: '3-10 s holds', tempoNorm: 'About 1.5 s up, 3-10 s hold, 1-1.5 s down (clinical opinion)', progression: 'Longer holds; front lever rows on the rings',
  safety: { cautions: ['Set the rings high enough that the feet clear the floor in the hang.'], regressions: ['Ring tuck front lever.', 'Hanging tucked front lever hold.'], progressions: ['Front lever rows.', 'Longer holds.'] },
}, {
  rings: { Ls: 50, half: 23 }, barH: 232,
  keys: { hang: K(0, 2, 6, { sc: { protract: 2, elevate: 18 } }), set: K(4, 2, 4, { sc: { protract: 0, elevate: 4 } }), lever: K(88, 0, 0, { sc: { protract: -4, elevate: -6 }, neck: [2, 4] }) },
  seq: [['hang', 0], ['hang', 0.6], ['set', 0.85], ['lever', 2.0], ['lever', 5.0], ['set', 6.0], ['hang', 6.3], ['hang', 6.8]],
  holdKey: 'lever', startLabel: 'Hang on the rings', holdLabel: 'Front lever', tempo: ['Hang 0.6 s', '1.4 s up, 3 s hold, 1.3 s down'],
});
