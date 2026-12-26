// Plie Squat Knee Tap: wide
// stance (ankle centres about 64 cm apart), toes turned out about 40 degrees, arms by the sides. Sit straight down between
// the heels with the knees out over the toes, the hands sliding down the thighs; at the bottom tap both hands on the knees
// twice (lift and set down), then stand. Both feet planted. Bilateral. Squat family (build/families/squat.js) as in
// author-deep-sumo-squat-pulse.js; the arms are solved afterwards on each fitted key (b7-25 armR: wrist to a point on the
// thigh, palm down; the left arm copies the right).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/squat');
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');
const K = require('./families/b8-27');
const ID = 'plie-squat-knee-tap';
const meta = require('./families/b8-27-meta').write(ID);
const HALF = +(process.env.HALF || 28), TOE = +(process.env.TOE || 35);
const kl = [['stand', 'setup', 0], ['stand', 'setup', 1], ['l30', 'lower', 0.3], ['l60', 'lower', 0.6], ['l85', 'lower', 0.85], ['bottom', 'lower', 1],
  ['tapUp', 'tap', 0.22], ['bottom', 'tap', 0.45], ['tapUp', 'tap', 0.68], ['bottom', 'tap', 0.9], ['r60', 'rise', 0.35], ['r30', 'rise', 0.7], ['stand', 'rise', 1], ['stand', 'end']];
const { ex, report: r, contacts, poses } = F.author({
  stance: HALF, toe: TOE, kneeTop: 4, kneeBottom: 96, pitchBottom: -22, backBottom: -12, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', lead: 1.5,
  depths: { stand: 0, l30: 0.3, l60: 0.6, l85: 0.85, bottom: 1, r60: 0.6, r30: 0.3 },
  keyframes: K.kf(meta, kl),
}, meta);
// arms: hanging at the sides when standing; wrist on the front of the thigh at fraction u from hip to knee, `up` cm above it
const DOWN = { shoulder_r: { plane: 60, elev: +(process.env.EL || 22), axial: 0 }, elbow_r: { flex: 20 }, wrist_r: { pron: 0, flex: 0, dev: 0 } };
let prev = clone(DOWN);
function armTo(p, u, up) {
  const W = L.fk(p, contacts), tgt = V.add(V.add(W.hip_r.p, V.scale(V.sub(W.knee_r.p, W.hip_r.p), u)), [2, up, 1.5]);
  const q = S.armR(p, { at: tgt, palm: [0.2, -1, 0], fing: [1, -0.4, 0.4], wN: 1.5, wF: 0.8, prev, iters: 500 }, contacts);
  const err = q.__err; delete q.__err; prev = { shoulder_r: clone(q.ch.shoulder_r), elbow_r: clone(q.ch.elbow_r), wrist_r: clone(q.ch.wrist_r) };
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  q.ch.sc_r = { protract: 6, elevate: 0 }; q.ch.sc_l = clone(q.ch.sc_r);
  q.__e = err; return q;
}
for (const n of ['stand', 'l30', 'r30', 'l60', 'r60']) Object.assign(poses[n].ch, clone(DOWN), { shoulder_l: clone(DOWN.shoulder_r), elbow_l: clone(DOWN.elbow_r), wrist_l: clone(DOWN.wrist_r) });
const errs = {};
for (const [n, u, up] of [['l85', 0.9, +(process.env.U3 || 11)], ['bottom', 0.9, +(process.env.U4 || 9)]]) { poses[n] = armTo(poses[n], u, up); errs[n] = poses[n].__e; delete poses[n].__e; }
poses.tapUp = armTo(clone(poses.bottom), 0.9, 17); errs.tapUp = poses.tapUp.__e; delete poses.tapUp.__e;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const pk = X.fitMeasure(ex, 'kneeFlexion');
// hands vs thighs: the palm rests on the thigh (contact), never deep inside it
const F20 = require('./families/b6-20');
let gap = 99; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 500; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 500), contacts); gap = Math.min(gap, F20.shapeGap(W, ['forearm_r', 'hand_r'], ['thigh_r', 'quad_r', 'pelvis', 'abdomen']).d); } }
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance width', 'setup', `${2 * HALF} cm between the ankles (≈${(2 * HALF / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(F.kneeOf(Wb, 'r'))} at the bottom`);
set('Hands', 'setup', 'By the sides'); set('Hands', 'peak', 'Reach down to the knees as you sink, tap them twice (lift about 8 cm)');
set('Trunk lean', 'setup', d(F.trunkLean(Wt))); set('Trunk lean', 'peak', `${d(F.trunkLean(Wb))} from vertical`);
set('Tempo', 'setup', '0.5 s'); set('Tempo', 'peak', '1.4 s down, two taps in 1 s, 1.2 s up');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[r.dorsi < 34, `dorsi ${r.dorsi}`], [gap > -1.5, `hand into the thigh ${r1(gap)}`], [Math.max(...Object.values(errs)) < 3, `arm target missed ${JSON.stringify(errs)}`]]);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} peak ${pk.toFixed(1)} gap ${r1(gap)} errs ${JSON.stringify(errs)}\n  ${JSON.stringify({ knee: r.knee, dorsi: r.dorsi, floor: rep.floor, slide: rep.slide, trunk: [r.trunkTop, r.trunkBottom] })}`);
if (process.env.DBG) for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); console.log(n, JSON.stringify(F20.shapeGap(W, ['forearm_r', 'hand_r'], ['thigh_r', 'quad_r', 'pelvis', 'abdomen'])), JSON.stringify(poses[n].ch.hip_r)); }
