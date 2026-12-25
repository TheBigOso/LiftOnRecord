// Barbell Power Clean from Blocks:
// the plates rest on pulling blocks so the bar starts at about knee height. Feet hip width, toes out 8 degrees, planted
// throughout (heels rise in the jump); overhand grip just outside the legs (58 cm between the handle centres), arms long,
// shoulders over the bar, back flat. A short first pull off the blocks to above the knees, then the jump: hips, knees and
// ankles extend onto the balls of the feet with a shrug, pull under and catch the bar on the front of the shoulders in a
// quarter squat (elbows high), stand. The bar is lowered to the thighs and hinged back down onto the blocks. Family b8-13.js
// olyLift (b6-02 oly kit, as author-barbell-clean-and-jerk.js); the blocks are sized so the plates rest on them. Bilateral.
const { r1 } = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-power-clean-from-blocks.json');
F.olyLift(meta, { kind: 'clean', GW: 58, startF: +(process.env.FB ?? 0.42), kneeBand: [30, 55], rows: (set, i) => {
  const { Wn, d, Bk, sw, NH, blockH, T } = i, W0 = Wn('d0'), Wh = Wn(`d${NH}`), Wc = Wn('absorb');
  set('Start', 'setup', `Plates on ${blockH} cm blocks (bar ${r1(i.bb0.c[1])} cm high); knees ${d(Bk.kneeOf(W0, 'r'))}, trunk ${d(Bk.trunkLean(W0))} from vertical`); set('Start', 'peak', `Above the knees: knees ${d(Bk.kneeOf(Wh, 'r'))}, trunk ${d(Bk.trunkLean(Wh))}`);
  set('Catch', 'setup', 'Jump onto the balls of the feet with a shrug, elbows high and out'); set('Catch', 'peak', `Quarter squat, knees ${d(Bk.kneeOf(Wc, 'r'))}; bar on the front of the shoulders, elbows ${d(i.humElev(Wc))} from the trunk line`);
  set('Grip', 'setup', 'Overhand, 58 cm between the handle centres'); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
  set('Tempo', 'setup', `Set ${T[0][1]} s, off the blocks ${r1(T[1][1] - T[1][0])} s`); set('Tempo', 'peak', `Jump and catch ${r1(T[2][1] - T[2][0])} s, stand ${r1(T[3][1] - T[3][0])} s, down to the blocks ${r1(T[4][1] - T[4][0])} s`);
} });
