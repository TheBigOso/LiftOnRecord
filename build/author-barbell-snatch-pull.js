// Barbell Snatch Pull: from the
// floor with a wide snatch grip (90 cm between the handle centres), feet hip width, toes out 8 degrees, planted (heels rise
// in the extension). First pull with the back angle held to above the knees; second pull: hips, knees and ankles extend
// onto the balls of the feet with a big shrug as the bar reaches the hip crease, arms long (no pull under); heels back
// down standing tall; the bar is lowered down the thighs and the shins to the floor like a deadlift. Built from
// author-barbell-power-snatch.js (b6-02.js oly() kit with the wide grip, both arms on the bar at every key and in-between
// key on one continuous branch), stopping after the extension. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const P8 = require('./families/b8-16');
const meta = require('./meta/barbell-snatch-pull.json');

const O = P8.olyKit(+(process.env.GW ?? 90), { PUP: 0.62, EO: 0.8, PDX: -1, PRANGE: '-20,200', EXM: 2, KNEE_B: 88, SPT12: 10, SPT6: 12, SCE: 8 });
const { F, flat, roll, sc, HANG, EXT, K, poses, seq } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.58, 0.65, 0.72], NH = FS.length - 1;
const HANG0 = Object.assign({}, HANG, { guesses: [[36, 84, 11, 8, 95, 3, 15]] });
FS.forEach((f, i) => O.addK(`d${i}`, O.solve(O.hingeCfg(f), HANG0, i > 0)));
const CFG = {
  ext: { feet: roll(24), knee: 6, pitch: 1, sc: sc(0, 22) },
  stand: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 2) },
};
const pullSeq = X.eased('d', FS.map((f) => f / FS[NH]), T.pull[0], T.pull[1]).map((x) => ({ t: x.t, name: x.pose }));
pullSeq.push({ t: +(T.pull[1] + 0.03).toFixed(3), name: `d${NH}` });
let k = K[`d${NH}`];
k = O.link(k, 'ext', CFG.ext, EXT, [0.15, 0.3, 0.45, 0.6, 0.72, 0.84, 0.93], T.extend[0] + 0.03, T.extend[1] - 0.05);
// heels down, standing tall (a rolling foot lerped to a flat one degenerates for heel pitches under about 2 degrees: the
// in-betweens stop at 0.85)
k = O.link(k, 'stand', CFG.stand, EXT, [0.15, 0.3, 0.45, 0.6, 0.72, 0.85], T.finish[0], T.finish[1] - 0.1);
const up = [...pullSeq, ...seq];
seq.length = 0;
const tL = T.lower[0];
k = O.link(K.stand, `e${NH}`, K[`d${NH}`].cfg, HANG, [0.1, 0.2, 0.32, 0.45, 0.6, 0.75, 0.88], tL, tL + 0.55, true);
for (let i = NH - 1; i >= 0; i--) O.addK(`e${i}`, O.solve(K[`d${i}`].cfg, HANG, true));
const down = seq.slice();
const keyframes = [{ t: 0, pose: 'd0' }];
for (const x of up) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: T.finish[1], pose: 'stand' });
for (const x of down) keyframes.push({ t: x.t, pose: x.name });
const tH2 = tL + 0.6;
keyframes.push({ t: +tH2.toFixed(3), pose: `e${NH}` });
X.eased('e', FS.map((f) => f / FS[NH]), tH2, T.lower[1], true).slice(1).forEach((x) => keyframes.push(x));
keyframes.push({ t: D, pose: 'd0' });
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, keyframes));
ex.props = [BB.barbellProp()];
const sw = P8.finishBar(O, ex, 'barbell-snatch-pull', { skip: /^(hand|thumb|forearm)_/, widthMax: 1.4 });
const pk = P8.fitMeasure(ex, 'kneeFlexion', 4);
const Wn = (n) => L.fk(poses[n], F.contacts), Wf = Wn('d0'), We = Wn('ext');
const d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Start', 'setup', `Plates on the floor; knees ${d(B.kneeOf(Wf, 'r'))}, hip channel ${d(poses.d0.ch.hip_r.flex)}, trunk ${d(B.trunkLean(Wf))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(B.kneeOf(Wn(`d${NH}`), 'r'))}, trunk ${d(B.trunkLean(Wn(`d${NH}`)))}`);
set('Extension', 'setup', 'Bar at the hip crease, arms long'); set('Extension', 'peak', `On the balls of the feet, knees ${d(B.kneeOf(We, 'r'))}, trunk ${d(B.trunkLean(We))}, shoulders shrugged, elbows ${d(B.elbowOf(We, 'r'))}`);
set('Grip', 'setup', `Wide snatch grip, ${O.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
set('Tempo', 'setup', `Set ${T.setup[1]} s, first pull ${r1(T.pull[1] - T.pull[0])} s`); set('Tempo', 'peak', `Extension ${r1(T.extend[1] - T.extend[0])} s, stand ${r1(T.finish[1] - T.finish[0])} s, down ${r1(T.lower[1] - T.lower[0])} s`);
console.log(`Barbell Snatch Pull: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} measure ${pk}`);
