// Alternate Frog Crunch.
// Supine, legs long with the heels hovering just above the mat, fingertips behind the head, elbows wide; curl
// the head and shoulder blades up. The right knee bends out to the side into a frog leg (hip flexed, abducted and turned
// out, sole toward the other leg) and comes up toward the right elbow as the trunk side-bends a little toward it; push the
// leg back out long, then the left side. Pelvis still. Lying base, leg setter and per-side hand cradle from
// author-air-bike.js (core-b); the frog leg from b6-19 frogLeg.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const C = require('./families/core-b');
const CA = require('./families/core-a');
const FG = require('./families/b6-19');
const F = require('./families/b7-39');
const meta = require('./meta/alternate-frog-crunch.json');


/* ---------------- Lying base (knees bent), flat low back ---------------- */
const lie = C.lie({ kneeFlex: 0, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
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
// long-leg hip flexion with the heels hovering `h` cm above the mat
function hoverHip(h) { let lo = -10, hi = 40; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, p = clone(lie); leg(p, 'r', m, 3, 0, -20); if (CA.minOf(L.fk(p), ['foot_r', 'calf_r', 'shank_r']) < h) lo = m; else hi = m; } return r1(hi); }
const HOV = hoverHip(5), REST = hoverHip(0.3);
// frog leg channels (right side) from b6-19
function frog(f) { const p = FG.frogLeg(clone(lie), 'r', { F: r1(HOV + (95 - HOV) * f), K: r1(3 + 112 * f), A: r1(4 + 38 * f), heelZ: 9, dorsi: -20 }); return [p.ch.hip_r.flex, p.ch.knee_r.flex, p.ch.hip_r.abd, -20, p.ch.hip_r.rot]; }
const legX = (p, s, a) => { leg(p, s, a[0], a[1], a[2] || 0, a[3] ?? -20); if (a[4] != null) p.ch[`hip_${s}`].rot = r1(a[4]); };
function pose2(k, refArm) { const q = pose(Object.assign({}, k, { legs: { r: [0, 0], l: [0, 0] } }), refArm); legX(q, 'r', k.legs.r); legX(q, 'l', k.legs.l); return q; }
const LONG = [HOV, 3, 0, -20], LIE = [REST, 3, 0, -20];
const K = {
  lie: { curl: { spine_l5: 0, spine_t12: 0, spine_t6: 0 }, rot: 0, neck: 8, legs: { r: LIE, l: LIE } },
  set: { curl: CURL, rot: 0, neck: 30, legs: { r: LONG, l: LONG } },
  mid: { curl: { spine_l5: 3, spine_t12: 15, spine_t6: 19 }, rot: 4, lat: 6, neck: 30, legs: { r: frog(0.5), l: LONG } },
  A: { curl: { spine_l5: 5, spine_t12: 18, spine_t6: 20 }, rot: 8, lat: 14, neck: 32, elbowOut: 15, legs: { r: frog(1), l: LONG } },
  Ahold: { curl: { spine_l5: 5.5, spine_t12: 18.5, spine_t6: 20.5 }, rot: 9, lat: 15, neck: 32, elbowOut: 15, legs: { r: frog(1.03), l: LONG } },
};
const poses = {};
for (const [n, k] of Object.entries(K)) poses[n] = pose2(k, REF);
poses.lie = (() => { const p = clone(lie); p.ch.neck_c7 = clone(lie.ch.neck_c7); legX(p, 'r', LIE); legX(p, 'l', LIE); return C.cradle(C.cradle(p, { side: 'r', guess: REF.r, ref: REF.r, elbowOut: 18, floor: true }), { side: 'l', guess: REF.l, ref: REF.l, elbowOut: 18, floor: true }); })();
delete poses.lie.__cost;
for (const n of ['mid', 'A', 'Ahold']) poses[n + 'B'] = C.mirror(poses[n]);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['curl', 'set'], ['frogR', 'A', 'mid'], ['holdR', 'Ahold'], ['extR', 'set', 'mid'], ['frogL', 'AB', 'midB'], ['holdL', 'AholdB'], ['extL', 'set', 'midB'], ['lower', 'lie']]);
const ex = C.moduleOf(meta, poses, keyframes, []);
F.hipMeasure(ex, 4, 4);
const rep = CA.scan(ex, { heel: (W) => CA.minOf(W, ['foot_r', 'calf_r', 'shank_r', 'foot_l', 'calf_l']), chest: (W) => CA.bottomOf(W, 'chest') });
const Ws = L.fk(poses.set), Wa = L.fk(poses.Ahold), ah = poses.Ahold.ch, set = F.setKin(ex), d = F.deg;
set('Trunk lift', 'Head on the mat', `Shoulder blades ${Math.round(CA.bottomOf(Ws, 'chest'))} cm off the mat, side bend ${d(ah.spine_l5.latFlex + ah.spine_t12.latFlex + ah.spine_t6.latFlex)} toward the frog knee`);
set('Frog leg', 'Long', `Hip flexion ${d(ah.hip_r.flex)}, abduction ${d(ah.hip_r.abd)}, rotation ${d(ah.hip_r.rot)}, knee ${d(CA.kneeOf(Wa, 'r'))}; knee ${Math.round(V.len(V.sub(Wa.knee_r.p, Wa.elbow_r.p)))} cm from the elbow`);
set('Long leg', 'On the mat', `Heel hovering ${r1(CA.minOf(Wa, ['foot_l', 'calf_l', 'shank_l']))} cm above the mat`);
set('Tempo', 'Rest 0.5 s, curl 0.5 s', 'About 1.5 s per side');
F.finish('Alternate Frog Crunch', ex, rep, []);
