// Lying Tuck-up Knee Tap: lying
// on the back on a mat, legs straight, arms reaching overhead on the mat. Curl the trunk up while pulling the knees in
// toward the chest (balanced on the buttocks), swing the arms forward and tap both hands on the knees, then straighten the
// legs and roll back down with the arms returning overhead. Bilateral. Body shapes from the b7-39 supine body (trunk angle
// from the floor, legs by thigh angle and knee flexion, grounded on the lowest point); the hands are solved onto the knees.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/core-a');
const X = require('./families/b6-14');
const F = require('./families/b7-39');
const K = require('./families/b8-27');
const ID = 'lying-tuck-up-knee-tap';
const meta = require('./families/b8-27-meta').write(ID);

const LIE = { r: { heel: 0.2, knee: 3, dorsi: -20, abd: 0 }, l: { heel: 0.2, knee: 3, dorsi: -20, abd: 0 } };
const tuckLegs = (thigh, knee) => ({ r: { thigh, knee, dorsi: -20, abd: 2 }, l: { thigh, knee, dorsi: -20, abd: 2 } });
// hands on the knees: wrists `up` cm above the knee joints (a little toward the hips), palms down
const toKnees = (up = 7) => (p) => { const W = L.fk(p), off = (s) => V.add(W[`knee_${s}`].p, V.add(V.scale(V.norm(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p)), 4), [0, up, s === 'r' ? 3 : -3])); return F.armsTo(p, off('r'), off('l'), { flex: null, guess: [90, 70, 0] }); };
const fwd = (a) => (p) => F.armsAt(p, a, { out: 0.14, guess: [90, 110, 0] });
const Kp = {
  lie: { pitch: 0, legs: LIE, arms: F.armsOverhead },
  rise: { trunk: 18, curl: { l5: 2, t12: 10, t6: 10 }, neck: 26, legs: tuckLegs(28, 55), arms: fwd(115) },
  tuck: { trunk: 46, curl: { l5: 10, t12: 14, t6: 10 }, neck: 18, legs: tuckLegs(+(process.env.TH || 62), +(process.env.KN || 105)), arms: toKnees(+(process.env.UP || 12)) },
  tap: { trunk: 46.5, curl: { l5: 10, t12: 14, t6: 10 }, neck: 18, legs: tuckLegs(+(process.env.TH || 62), +(process.env.KN || 105)), arms: toKnees(+(process.env.UP || 12) + 6) },
  back: { trunk: 16, curl: { l5: 3, t12: 9, t6: 9 }, neck: 24, legs: tuckLegs(22, 40), arms: fwd(130) },
};
const poses = {};
for (const [n, k] of Object.entries(Kp)) poses[n] = F.body(k);
const keyframes = K.kf(meta, [['lie', 'setup', 0], ['lie', 'setup', 1], ['rise', 'tuck', 0.45], ['tuck', 'tuck', 1], ['tap', 'tap', 0.35], ['tuck', 'tap', 0.7], ['tuck', 'tap', 1], ['back', 'extend', 0.5], ['lie', 'extend', 1], ['lie', 'end']]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 61] }];
K.unwrapKeys(ex);
const F20 = require('./families/b6-20');
let gap = 99; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 500; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 500), []); gap = Math.min(gap, F20.shapeGap(W, ['forearm_r', 'hand_r'], ['thigh_r', 'quad_r', 'shank_r', 'calf_r', 'head', 'jaw']).d); } }
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const pk = X.fitMeasure(ex, 'hipFlexion');
const Wt = L.fk(poses.tuck), set = F.setKin(ex), d = F.deg;
const kneeErr = r1(V.len(V.sub(Wt.wrist_r.p, Wt.knee_r.p)));
set('Trunk', 'Lying flat', `${d(C.trunkFromFloor(Wt))} off the floor at the top`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(poses.tuck.ch.hip_r.flex)} in the tuck`);
set('Knee', 'Straight', `${d(poses.tuck.ch.knee_r.flex)} in the tuck`);
set('Arms', 'Overhead on the mat', `Hands on the knees (wrist ${kneeErr} cm from the knee joint), one tap`);
set('Tempo', 'Lying 0.6 s', '1 s up, 0.5 s tap, 1.2 s down, 0.6 s rest');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [gap > -1, `arm into the body ${r1(gap)}`]]);
console.log(`Lying Tuck-up Knee Tap: wrote ${L.write(ex)} peak ${pk.toFixed(1)} gap ${r1(gap)}\n  ${JSON.stringify(rep)}`);
if (process.env.DBG) { const tl = L.R.buildTimeline(ex); for (let t = 0; t <= ex.timeline.duration; t += 0.1) { const W = L.R.evalPose(L.rig, tl.pose(t), []); const g = F20.shapeGap(W, ['forearm_r', 'hand_r'], ['thigh_r', 'quad_r', 'shank_r', 'calf_r', 'head', 'jaw']); if (g.d < 0.5) console.log(t.toFixed(1), JSON.stringify(g)); } }
