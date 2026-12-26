// Crunch with Leg Lift.
// Unilateral (authored right; the player mirrors): supine on a mat, left knee bent about 90 degrees with the foot flat
// (planted), right leg straight on the mat, fingertips behind the head with the elbows wide. Curl the head, shoulders and
// shoulder blades off the mat while the straight right leg lifts to about 45 degrees; squeeze, then lower both together,
// shoulder blades first and the heel back to the mat. The pelvis stays down.
const L = require('./lib');
const { r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const B = require('./families/b7-36');
const meta = require('./meta/crunch-with-leg-lift.json');

const lie0 = M.lie({ kneeFlex: 90, headRest: 'hands' });
const F = CA.plantFeet(lie0, 90);
// right leg straight on the mat (released: never planted)
let lie = CA.setLeg(F.pose, 'r', { heel: 0.3, knee: 2, dorsi: -22, abd: -2 });
lie.ik = clone(lie.ik); lie.ik.leg_r.weight = 0;
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
function key(k, guess) {
  let p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  if (k.leg) p = CA.setLeg(p, 'r', { deg: k.leg, knee: 3, dorsi: -18, abd: -2 });
  const out = CB.cradle(p, { floor: k.floor ? 0.2 : 1.0, elbowAnt: -3, elbowOut: 20, guess, ref: k.floor ? guess : null });
  delete out.__cost; return out;
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, floor: true, leg: 0 },
  { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 24, leg: 16 },
  { name: 'top', l5: 2, t12: 20, t6: 16, neck: 30, leg: 44 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 30, leg: 46 },
  { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 22, leg: 12 },
  { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 12, floor: true, leg: 2 },
];
let seed = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };
  const p = CB.cradle(CA.spine(clone(lie), lie, { l5: 2, t12: 20, t6: 16 }), { floor: 1.0, guess: g }); if (!seed || p.__cost < seed.__cost) seed = p;
}
const ARM0 = CB.armOf(seed, 'r');
const poses = {}; let prev = ARM0;
for (const k of KEYS) { const p = k.leg ? key(k, k.floor ? ARM0 : prev) : Object.assign(key(k, ARM0)); prev = CB.armOf(p, 'r'); poses[k.name] = p; }
poses.lie.ch.hip_r = clone(lie.ch.hip_r);
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'peel' }, { t: 1.8, pose: 'top' }, { t: 2.3, pose: 'topHold' }, { t: 3.3, pose: 'down' }, { t: 3.9, pose: 'touch' }, { t: 4.4, pose: 'lie' }, { t: 5.0, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, F.contacts);
const legPk = CA.legFromFloor(L.fk(poses.topHold, F.contacts), 'r');
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(poses.topHold.ch.hip_r.flex - 4), max: Math.ceil(poses.topHold.ch.hip_r.flex + 4) };
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), leg: (W) => CA.legFromFloor(W, 'r') });
const Wl = L.fk(lie, F.contacts), Wt = L.fk(poses.topHold, F.contacts), pk = poses.topHold;
B.kinRow(ex, 'Upper trunk', B.d(CA.upperFromFloor(Wl)), `${B.d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
B.kinRow(ex, 'Lumbar flexion', B.d(lie.ch.spine_l5.flex) + ' (slight lordosis)', `${B.d(pk.ch.spine_l5.flex)} (low back stays on the mat)`);
B.kinRow(ex, 'Thoracic flexion', B.d(lie.ch.spine_t12.flex + lie.ch.spine_t6.flex) + ' (resting curve)', B.d(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex));
B.kinRow(ex, 'Hip and knee', `Left knee ${B.d(CA.kneeOf(Wl, 'l'))}, foot flat; right leg straight on the mat`, `Right leg ${B.d(legPk)} from the floor (hip ${B.d(pk.ch.hip_r.flex)}), knee straight; left leg unchanged`);
B.kinRow(ex, 'Neck', 'Head cradled in the hands', 'Neck flexes with the trunk; hands only support the head');
B.kinRow(ex, 'Tempo', 'Rest 0.8 s', '1.0 s up, 0.5 s squeeze, 1.6 s down, 1.1 s rest');
console.log(`Crunch with leg lift: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
M.guard('crunch-with-leg-lift', ex, rep, [rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts', (legPk < 35 || legPk > 55) && `leg lift ${legPk.toFixed(1)} outside 35-55`]);
