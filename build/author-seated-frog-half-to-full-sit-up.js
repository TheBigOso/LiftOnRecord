// Seated Frog Half to Full Sit-up:
// supine on the mat with frog legs (soles of the feet together close to the body, knees dropped open, feet on their outer
// edges, as author-frog-crunch.js) and the fingertips lightly behind the head, elbows wide. Curl up and sit halfway (trunk
// about 45 degrees from the floor), pause, keep curling all the way up until the trunk is near vertical, then roll back down
// (low back, shoulder blades, head last). Trunk keys as author-sit-up.js (spine curl, then the pelvis rolls toward the
// thighs on the buttocks); the frog legs are FK, refitted each key so the knees, ankles and feet stay where they lie.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const F = require('./families/b7-38');
const meta = require('./meta/seated-frog-half-to-full-sit-up.json');

/* ---------------- Frog legs (author-frog-crunch.js) ---------------- */
let base = M.lie({ kneeFlex: 90, headRest: 'hands' });
const foot = (W, s) => { const a = W[`ankle_${s}`], sg = s === 'r' ? 1 : -1; return { sole: V.add(a.p, Q.rot(a.q, [5.8, -6.6, 0])), n: Q.rot(a.q, [0, -1, 0]), lat: Q.rot(a.q, [0, 0, sg]) }; };
const LEGP = (s) => [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`];
base.ch.hip_r = { flex: 50, abd: 35, rot: -30 }; base.ch.knee_r = { flex: 100 }; base.ch.ankle_r = { dorsi: -20 };
const HEEL_D = 42;
base = L.solvePose(base, LEGP('r'), [
  (W) => { const f = foot(W, 'r'); return [f.sole[2] * 3, (f.n[2] + 0.85) * 10, (CA.bottomOf(W, 'foot_r') - 0.2) * 3, (f.lat[1] + 0.6) * 3]; },
  (W) => [(V.len(V.sub(W.ankle_r.p, W.hip_r.p)) - HEEL_D) * 0.5],
  CA.limitPen(LEGP('r'), 3), L.obj.reg('ch.knee_r.flex', 100, 0.02)], { iters: 600 }).pose;
CA.mirrorLeg(base);
const lie = base, P0 = lie.root.rot.pitch, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const WL = L.fk(lie), LEGW = {}; for (const s of ['r', 'l']) LEGW[s] = { knee: WL[`knee_${s}`].p, ankle: WL[`ankle_${s}`].p, toe: WL[`toe_${s}`].p };
function fitLegs(p) {
  let q = p;
  for (const s of ['r', 'l']) q = L.solvePose(q, LEGP(s), [L.obj.at(`knee_${s}`, LEGW[s].knee, 2), L.obj.at(`ankle_${s}`, LEGW[s].ankle, 3), L.obj.at(`toe_${s}`, LEGW[s].toe, 2), CA.limitPen(LEGP(s), 3)], { iters: 300 }).pose;
  return q;
}
const trunkFromFloor = (W) => 90 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const sitBottom = (W) => Math.min(M.bottomOf(W, 'buttock_r'), M.bottomOf(W, 'buttock_l'), M.bottomOf(W, 'pelvis'));
const SIT0 = sitBottom(WL);
const setP = (q, P, drop = 0) => { q.root.rot.pitch = r1(P); q.root.pos[1] = r1(lie.root.pos[1] - drop); return q; };
function trunk(k, guess) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  let P = P0;
  if (k.fromFloor != null) {
    let hi = P0 + 10, lo = hi;
    while (lo > 0 && trunkFromFloor(L.fk(setP(clone(p), lo))) <= k.fromFloor) { hi = lo; lo -= 2; }
    for (let i = 0; i < 60; i++) { P = (lo + hi) / 2; if (trunkFromFloor(L.fk(setP(clone(p), P))) > k.fromFloor) lo = P; else hi = P; }
  } else P = P0 + (k.pitch || 0);
  setP(p, P);
  const drop = Math.max(0, sitBottom(L.fk(p)) - SIT0);
  setP(p, P, drop);
  const q = fitLegs(p);
  return CB.cradle(q, { floor: k.floor ? 0.2 : 1.0, elbowAnt: -3, elbowOut: 20, guess, ref: k.floor ? guess : null });
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, pitch: 0, floor: true },
  { name: 'curl', l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 },
  { name: 'half', l5: 18, t12: 20, t6: 17, neck: 26, fromFloor: 44 },
  { name: 'halfHold', l5: 18.5, t12: 20.5, t6: 17, neck: 26, fromFloor: 45 },
  { name: 'rise', l5: 26, t12: 19, t6: 14, neck: 22, fromFloor: 65 },
  { name: 'top', l5: 30, t12: 17, t6: 12, neck: 18, fromFloor: 80 },
  { name: 'lower', l5: 32, t12: 22, t6: 16, neck: 22, fromFloor: 45 },
  { name: 'lowBack', l5: 8, t12: 16, t6: 17, neck: 28, pitch: 0 },
  { name: 'touch', l5: 0, t12: 3, t6: 6, neck: 16, pitch: 0, floor: true },
];
let seed = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };
  const p = trunk(KEYS[1], g); if (!seed || p.__cost < seed.__cost) seed = p;
}
const ARM0 = CB.armOf(seed, 'r');
const poses = {}; let prev = ARM0;
for (const k of KEYS) { const p = trunk(k, k.floor ? ARM0 : prev); prev = CB.armOf(p, 'r'); delete p.__cost; poses[k.name] = p; }
const ph = F.phaseEnds(meta);
const keyframes = [{ t: 0, pose: 'lie' }, { t: ph.setup, pose: 'lie' }, { t: ph.setup + 0.45, pose: 'curl' }, { t: ph.half, pose: 'half' }, { t: ph.pause, pose: 'halfHold' },
  { t: ph.pause + 0.5, pose: 'rise' }, { t: ph.full, pose: 'top' }, { t: ph.full + 0.8, pose: 'lower' }, { t: ph.full + 1.4, pose: 'lowBack' }, { t: ph.lower - 0.25, pose: 'touch' }, { t: ph.lower, pose: 'lie' }, { t: ph.rest, pose: 'lie' }].map((k) => ({ t: +k.t.toFixed(3), pose: k.pose }));
const ex = CA.buildModule(meta, poses, keyframes, []);
const legDrift = (() => { let m = 0; for (const n of Object.keys(poses)) { const W = L.fk(poses[n]); for (const s of ['r', 'l']) m = Math.max(m, V.len(V.sub(W[`ankle_${s}`].p, LEGW[s].ankle)), V.len(V.sub(W[`knee_${s}`].p, LEGW[s].knee))); } return m; })();
const Wl = L.fk(lie), Wh = L.fk(poses.halfHold), Wt = L.fk(poses.top), pk = poses.top;
const set = F.H.setKin(ex);
set('Trunk angle', 'setup', 'Lying (shoulder blades on the mat)'); set('Trunk angle', 'peak', `Half: ${F.deg(trunkFromFloor(Wh))} from the floor; full: ${F.deg(trunkFromFloor(Wt))}`);
set('Lumbar flexion', 'setup', `${F.deg(lie.ch.spine_l5.flex)} (slight lordosis)`); set('Lumbar flexion', 'peak', `${F.deg(pk.ch.spine_l5.flex)} at the top; thoracic ${F.deg(pk.ch.spine_t12.flex + pk.ch.spine_t6.flex)}`);
set('Hip flexion', 'setup', F.deg(lie.ch.hip_r.flex)); set('Hip flexion', 'peak', `${F.deg(pk.ch.hip_r.flex)} at the top (pelvis rolled toward the thighs)`);
set('Frog legs', 'setup', `Hip abduction ${F.deg(lie.ch.hip_r.abd)}, external rotation ${F.deg(-lie.ch.hip_r.rot)}, knees ${F.deg(CA.kneeOf(Wl, 'r'))}, soles together`); set('Frog legs', 'peak', `Unchanged (knees and feet move ${r1(legDrift)} cm)`);
set('Tempo', 'setup', `${ph.setup} s lying`); set('Tempo', 'peak', '1 s to half, 0.5 s pause, 1 s to full, 2 s roll down');
F.finish(ex, 'seated-frog-half-to-full-sit-up', { measure: 'trunkFlexion', bad: [legDrift > 1.5 && `frog legs move ${legDrift.toFixed(1)} cm`].filter(Boolean) });
for (const k of KEYS) { const W = L.fk(poses[k.name]); console.log(`  ${k.name.padEnd(8)} trunk=${trunkFromFloor(W).toFixed(1)} hip=${JSON.stringify(poses[k.name].ch.hip_r)} min=${JSON.stringify(L.shapeMinY(W))}`); }
console.log('  legDrift', legDrift.toFixed(2));
