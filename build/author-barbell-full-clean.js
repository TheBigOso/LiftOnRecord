// Barbell Full Clean: the squat
// clean from the floor. Feet hip width, toes out 8 degrees, planted throughout (heels rise in the jump); overhand grip just
// outside the legs (58 cm between the handle centres). First pull with the back angle held to above the knees; jump with a
// shrug; pull under fast and catch the bar on the front of the shoulders in a full front squat (hips below the knees,
// elbows high, trunk upright, root back over mid-foot); stand up out of the squat with the elbows high. Lowered to the
// thighs and hinged back to the floor. Family b8-13.js olyLift (b6-02 oly kit) with the deep catch. Bilateral.
const { r1 } = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-full-clean.json');
const E = (k, v) => +(process.env[k] ?? v);
F.olyLift(meta, { kind: 'clean', GW: 58, kneeBand: [100, 135], riseF: 0.7, riseN: 6,
  C: {
    catch: { feet: { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, knee: E('KC', 106), pitch: E('PC', -20), shX: E('SX', -1), spine: { l5: 2, t12: 0, t6: -2 }, sc: { protract: 4, elevate: 8 } },
    absorb: { feet: { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, knee: E('KA', 112), pitch: E('PA', -22), shX: E('SX', -1), spine: { l5: 2, t12: 0, t6: -2 }, sc: { protract: 4, elevate: 8 } },
    rise: { feet: { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, knee: 60, pitch: -14, shX: E('SX', -1), sc: { protract: 4, elevate: 8 } },
  },
  times: { catch: 0.55 }, rows: (set, i) => {
  const { Wn, d, Bk, sw, NH, T } = i, W0 = Wn('d0'), Wh = Wn(`d${NH}`), Wc = Wn('absorb');
  set('Start', 'setup', `Plates on the floor; knees ${d(Bk.kneeOf(W0, 'r'))}, trunk ${d(Bk.trunkLean(W0))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(Bk.kneeOf(Wh, 'r'))}, trunk ${d(Bk.trunkLean(Wh))}`);
  set('Catch', 'setup', 'Jump onto the balls of the feet with a shrug, then pull under'); set('Catch', 'peak', `Full front squat, knees ${d(Bk.kneeOf(Wc, 'r'))}, trunk ${d(Bk.trunkLean(Wc))} from vertical; bar on the front of the shoulders, elbows ${d(i.humElev(Wc))} from the trunk line`);
  set('Grip', 'setup', 'Overhand, 58 cm between the handle centres'); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
  set('Tempo', 'setup', `Set ${T[0][1]} s, first pull ${r1(T[1][1] - T[1][0])} s`); set('Tempo', 'peak', `Jump and catch ${r1(T[2][1] - T[2][0])} s, stand up ${r1(T[3][1] - T[3][0])} s, down ${r1(T[4][1] - T[4][0])} s`);
} });
