// Ring Back Lever:
// on gymnastic rings (wooden rings on vertical straps from an overhead bar, overhand grip), from
// an inverted hang (body straight, head down, arms straight) the athlete keeps the arms straight and lowers the body
// on past vertical, the arms travelling behind the body, until it is horizontal and face down; holds about 2.5 s with
// the body in one line, then raises back to the inverted hang. Hands planted in the rings; each key solves the root so
// the centre of mass stays under the hands; each ring hangs on its strap and is turned in the hand to point up it
// (b7-03.js leverHang with rings, gear-bars.js ringTiltFit). The rig's shoulder extension limit keeps the arms a little
// out to the sides (rings set slightly wider than the shoulders), as many athletes hold it. Bilateral.
const B7 = require('./families/b7-03');
const ID = 'ring-back-lever';
const K = (pitch, hip, knee, o = {}) => Object.assign({ pitch, hip, knee, ankle: -25, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 0 }, flex: 8 }, o);
B7.leverAuthor({
  id: ID, name: 'Ring Back Lever', url: B7.gv(ID, 17994), aliases: ['Back lever on rings', 'Rings back lever hold', 'Gymnastic rings back lever'], equipment: ['Gymnastic rings'], back: true,
  phases: [['setup', 'Inverted hang', 0, 0.6, 'inhale', 0.4, 'Start in an inverted hang on the rings: body straight and vertical, head down, arms straight.'],
    ['lower', 'Lower to the lever', 0.6, 2.6, 'exhale', 0.9, 'Keep the arms straight and lower the straight body forward, arms travelling behind you, to horizontal.'],
    ['hold', 'Hold', 2.6, 5.1, 'hold', 1, 'Hold horizontal, face down: glutes tight, body in one line, neck long.'],
    ['raise', 'Raise back', 5.1, 6.6, 'inhale', 0.7, 'Raise slowly back to the inverted hang.'],
    ['reset', 'Reset', 6.6, 7.2, 'natural', 0.3, 'Settle in the inverted hang.']],
  reps: '3-10 s holds', tempoNorm: 'About 2 s down, 3-10 s hold, 1.5 s up (clinical opinion)', progression: 'Longer holds; back lever pull-outs',
  safety: { cautions: ['Set the rings high enough that the head clears the floor in the inverted hang.'] },
}, {
  rings: { Ls: 45, half: +(process.env.HALF ?? 26) }, barH: 232,
  keys: { inv: K(-178, 0, 0, { comDX: +(process.env.DX ?? 0) }), lever: K(+(process.env.P ?? -90), 0, 0, { sc: { protract: 10, elevate: 0 }, neck: [-10, -6] }) },
  seq: [['inv', 0], ['inv', 0.6], ['lever', 2.6], ['lever', 5.1], ['inv', 6.6], ['inv', 7.2]], steps: 5,
  holdKey: 'lever', startLabel: 'Inverted hang', holdLabel: 'Back lever', tempo: ['Inverted hang 0.6 s', '2 s down, 2.5 s hold, 1.5 s up'],
});
