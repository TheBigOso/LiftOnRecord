// Barbell Clean High Pull: from the
// floor with the clean grip (overhand, 58 cm between the handle centres), feet hip width, toes out 8 degrees, planted
// throughout (heels rise in the jump). First pull with the back angle held to above the knees; jump: hips, knees and ankles
// extend onto the balls of the feet with a shrug and the bar keeps rising close to the body to the lower chest with the
// elbows high and out (no catch). Heels down with the bar held high for a moment, then lowered to the thighs and hinged back
// to the floor. Family b8-13.js olyLift (b6-02 oly kit, as author-barbell-hang-clean-high-pull.js from the floor). Bilateral.
const { r1 } = require('./lib');
const F = require('./families/b8-13');
const EQ = require('./families/equip');
const BB = require('./families/barbell');
const meta = require('./meta/barbell-clean-high-pull.json');
F.olyLift(meta, { kind: 'highpull', GW: 58, kneeBand: [60, 90], rows: (set, i) => {
  const { Wn, d, Bk, sw, NH, T } = i, W0 = Wn('d0'), Wh = Wn(`d${NH}`), Wp = Wn('pull'), bp = EQ.barAt(Wp, BB.GRIP);
  set('Start', 'setup', `Plates on the floor; knees ${d(Bk.kneeOf(W0, 'r'))}, trunk ${d(Bk.trunkLean(W0))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(Bk.kneeOf(Wh, 'r'))}, trunk ${d(Bk.trunkLean(Wh))}`);
  set('High pull', 'setup', 'Full extension on the balls of the feet with a shrug'); set('High pull', 'peak', `Bar to ${r1(Wp.shoulder_r.p[1] - bp.c[1])} cm below shoulder height, ${r1(bp.c[0] - Wp.shoulder_r.p[0])} cm in front of the shoulder joints; elbows ${d(i.humElev(Wp))} from the trunk line, high and out; no catch`);
  set('Grip', 'setup', 'Overhand, 58 cm between the handle centres'); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
  set('Tempo', 'setup', `Set ${T[0][1]} s, first pull ${r1(T[1][1] - T[1][0])} s`); set('Tempo', 'peak', `Jump and pull ${r1(T[2][1] - T[2][0])} s, hold ${r1(T[3][1] - T[3][0])} s, down ${r1(T[4][1] - T[4][0])} s`);
} });
