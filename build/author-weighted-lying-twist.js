// Weighted Lying Twist: supine on a mat, hips and knees bent about
// 90 degrees with the knees together (legs off the floor, tabletop), a weight plate (30 cm) held straight up over the chest
// in both hands at 3 and 9 o'clock. Lower both knees to one side under control by rolling the pelvis while the shoulders,
// upper back and plate stay still, return through the middle and lower to the other side. The pelvis twist is the one in
// author-bent-knee-lying-twist.js (T6 held fixed, rotation shared by the lumbar and thoracic segments); the arms are solved
// once onto the plate rim (b7-31 twoGrip via family b8-23 raiseRig) and keep their channels, so the plate rides with T6.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const meta = require('./families/b8-23-meta').write('weighted-lying-twist');
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const Dp = 30;

const TWIST = +(process.env.TWIST || 50);   // pelvis roll at the end of each side (degrees)
let base = M.lie({ kneeFlex: 0, headRest: 'floor' });
// exact supine pelvis (pitch 90) so the twist can be written as a single long-axis channel (see twist())
{ const W = L.fk(base), b0 = Math.min(M.bottomOf(W, 'buttock_r'), M.bottomOf(W, 'pelvis')); base.root.rot = { pitch: 90 }; const b1 = Math.min(M.bottomOf(L.fk(base), 'buttock_r'), M.bottomOf(L.fk(base), 'pelvis')); base.root.pos[1] = r1(base.root.pos[1] + b0 - b1); base = CA.restHead(base); }
// tabletop legs: thighs vertical, knees 90, knees and feet together
for (const s of ['r', 'l']) { base.ch[`knee_${s}`] = { flex: 90 }; base.ch[`ankle_${s}`] = { dorsi: -15 }; }
{ let lo = 40, hi = 140; for (let i = 0; i < 50; i++) { const h = (lo + hi) / 2; base.ch.hip_r = { flex: h, abd: -3, rot: 0 }; if (CA.thighFromFloor(L.fk(base)) < 90) lo = h; else hi = h; } base.ch.hip_r = { flex: r1((lo + hi) / 2), abd: -3, rot: 0 }; CA.mirrorLeg(base); }
// arms straight up over the chest holding the plate at the rim (no hand contacts)
const HC = [];
const RIG = P8.raiseRig({ pose: base, contacts: [] }, { D: Dp, sc: false, regPlane: 85, regPron: 80, regAxial: 0, flex: 6 });
{ const W = L.fk(base), Sm = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5); console.log('  shoulders', Sm.map(r1)); }
const armQ = RIG.key(180, null, 0, { tilt: 90, radAdj: -2 }); const ARM_ERR = armQ.__err; delete armQ.__err; delete armQ.__cost;
for (const s of ['r', 'l']) for (const j of ['shoulder', 'elbow', 'wrist']) base.ch[`${j}_${s}`] = clone(armQ.ch[`${j}_${s}`]);
const W0 = L.fk(base, HC), T6 = W0.spine_t6.p, T6Q = W0.spine_t6.q, LONG = Q.rot(W0.pelvis.q, [0, 1, 0]);
const buttLow = (W) => Math.min(M.bottomOf(W, 'buttock_r'), M.bottomOf(W, 'buttock_l'), M.bottomOf(W, 'pelvis'), M.bottomOf(W, 'thigh_r'), M.bottomOf(W, 'thigh_l'));
const B0 = buttLow(W0);
const hipTilt = (W) => { const d = V.sub(W.hip_r.p, W.hip_l.p); return Math.atan2(-d[1], d[2]) / L.R.DEG; }; // + = right hip down (knees to the right)

// Pelvis rolled `th` degrees (knees toward the right for th > 0): root and spine rotations so the upper back (T6) keeps
// its place and orientation and the pelvis turns about its own long axis, the low side staying on the mat.
function twist(th, extraDrop = 0) {
  // Root Euler angles re-expressed as yaw -90 / roll +90: lying on the back that is the same orientation, and the pitch
  // channel then turns the pelvis about the body's long axis (no gimbal flip between the keys).
  const p = clone(base);
  p.root.rot = { yaw: -90, pitch: 90, roll: 90 };
  // spine rotation shared 12/44/44 between the lumbar, lower and mid thoracic segments (one variable: ch.spine_t12.rot)
  const SPL = { spine_l5: 0.12 / 0.44, spine_t6: 1 };
  const paths = ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch', 'ch.spine_t12.rot', 'ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.spine_l5.flex', 'ch.spine_t12.flex', 'ch.spine_t6.flex'];
  const tie = (q) => { const r = q.ch.spine_t12.rot; q.ch.spine_l5 = Object.assign({}, q.ch.spine_l5, { rot: r * SPL.spine_l5 }); q.ch.spine_t6 = Object.assign({}, q.ch.spine_t6, { rot: r }); return q; };
  const objs = [
    (W) => V.sub(W.spine_t6.p, T6).map((v) => v * 12),
    (W) => [...V.sub(Q.rot(W.spine_t6.q, [1, 0, 0]), Q.rot(T6Q, [1, 0, 0])), ...V.sub(Q.rot(W.spine_t6.q, [0, 1, 0]), Q.rot(T6Q, [0, 1, 0]))].map((v) => v * 120),
    (W) => [(hipTilt(W) - th) * 1],
    (W) => [(buttLow(W) - (B0 - extraDrop)) * 6],
    (W, q) => [(q.ch.spine_l5.latFlex || 0) * 0.05, (q.ch.spine_t12.latFlex || 0) * 0.05, (q.ch.spine_t6.latFlex || 0) * 0.05, (q.ch.spine_l5.flex - base.ch.spine_l5.flex) * 0.05, (q.ch.spine_t12.flex - base.ch.spine_t12.flex) * 0.05],
    CA.limitPen(['ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.spine_l5.rot', 'ch.spine_l5.flex', 'ch.spine_t12.flex', 'ch.spine_t6.flex'], 4),
    (W, q) => [(q.ch.spine_t6.flex - base.ch.spine_t6.flex) * 0.05],
  ];
  const set = (x) => { const q = clone(p); paths.forEach((pt, i) => L.setPathV(q, pt, x[i])); return tie(q); };
  const res = (x) => { const q = set(x), W = L.fk(q); return objs.flatMap((f) => f(W, q)); };
  const sol = L.R.solveLM(paths.map((pt) => L.getPath(p, pt) ?? 0), res, { iters: 1500 });
  const s = { pose: set(sol.x) };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) for (const c of ['rot', 'latFlex', 'flex']) if (s.pose.ch[j][c] != null) s.pose.ch[j][c] = r1(s.pose.ch[j][c]);
  for (const k of ['yaw', 'pitch', 'roll']) s.pose.root.rot[k] = +s.pose.root.rot[k].toFixed(2);
  s.pose.root.pos = s.pose.root.pos.map((v) => +v.toFixed(2));
  return s.pose;
}
// pelvis drop of the low side while rolled (cm, negative = a little higher): the rolled hip and thigh keep a few mm off
// the mat so the interpolation between keys does not dip into it
const DROP = +(process.env.DROP || -0.4);
const keyR = (th) => twist(th, DROP);
const poses = { mid: twist(0), r1: keyR(TWIST * 0.45), r2: keyR(TWIST), r2h: keyR(TWIST + 2), r3: keyR(TWIST * 0.5), l1: keyR(-TWIST * 0.45), l2: keyR(-TWIST), l2h: keyR(-TWIST - 2), l3: keyR(-TWIST * 0.5) };
// head turns a little away from the knees (optional cue); keep it subtle
for (const [n, sg] of [['r2', -1], ['r2h', -1], ['l2', 1], ['l2h', 1]]) { const hp = poses[n]; hp.ch.neck_c7 = Object.assign({}, hp.ch.neck_c7, { rot: r1(sg * 8) }); hp.ch.head_c1 = Object.assign({}, hp.ch.head_c1, { rot: r1(sg * 12) }); }
const keyframes = [{ t: 0, pose: 'mid' }, { t: 0.6, pose: 'mid' }, { t: 1.4, pose: 'r1' }, { t: 2.2, pose: 'r2' }, { t: 2.7, pose: 'r2h' }, { t: 3.5, pose: 'r3' }, { t: 4.2, pose: 'mid' },
  { t: 5.0, pose: 'l1' }, { t: 5.8, pose: 'l2' }, { t: 6.3, pose: 'l2h' }, { t: 7.1, pose: 'l3' }, { t: 7.8, pose: 'mid' }, { t: 8.2, pose: 'mid' }];
const ex = CA.buildModule(meta, poses, keyframes, HC);

let pmin = 1e9, plow = 1e9; const opt = RIG.opt;
const rep = CA.scan(ex, { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: hipTilt, knees: (W) => Math.min(W.knee_r.p[1], W.knee_l.p[1]), butt: buttLow,
  plate: (W) => { const c = B.GB.plateClear(W, opt, /^(hand|thumb)_/).d; pmin = Math.min(pmin, c); const pa = B.GB.plateAt(W, opt); plow = Math.min(plow, pa.c[1] - pa.r); return c; } });
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }, B.GB.plateProp(opt)];
const Wr = L.fk(poses.r2h, HC), d = (v) => `≈${Math.round(v)}°`, pk = poses.r2h;
B.kin(ex, {
  'Pelvis rotation': ['Knees over the hips', `Pelvis rolled ${d(hipTilt(Wr))} to each side; knees ${Math.round(Math.min(Wr.knee_r.p[1], Wr.knee_l.p[1]))} cm above the floor (from ${Math.round(W0.knee_r.p[1])})`],
  'Hip and knee': [`Hips ${d(base.ch.hip_r.flex)}, knees ${d(CA.kneeOf(W0, 'r'))} (tabletop)`, 'Unchanged; knees stay together'],
  Plate: [`${Dp} cm plate straight up over the chest, rim at 3 and 9 o'clock`, `Still (T6 moves ${rep.upperBack[1]} cm)`],
  Tempo: ['Centre 0.6 s', '1.6 s down to the side, 0.5 s pause, 1.5 s back through the middle, each side; 8.2 s loop'],
});
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(base.ch.hip_r.flex - 4), max: Math.ceil(base.ch.hip_r.flex + 4) };
console.log(`Weighted lying twist: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} armErr ${ARM_ERR} plateClear ${pmin.toFixed(2)} plateLow ${plow.toFixed(1)}`);
M.guard('weighted-lying-twist', ex, rep, [rep.upperBack[1] > 0.8 && `upper back moves ${rep.upperBack[1]} cm`, Math.abs(hipTilt(Wr)) < TWIST - 3 && `pelvis only rolls ${hipTilt(Wr).toFixed(1)} degrees`, pmin < -0.3 && `plate into the body ${pmin}`, ARM_ERR > 1 && `grip miss ${ARM_ERR}`]);
