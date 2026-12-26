// Dumbbell Crunch-up: supine on a mat, knees bent about 90
// degrees with the feet flat (planted), one dumbbell held by its ends in both hands with straight arms over the chest
// (b7-14 wheelKey, palms on the plates). Curl the head, shoulders and shoulder blades off the mat, pushing the dumbbell up
// toward the ceiling, squeeze, then lower with control. Crunch keys and lying base as author-medicine-ball-crunch.js
// (core-a); arms locked to the thorax. Bilateral. Same builder as author-dumbbell-crunch-hold-with-legs-off.js.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-crunch-up.json');
const ID = meta.exercise.id;

const LEN = 28, GAP = 23;
const FT = C.plantFeet(C.lie({ kneeFlex: 90, headRest: 'floor' }).pose, 90), CT = FT.contacts;
const lie = clone(FT.pose), NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
for (const s of ['r', 'l']) lie.ch[`sc_${s}`] = { protract: 10, elevate: 4 };
const W0 = L.fk(lie, CT), up = V.norm(L.Q.rot(W0.spine_t6.q, [1, 0, 0]));
const shMid = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5);
const armed = B.wheelKey(lie, V.add(shMid, V.scale(up, +(process.env.REACH || 55))), [0, 0, 1], up, null, { gap: GAP, flex: 8 });
const ARMS = {}; for (const j of ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) ARMS[j] = clone(armed.ch[j]);
function curl(k) {
  const p = C.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  C.neck(p, k.neck == null ? NECK0 : k.neck);
  Object.assign(p.ch, clone(ARMS));
  return p;
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null }, { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 22 }, { name: 'top', l5: 2, t12: 20, t6: 16, neck: 28 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 28 }, { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 20 }, { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 10 },
];
const poses = {}; for (const k of KEYS) poses[k.name] = curl(k);
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.1, pose: 'peel' }, { t: 1.8, pose: 'top' }, { t: 2.3, pose: 'topHold' }, { t: 3.3, pose: 'down' }, { t: 3.9, pose: 'touch' }, { t: 4.4, pose: 'lie' }, { t: 5.0, pose: 'lie' }];
const ex = C.buildModule(meta, poses, keyframes, CT);
ex.props = ex.props.concat([{ id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }]);
const rep = C.scan(ex, { trunk: (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]), upper: (W) => C.upperFromFloor(W), lowBack: (W) => C.minOf(W, ['abdomen', 'pelvis', 'buttock_r']), feet: (W) => C.minOf(W, ['foot_r', 'foot_l']) });
const tl = L.R.buildTimeline(ex);
let clr = { d: 1e9 }; for (let t = 0; t <= tl.duration; t += 0.05) { const c = B.wheelClear(L.R.evalPose(L.rig, tl.pose(t), CT), LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what }; }
const Wl = L.fk(poses.lie, CT), Wt = L.fk(poses.top, CT), kin = ex.exercise.kinematics, d = (v) => `≈${Math.round(v)}°`;
kin[0].setup = d(C.upperFromFloor(Wl)); kin[0].peak = `${d(C.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`;
kin[1].setup = 'On the mat'; kin[1].peak = `Low back ${rep.lowBack[1]} cm off the mat at most`;
kin[2].setup = `Elbows ≈${Math.round(ARMS.elbow_r.flex)}°, dumbbell held by its ends over the chest`; kin[2].peak = 'Arms stay perpendicular to the trunk; the dumbbell rises with the chest';
kin[3].setup = `Hip ${d(lie.ch.hip_r.flex)}, knee ${d(C.kneeOf(Wl, 'r'))}, feet flat`; kin[3].peak = 'Unchanged';
kin[4].setup = 'Rest 0.8 s'; kin[4].peak = '1.0 s up, 0.5 s squeeze, 1.6 s down, 1.1 s rest';
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(rep.trunk[1] - 3), max: Math.ceil(rep.trunk[1] + 3) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} armErr ${JSON.stringify(armed.__err)}\n  ${JSON.stringify(rep)} clr ${JSON.stringify(clr)}`);
C.guard(ID, rep, [clr.d < -0.3 && 'dumbbell clearance']);
