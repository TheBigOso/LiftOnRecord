// Bicycle Crunch Floor Touch.
// Supine, fingertips behind the head, elbows wide, head and shoulder blades curled off the
// mat. Pedal: the right elbow turns toward the left knee as the right leg straightens and lowers until the heel lightly
// touches the floor, then switch; two full alternations per loop; pelvis still. Body, legs and hand cradle from
// author-air-bike.js (core-b); the straight leg's hip flexion is solved so the heel just touches the mat.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const C = require('./families/core-b');
const CA = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/bicycle-crunch-floor-touch.json');


/* ---------------- Lying base (knees bent), flat low back ---------------- */
const lie = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
const P = lie.root.rot.pitch;
const ARM0 = { shoulder: { plane: -5, elev: 126, axial: -125 }, elbow: { flex: 136 }, wrist: { pron: 35, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };

// Leg channels: hip flexion, knee flexion, ankle.
const leg = (p, s, hip, knee, abd = 0, dorsi = -15) => { p.ch[`hip_${s}`] = { flex: hip, abd, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi }; };
const SPLIT = { spine_l5: 0.08, spine_t12: 0.46, spine_t6: 0.46 };
// k: curl adds (l5, t12, t6), rot (deg, + turns right shoulder... negative = trunk turns to the left), neck flex, legs {r:[hip,knee], l:[hip,knee]}
function pose(k, refArm) {
  const p = clone(lie);
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: r1(k.rot * SPLIT[j]), latFlex: r1((k.lat || 0) * (j === 'spine_l5' ? 0 : 0.5)), flex: r1(Math.min(rig.byId[j].limits.flex[1] - 1, lie.ch[j].flex + k.curl[j])) };
  C.neck(p, k.neck, k.rot * 0.25);
  leg(p, 'r', ...k.legs.r); leg(p, 'l', ...k.legs.l);
  let q = C.cradle(p, { side: 'r', guess: refArm.r, ref: refArm.r, elbowOut: k.elbowOut ?? 18, elbowAnt: k.elbowAnt ?? -3 });
  q = C.cradle(q, { side: 'l', guess: refArm.l, ref: refArm.l, elbowOut: 18 });
  delete q.__cost;
  return q;
}
// Seed the arm branch from the symmetric set position (best of several guesses), as the sit-up does.
const CURL = { spine_l5: 2, spine_t12: 13, spine_t6: 18 };
const SET = { curl: CURL, rot: 0, neck: 30, legs: { r: [88, 95], l: [88, 95] } };
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = clone(ARM0); g.shoulder.axial = axial; g.wrist.pron = pron;
  const p = clone(lie);
  for (const j in CURL) p.ch[j].flex = r1(lie.ch[j].flex + CURL[j]);
  C.neck(p, 30);
  const q = C.cradle(p, { guess: g, elbowOut: 18 });
  if (!best || q.__cost < best.__cost) best = q;
}
const REF = { r: C.armOf(best, 'r'), l: C.armOf(best, 'l') };
// Peak A: right elbow to left knee. Trunk turns left (negative rot), the right shoulder curls higher.
// straight-leg hip flexion that puts the heel 0.3 cm above the mat (set pose, other channels as A)
const heelHip = (() => { let lo = -10, hi = 40; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = clone(lie); leg(p, 'r', m, 5, 0, -20); if (CA.minOf(L.fk(p), ['foot_r', 'calf_r', 'shank_r']) < 0.3) lo = m; else hi = m; } return r1(hi); })();
const A = { curl: { spine_l5: 8, spine_t12: 21, spine_t6: 20 }, rot: -38, lat: -4, neck: 32, elbowAnt: 3, elbowOut: 15, legs: { l: [116, 116, -3], r: [heelHip, 5, 0, -20] } };
const Ah = Object.assign({}, A, { rot: -40, curl: { spine_l5: 9, spine_t12: 22, spine_t6: 21 }, legs: { l: [119, 118, -4], r: [heelHip, 5, 0, -20] } });
// passing: the straight leg on its way up/down (heel off the floor), knees cross over the hips
const MID = { curl: { spine_l5: 4, spine_t12: 15, spine_t6: 19 }, rot: 0, neck: 30, legs: { r: [70, 70], l: [70, 70] } };
const poses = { set: pose(SET, REF), A: pose(A, REF), Ahold: pose(Ah, REF), mid: pose(MID, REF) };
poses.B = C.mirror(poses.A); poses.Bhold = C.mirror(poses.Ahold);
const keyframes = F.byPhases(meta, 'set', [['set', 'set'], ['twistA', 'A', 'mid'], ['holdA', 'Ahold'], ['twistB', 'B', 'mid'], ['holdB', 'Bhold'], ['twistA2', 'A', 'mid'], ['holdA2', 'Ahold'], ['twistB2', 'B', 'mid'], ['holdB2', 'Bhold'], ['reset', 'set']]);
const ex = C.moduleOf(meta, poses, keyframes, []);
F.hipMeasure(ex, 3, 3);
const rep = C.scan(ex, { still: ['pelvis'] });
const Ws = L.fk(poses.set), Wa = L.fk(poses.Ahold), ah = poses.Ahold.ch, rotSum = ah.spine_l5.rot + ah.spine_t12.rot + ah.spine_t6.rot;
const elbowKnee = V.len(V.sub(Wa.elbow_r.p, Wa.knee_l.p)), heel = CA.minOf(Wa, ['foot_r', 'calf_r', 'shank_r']);
const set = F.setKin(ex), d = F.deg;
set('Trunk rotation', 'Square to the ceiling, shoulder blades up', `${d(-rotSum)} toward the bent knee, elbow ${Math.round(elbowKnee)} cm from the opposite knee`);
set('Bent leg', `Hip ${d(poses.set.ch.hip_r.flex)}, knee ${d(C.kneeOf(Ws, 'r'))}`, `Hip ${d(ah.hip_l.flex)}, knee ${d(C.kneeOf(Wa, 'l'))}`);
set('Straight leg', '–', `Hip ${d(ah.hip_r.flex)}, heel ${r1(heel)} cm above the mat (light touch)`);
set('Tempo', 'Set 0.6 s', 'About 1.25 s per twist with a short touch, 4 twists per loop');
const fl = CA.scan(ex, { heelR: (W) => CA.minOf(W, ['foot_r', 'calf_r', 'shank_r']) });
F.finish('Bicycle Crunch Floor Touch', ex, fl, [rep.limits && rep.limits.length && 'limits', rep.still > 0.05 && 'pelvis moves']);
console.log('  core-b scan', JSON.stringify(rep), 'heelHip', heelHip);
