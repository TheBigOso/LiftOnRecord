// Negative Front Lever Raise:
// an eccentric front lever drill on a pull-up bar (overhand grip, hands about
// shoulder width). From an inverted hang (body straight and near vertical, just in front of the bar) the athlete lowers
// the straight body slowly, about 4 s, to a horizontal front lever, holds briefly, then tucks the knees to the chest,
// rolls back up and extends the legs to the inverted hang to start the next lowering. Hands planted on the bar; each key solves the root so
// the centre of mass stays under the hands (b7-03.js leverHang). Bilateral.
const B7 = require('./families/b7-03');
const ID = 'negative-front-lever-raise';
const K = (pitch, hip, knee, o = {}) => Object.assign({ pitch, hip, knee, ankle: -25, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 0 }, flex: 8 }, o);
B7.leverAuthor({
  id: ID, name: 'Negative Front Lever Raise', url: B7.gv(ID, 24226), aliases: ['Front lever negative', 'Eccentric front lever', 'Front lever lowering'], equipment: ['Pull-up bar'],
  phases: [['setup', 'Inverted hang', 0, 0.6, 'inhale', 0.5, 'Start in an inverted hang: body straight, feet over the bar, arms straight.'],
    ['lower', 'Slow lowering', 0.6, 4.6, 'exhale', 1, 'Lower the straight body slowly, pulling the straight arms down hard against the drop.'],
    ['hold', 'Lever hold', 4.6, 5.2, 'hold', 1, 'Stop and hold horizontal, face up.'],
    ['tuck', 'Tuck', 5.2, 6.0, 'inhale', 0.5, 'Pull the knees to the chest to shorten the lever.'],
    ['return', 'Roll back up', 6.0, 7.4, 'natural', 0.5, 'Roll back up and extend the legs to the inverted hang.']],
  reps: '3-5 slow negatives', tempo: 'About 4 s lowering, brief hold, easy return', tempoNorm: 'Slow eccentric, about 3-5 s (clinical opinion)', progression: 'Slower negatives, then front lever raises',
  safety: { regressions: ['Tucked front lever negatives.', 'Hanging tucked front lever hold.'], progressions: ['Slower lowering.', 'Hanging front lever raise.'] },
}, {
  keys: { inv: K(+(process.env.PI ?? 162), 0, 0, { comDX: 14 }), lever: K(88, 0, 0, { sc: { protract: -4, elevate: -6 }, neck: [2, 4] }),
    tuckL: K(110, 120, 130, { spine: [10, 8, 5], neck: [6, 8], ankle: -30, sc: { protract: 2, elevate: -4 } }), tuckI: K(+(process.env.TP ?? 135), 110, 120, { spine: [8, 6, 4], neck: [4, 4], ankle: -30, comDX: +(process.env.TD ?? 28) }), open: K(+(process.env.OP ?? 150), 45, 30, { neck: [2, 2], comDX: +(process.env.OD ?? 18) }) },
  seq: [['inv', 0], ['inv', 0.6], ['lever', 4.6], ['lever', 5.2], ['tuckL', 6.0], ['tuckI', 6.5], ['open', 7.0], ['inv', 7.4]], steps: 5,
  holdKey: 'lever', startLabel: 'Inverted hang', holdLabel: 'Front lever at the end of the lowering', tempo: ['Inverted 0.6 s', '4 s lowering, 0.6 s hold, 2.2 s tuck and return'],
});
