// Snatch High Pull: from the
// floor with a wide snatch grip (90 cm between the handle centres), feet hip width, toes out 8 degrees, planted (heels rise
// in the jump). First pull with the back angle held to above the knees; jump: hips, knees and ankles extend onto the balls
// of the feet with a shrug as the bar reaches the hips; then the elbows pull high and out so the bar rises close to the
// lower chest (no turnover). The bar comes back to the hips with the heels down, then down the thighs and the shins to the
// floor like a deadlift. Built from author-barbell-power-snatch.js (b6-02.js oly() kit with the wide grip), stopping at the
// high pull. Bilateral.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const P8 = require('./families/b8-16');
const meta = require('./meta/snatch-high-pull.json');

const O = P8.olyKit(+(process.env.GW ?? 90), { PUP: 0.62, EO: 0.8, PDX: -1, PRANGE: '-20,200', EXM: 2, KNEE_B: 88, SPT12: 10, SPT6: 12, SCE: 8 });
const { F, flat, roll, sc, ARM, HANG, EXT, K, poses, seq } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.58, 0.65, 0.72], NH = FS.length - 1;
const HANG0 = Object.assign({}, HANG, { guesses: [[36, 84, 11, 8, 95, 3, 15]] });
FS.forEach((f, i) => O.addK(`d${i}`, O.solve(O.hingeCfg(f), HANG0, i > 0)));
const CFG = {
  ext: { feet: roll(24), knee: 6, pitch: 0, sc: sc(0, 14) },
  pull: { feet: roll(16), knee: 7, pitch: 1, sc: sc(0, 22) },
  stand: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 2) },
};
const pullSeq = X.eased('d', FS.map((f) => f / FS[NH]), T.pull[0], T.pull[1]).map((x) => ({ t: x.t, name: x.pose }));
pullSeq.push({ t: +(T.pull[1] + 0.03).toFixed(3), name: `d${NH}` });
const t0 = T.highpull[0];
let k = K[`d${NH}`];
k = O.link(k, 'ext', CFG.ext, EXT, [0.25, 0.5, 0.7, 0.85, 0.95], t0 + 0.03, t0 + 0.14);
k = O.link(k, 'pull', CFG.pull, ARM.pull, [0.025, 0.05, 0.08, 0.12, 0.17, 0.23, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], t0 + 0.14, T.highpull[1] - 0.05);
const up = [...pullSeq, ...seq];
seq.length = 0;
// back to the hips: the arms lengthen progressively as the heels come down (in-betweens stop short of the flat foot)
k = O.link(K.pull, 'stand', CFG.stand, EXT, [0.06, 0.12, 0.2, 0.28, 0.36, 0.45, 0.55, 0.65, 0.75, 0.85], T.return[0] + 0.05, T.return[1] - 0.05, true);
const tL = T.lower[0];
k = O.link(K.stand, `e${NH}`, K[`d${NH}`].cfg, HANG, [0.1, 0.2, 0.32, 0.45, 0.6, 0.75, 0.88], tL, tL + 0.55, true);
for (let i = NH - 1; i >= 0; i--) O.addK(`e${i}`, O.solve(K[`d${i}`].cfg, HANG, true));
const down = seq.slice();
const keyframes = [{ t: 0, pose: 'd0' }];
for (const x of up) keyframes.push({ t: x.t, pose: x.name });
for (const x of down) keyframes.push({ t: x.t, pose: x.name });
keyframes.splice(keyframes.findIndex((x) => x.pose === `e${NH}`), 0, { t: +(tL - 0.001).toFixed(3), pose: 'stand' });
const tH2 = tL + 0.6;
keyframes.push({ t: +tH2.toFixed(3), pose: `e${NH}` });
X.eased('e', FS.map((f) => f / FS[NH]), tH2, T.lower[1], true).slice(1).forEach((x) => keyframes.push(x));
keyframes.push({ t: D, pose: 'd0' });
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, P8.kf(keyframes.map((x) => [x.t, x.pose]))));
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(O, ex, 'snatch-high-pull', { skip: /^(hand|thumb|forearm)_/, widthMax: 1.4 });
const pk = P8.fitMeasure(ex, 'kneeFlexion', 4);
const Wn = (n) => L.fk(poses[n], F.contacts), Wf = Wn('d0'), Wp = Wn('pull');
const d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Start', 'setup', `Plates on the floor; knees ${d(B.kneeOf(Wf, 'r'))}, hip channel ${d(poses.d0.ch.hip_r.flex)}, trunk ${d(B.trunkLean(Wf))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(B.kneeOf(Wn(`d${NH}`), 'r'))}, trunk ${d(B.trunkLean(Wn(`d${NH}`)))}`);
set('High pull', 'setup', 'Full extension on the balls of the feet with a shrug, arms long'); set('High pull', 'peak', `Bar ${r1(EQ.barAt(Wp, BB.GRIP).c[1] - Wp.pelvis.p[1])} cm above the pelvis, elbows ${d(B.elbowOf(Wp, 'r'))} and above the bar`);
set('Grip', 'setup', `Wide snatch grip, ${O.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
set('Tempo', 'setup', `Set ${T.setup[1]} s, first pull ${r1(T.pull[1] - T.pull[0])} s`); set('Tempo', 'peak', `Jump and pull ${r1(T.highpull[1] - T.highpull[0])} s, back to the hips ${r1(T.return[1] - T.return[0])} s, down ${r1(T.lower[1] - T.lower[0])} s`);
console.log(`Snatch High Pull: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} measure ${pk}`);
