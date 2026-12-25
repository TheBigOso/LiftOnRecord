// Barbell Clean Pull: from the floor
// with the clean grip (overhand, 58 cm between the handle centres), feet hip width, toes out 8 degrees, planted throughout
// (heels rise in the extension). First pull with the back angle held to above the knees; then an explosive extension of
// the hips, knees and ankles onto the balls of the feet with a shrug, the arms staying straight (no arm pull, no catch).
// Heels down, then the bar is lowered to the thighs and hinged back to the floor. Family b8-13.js olyLift (b6-02 oly kit,
// straight-arm extension key). Bilateral.
const { r1 } = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-clean-pull.json');
F.olyLift(meta, { kind: 'pull', GW: 58, kneeBand: [60, 90], rows: (set, i) => {
  const { Wn, d, Bk, sw, NH, T, poses } = i, W0 = Wn('d0'), Wh = Wn(`d${NH}`), Wt = Wn('top');
  set('Start', 'setup', `Plates on the floor; knees ${d(Bk.kneeOf(W0, 'r'))}, trunk ${d(Bk.trunkLean(W0))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(Bk.kneeOf(Wh, 'r'))}, trunk ${d(Bk.trunkLean(Wh))}`);
  set('Extension', 'setup', 'Bar above the knees, shoulders over the bar'); set('Extension', 'peak', `On the balls of the feet, knees ${d(Bk.kneeOf(Wt, 'r'))}, shoulders shrugged (clavicle elevation ${poses.top.ch.sc_r.elevate}°), arms straight (elbows ${d(Bk.elbowOf(Wt, 'r'))})`);
  set('Grip', 'setup', 'Overhand, 58 cm between the handle centres'); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
  set('Tempo', 'setup', `Set ${T[0][1]} s, first pull ${r1(T[1][1] - T[1][0])} s`); set('Tempo', 'peak', `Extend and shrug ${r1(T[2][1] - T[2][0])} s, top ${r1(T[3][1] - T[3][0])} s, down ${r1(T[4][1] - T[4][0])} s`);
} });
