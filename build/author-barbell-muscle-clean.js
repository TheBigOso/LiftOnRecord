// Barbell Muscle Clean: a clean
// from the floor with no rebend of the knees. Feet hip width, toes out 8 degrees, planted throughout (heels rise in the
// extension); overhand grip just outside the legs (58 cm between the handle centres). First pull with the back angle held
// to above the knees; full extension onto the balls of the feet with a shrug; the arms keep pulling the bar up close to the
// body with the elbows high and out, then the elbows turn over and the bar settles on the front of the shoulders with the
// knees nearly straight (no dip under). Stand, lower to the thighs and hinge back to the floor. Family b8-13.js olyLift
// (b6-02 oly kit) with a standing receive. Bilateral.
const { r1 } = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-muscle-clean.json');
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
F.olyLift(meta, { kind: 'clean', GW: 58, kneeBand: [0, 20], riseN: 2,
  C: {
    catch: { feet: flat, knee: 9, pitch: -1, sc: { protract: 4, elevate: 10 } },
    absorb: { feet: flat, knee: 10, pitch: -1, sc: { protract: 4, elevate: 8 } },
    rise: { feet: flat, knee: 7, pitch: 0, sc: { protract: 4, elevate: 8 } },
  },
  times: { pull: 0.28, catch: 0.5 }, rows: (set, i) => {
  const { Wn, d, Bk, sw, NH, T } = i, W0 = Wn('d0'), Wh = Wn(`d${NH}`), Wc = Wn('catch');
  set('Start', 'setup', `Plates on the floor; knees ${d(Bk.kneeOf(W0, 'r'))}, trunk ${d(Bk.trunkLean(W0))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(Bk.kneeOf(Wh, 'r'))}, trunk ${d(Bk.trunkLean(Wh))}`);
  set('Catch', 'setup', 'Full extension onto the balls of the feet with a shrug, elbows high and out'); set('Catch', 'peak', `No rebend: knees ${d(Bk.kneeOf(Wc, 'r'))} as the elbows turn over; bar on the front of the shoulders, elbows ${d(i.humElev(Wc))} from the trunk line`);
  set('Grip', 'setup', 'Overhand, 58 cm between the handle centres'); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
  set('Tempo', 'setup', `Set ${T[0][1]} s, first pull ${r1(T[1][1] - T[1][0])} s`); set('Tempo', 'peak', `Extend and turn over ${r1(T[2][1] - T[2][0])} s, stand ${r1(T[3][1] - T[3][0])} s, down ${r1(T[4][1] - T[4][0])} s`);
} });
