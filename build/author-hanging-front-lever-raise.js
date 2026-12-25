// Hanging Front Lever Raise:
// on a pull-up bar (overhand grip, hands
// about shoulder width), from a front lever (body straight, horizontal, face up) the athlete keeps the arms and body
// straight and pulls the arms down toward the hips to raise the body up to an inverted hang (feet above the bar, body
// just in front of it), then lowers back to the horizontal lever under control. Hands planted on the bar; each key solves
// the root so the centre of mass stays under the hands, shifted a little in front of the bar near the top so the legs
// pass it (b7-03.js leverHang). Bilateral.
const B7 = require('./families/b7-03');
const ID = 'hanging-front-lever-raise';
const K = (pitch, hip, knee, o = {}) => Object.assign({ pitch, hip, knee, ankle: -25, spine: [0, 0, 0], neck: [2, 4], sc: { protract: -4, elevate: -6 }, flex: 8 }, o);
B7.leverAuthor({
  id: ID, name: 'Hanging Front Lever Raise', url: B7.gv(ID, 17628), aliases: ['Front lever raise', 'Front lever raises to inverted hang', 'Straight-body lever raise'], equipment: ['Pull-up bar'],
  phases: [['setup', 'Front lever', 0, 0.8, 'natural', 0.9, 'Start in a front lever: body straight and horizontal, arms straight, shoulder blades down.'],
    ['raise', 'Raise to inverted', 0.8, 2.6, 'exhale', 1, 'Keep everything straight and pull the arms down to the hips, raising the body to an inverted hang.'],
    ['top', 'Inverted hang', 2.6, 3.0, 'hold', 0.6, 'Pause with the body near vertical, just in front of the bar.'],
    ['lower', 'Lower to the lever', 3.0, 5.2, 'inhale', 0.9, 'Lower slowly back to horizontal without bending the hips or the arms.'],
    ['hold', 'Hold the lever', 5.2, 5.8, 'hold', 1, 'Stop and hold horizontal before the next rep.']],
  reps: '3-6', tempo: 'About 1.8 s up, 2.2 s down, brief holds', tempoNorm: 'Slow and even both ways (clinical opinion)', progression: 'More reps, then front lever pull-ups',
  safety: { regressions: ['Tucked front lever raises.', 'Hanging front lever hold.'], progressions: ['More reps.', 'Front lever pull-ups.'] },
}, {
  keys: { lever: K(+(process.env.P ?? 88), 0, 0), inv: K(+(process.env.PI ?? 162), 0, 0, { comDX: +(process.env.DX ?? 14), sc: { protract: 0, elevate: 0 }, neck: [0, 0] }) },
  seq: [['lever', 0], ['lever', 0.8], ['inv', 2.6], ['inv', 3.0], ['lever', 5.2], ['lever', 5.8]], steps: 5,
  holdKey: 'lever', startLabel: 'Front lever', holdLabel: 'Front lever at each end', tempo: ['Lever 0.8 s', '1.8 s up, 0.4 s inverted, 2.2 s down, 0.6 s hold'],
});
