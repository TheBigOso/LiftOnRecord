// Dumbbell Crunch Hold with Legs Off: supine on a mat with the legs
// off the floor in a tabletop (hips and knees about 90 degrees, shins level), one dumbbell held by its ends in both hands
// with straight arms over the chest (b7-14 wheelKey, palms on the plates). Curl the head, shoulders and shoulder blades off
// the mat, reaching the dumbbell toward the ceiling, hold the crunch for 3 s, then lower with control; the legs stay up.
// Crunch keys and lying base from author-medicine-ball-crunch.js (core-a); the arms are locked to the thorax (same arm
// channels at every key). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-crunch-hold-with-legs-off.json');
const ID = meta.exercise.id;

const LEN = 28, GAP = 23;
const lie0 = C.lie({ kneeFlex: 90, headRest: 'floor' }).pose;
const lie = clone(lie0), NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
for (const s of ['r', 'l']) { lie.ch[`hip_${s}`] = { flex: +(process.env.HIP || 88), abd: 2, rot: 0 }; lie.ch[`knee_${s}`] = { flex: 90 }; lie.ch[`ankle_${s}`] = { dorsi: -10 }; lie.ch[`sc_${s}`] = { protract: 10, elevate: 4 }; }
const W0 = L.fk(lie), up = V.norm(L.Q.rot(W0.spine_t6.q, [1, 0, 0]));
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
  { name: 'holdA', l5: 2.5, t12: 21, t6: 16.5, neck: 28 }, { name: 'holdB', l5: 2.2, t12: 20.5, t6: 16.2, neck: 28 }, { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 20 },
];
const poses = {}; for (const k of KEYS) poses[k.name] = curl(k);
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'lie' }, { t: T.setup.end, pose: 'lie' }, { t: T.up.start + 0.3, pose: 'peel' }, { t: T.up.end, pose: 'top' }, { t: T.hold.start + 1.0, pose: 'holdA' }, { t: T.hold.start + 2.0, pose: 'holdB' }, { t: T.hold.end, pose: 'top' },
  { t: T.down.start + 0.9, pose: 'down' }, { t: T.down.end, pose: 'lie' }, { t: meta.timeline.duration, pose: 'lie' }].map((k) => ({ t: +k.t.toFixed(3), pose: k.pose }));
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = ex.props.concat([{ id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }]);
const rep = C.scan(ex, { trunk: (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]), upper: (W) => C.upperFromFloor(W), lowBack: (W) => C.minOf(W, ['abdomen', 'pelvis', 'buttock_r']), feet: (W) => C.minOf(W, ['foot_r', 'foot_l']) });
const tl = L.R.buildTimeline(ex);
let clr = { d: 1e9 }; for (let t = 0; t <= tl.duration; t += 0.05) { const c = B.wheelClear(L.R.evalPose(L.rig, tl.pose(t), []), LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what }; }
const Wl = L.fk(poses.lie), Wt = L.fk(poses.top), kin = ex.exercise.kinematics, d = (v) => `≈${Math.round(v)}°`;
kin[0].setup = d(C.upperFromFloor(Wl)); kin[0].peak = `${d(C.upperFromFloor(Wt))}, held 3 s (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`;
kin[1].setup = 'On the mat'; kin[1].peak = `Low back ${rep.lowBack[1]} cm off the mat at most`;
kin[2].setup = `Elbows ≈${Math.round(ARMS.elbow_r.flex)}°, dumbbell held by its ends over the chest`; kin[2].peak = 'Arms stay perpendicular to the trunk';
kin[3].setup = `Hips ${d(lie.ch.hip_r.flex)}, knees ${d(C.kneeOf(Wl, 'r'))}, feet ${r1(rep.feet[0])} cm off the mat at the lowest`; kin[3].peak = 'Unchanged';
kin[4].setup = 'Rest 0.8 s'; kin[4].peak = '1.0 s up, 3.0 s hold, 1.4 s down, 0.8 s rest';
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(rep.trunk[1] - 3), max: Math.ceil(rep.trunk[1] + 3) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} armErr ${JSON.stringify(armed.__err)}\n  ${JSON.stringify(rep)} clr ${JSON.stringify(clr)}`);
C.guard(ID, rep, [clr.d < -0.3 && 'dumbbell clearance', rep.feet[0] < 2 && 'feet touch the mat']);
