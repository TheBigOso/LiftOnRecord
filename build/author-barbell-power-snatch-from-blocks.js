// Barbell Power Snatch From Blocks:
// the plates rest on pulling blocks so the bar starts at about knee height. Wide snatch grip (90 cm between the handle
// centres), feet hip width, toes out 8 degrees, planted throughout (heels rise in the jump), arms long, shoulders over the
// bar. A short pull off the blocks to above the knees; jump: hips, knees and ankles extend with a shrug as the bar reaches
// the hips; high pull with the elbows high and out; turnover: the bar passes the face and the arms punch up to lock out
// overhead as the lifter drops into a quarter squat; stand. Lowered in front of the face and chest to the hips and hinged
// back onto the blocks. Family b8-13.js olyLift (b6-02 oly kit with the wide grip, as author-barbell-power-snatch.js).
// Bilateral.
const { r1 } = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-power-snatch-from-blocks.json');
F.olyLift(meta, { kind: 'snatch', GW: 90, FH: 0.72, startF: +(process.env.FB ?? 0.3), env: { PUP: 0.62, EO: 0.8, PDX: -1, PRANGE: '-20,200', EXM: 2, KNEE_B: 88, SPT12: 10, SPT6: 12, SCE: 8 },
  hang0: { guesses: [[36, 84, 11, 8, 95, 3, 15]] }, kneeBand: [35, 55], rows: (set, i) => {
  const { Wn, d, Bk, sw, NH, blockH, T } = i, W0 = Wn('d0'), Wh = Wn(`d${NH}`), Wc = Wn('absorb');
  set('Start', 'setup', `Plates on ${blockH} cm blocks (bar ${r1(i.bb0.c[1])} cm high); knees ${d(Bk.kneeOf(W0, 'r'))}, trunk ${d(Bk.trunkLean(W0))} from vertical`); set('Start', 'peak', `Above the knees: knees ${d(Bk.kneeOf(Wh, 'r'))}, trunk ${d(Bk.trunkLean(Wh))}`);
  set('Catch', 'setup', 'Full extension on the balls of the feet, shrug, elbows high and out'); set('Catch', 'peak', `Quarter squat, knees ${d(Bk.kneeOf(Wc, 'r'))}, arms locked overhead (elbows ${d(Bk.elbowOf(Wc, 'r'))})`);
  set('Grip', 'setup', 'Wide snatch grip, 90 cm between the handle centres'); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
  set('Tempo', 'setup', `Set ${T[0][1]} s, off the blocks ${r1(T[1][1] - T[1][0])} s`); set('Tempo', 'peak', `Jump and catch ${r1(T[2][1] - T[2][0])} s, stand ${r1(T[3][1] - T[3][0])} s, down to the blocks ${r1(T[4][1] - T[4][0])} s`);
} });
