// Dumbbell Sit-up to Press:
// supine, knees bent about 90 degrees, feet flat (planted contacts), a dumbbell at each shoulder (palms in, elbows by
// the ribs). Curl up into a full sit-up with the dumbbells staying at the shoulders, press both overhead from the seated
// top, lower them to the shoulders, then roll back down low back first. Trunk and planted-feet machinery from
// author-arms-overhead-full-sit-up.js (core-a / b4-core2); the rack is a fixed arm pose relative to the thorax and the
// press keys come from b4-shoulders2.js pressKeys (via a short rack-to-press transition). Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');

const BB = require('./families/b8-22');
const F3 = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const ID = 'dumbbell-sit-up-to-press';
const meta = require('./families/b8-22-meta').write(ID);
const RACK = { plane: 60, elev: 35, axial: -90, flex: 140, pron: 40, sc: { protract: 4, elevate: 2 } };
const PK = S2.pressKeys(F3.standing({ stance: 12, knee: 6 }).pose, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
// arms overhead: shoulder elevation `elev` relative to the thorax, slightly wider than the shoulders, elbows soft
function overhead(q, elev) { const p = clone(q); p.ch.shoulder_r = { plane: 95, elev, axial: 0 }; p.ch.elbow_r = { flex: 6 }; p.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; p.ch.sc_r = { protract: 0, elevate: 14 }; return CA.mirrorArm(p); }
const KNEE = 88;
const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const F = CA.plantFeet(lie0, KNEE);
const F2 = require('./families/b7-39');
const lie = F.pose, P0 = lie.root.rot.pitch, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const LEG = { hip: clone(lie.ch.hip_r), hipL: clone(lie.ch.hip_l) };
const trunkFromFloor = (W) => 90 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const sitBottom = (W) => Math.min(M.bottomOf(W, 'buttock_r'), M.bottomOf(W, 'buttock_l'), M.bottomOf(W, 'pelvis'));
const SIT0 = sitBottom(L.fk(lie));

// Pelvis pitch P (smaller = rolled toward the thighs). The legs stay world-fixed: hip flexion grows by the pitch change.
// `drop` lowers the pelvis (cm) so the buttocks stay pressed into the mat as the pelvis rolls onto the sit bones.
function setP(q, P, drop = 0) {
  q.root.rot.pitch = r1(P); q.root.pos[1] = r1(lie.root.pos[1] - drop);
  q.ch.hip_r = Object.assign(clone(LEG.hip), { flex: r1(LEG.hip.flex + (P0 - P)) });
  q.ch.hip_l = Object.assign(clone(LEG.hipL), { flex: r1(LEG.hipL.flex + (P0 - P)) });
  return q;
}
function trunk(k, guess) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  let P = P0;
  if (k.fromFloor != null) {
    // step down from the lying pitch to the first crossing (the measure folds back past vertical), then bisect
    let hi = P0 + 10, lo = hi;
    while (lo > 0 && trunkFromFloor(L.fk(setP(clone(p), lo))) <= k.fromFloor) { hi = lo; lo -= 2; }
    for (let i = 0; i < 60; i++) { P = (lo + hi) / 2; if (trunkFromFloor(L.fk(setP(clone(p), P))) > k.fromFloor) lo = P; else hi = P; }
  } else P = P0 + (k.pitch || 0);
  setP(p, P);
  // keep the buttocks at their lying depth (the pelvis rolls on them, so the joint drops a little as it tips forward)
  const W = L.fk(p, F.contacts), drop = Math.max(0, sitBottom(W) - SIT0);
  setP(p, P, drop);
  // re-fit the leg channels to the anchored feet (the pelvis moved a little)
  let q = p;
  for (const s of ['r', 'l']) q = CA.fitLeg(q, s, F.targets[s], F.contacts);
  q.ik = clone(lie.ik);
  return BB.armCh(q, RACK);
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, pitch: 0, floor: true },
  { name: 'lift', l5: 0, t12: 4, t6: 6, neck: 14, pitch: 0, elev: 150 },
  { name: 'curl', l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1, elev: 150 },
  { name: 'rise', l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40, elev: 158 },
  { name: 'top', l5: 24, t12: 12, t6: 8, neck: 12, fromFloor: 80, elev: 170 },
  { name: 'topHold', l5: 24.5, t12: 12.5, t6: 8, neck: 12, fromFloor: 81, elev: 171 },
  { name: 'lower', l5: 30, t12: 20, t6: 15, neck: 20, fromFloor: 45, elev: 162 },
  { name: 'lowBack', l5: 8, t12: 16, t6: 17, neck: 26, pitch: 0, elev: 155 },
  { name: 'touch', l5: 0, t12: 3, t6: 6, neck: 12, pitch: 0, elev: 165 },
];
const poses = {};
for (const k of KEYS) poses[k.name] = trunk(k);
// press at the top: rack -> press bottom (two blends of the channels), then the press keys, all on the seated top trunk
const rackCh = (p) => ({ plane: p.ch.shoulder_r.plane, elev: p.ch.shoulder_r.elev, axial: p.ch.shoulder_r.axial, flex: p.ch.elbow_r.flex, pron: p.ch.wrist_r.pron, wflex: p.ch.wrist_r.flex, sc: p.ch.sc_r });
const PB = rackCh(PK.poses.bottom);
poses.tr1 = BB.armCh(poses.topHold, BB.mixArm(RACK, PB, 0.4)); poses.tr2 = BB.armCh(poses.topHold, BB.mixArm(RACK, PB, 0.8));
for (const k of ['bottom', 'p25', 'p50', 'p75', 'top']) poses[`pr_${k}`] = BB.withArms(poses.topHold, PK.poses[k]);
poses.pr_hold = clone(poses.pr_top); poses.pr_hold.ch.elbow_r.flex = poses.pr_hold.ch.elbow_l.flex = r1(poses.pr_top.ch.elbow_r.flex + 2);
const keyframes = F2.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'lift', 'curl', 'rise'], ['press', 'pr_top', 'tr1', 'tr2', 'pr_bottom', 'pr_p25', 'pr_p50', 'pr_p75'], ['top', 'pr_hold'],
  ['lower', 'topHold', 'pr_p75', 'pr_p50', 'pr_p25', 'pr_bottom', 'tr2', 'tr1'], ['down', 'touch', 'lower', 'lowBack'], ['rest', 'lie']]);
const ex = CA.buildModule(meta, poses, keyframes, F.contacts);
ex.props = clone(F3.DUMBBELLS);
let dbc = { d: 1e9 }, dbLow = 1e9;
{ const R2 = L.R, tl = R2.buildTimeline(ex); for (let i = 0; i <= 300; i++) { const t = (i / 300) * ex.timeline.duration, W = R2.evalPose(L.rig, tl.pose(t), F.contacts);
  const c = F3.dbClearance(W); if (c.d < dbc.d) dbc = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) };
  dbLow = Math.min(dbLow, require('./families/dumbbell').dumbbellMinY(W, 'r'), require('./families/dumbbell').dumbbellMinY(W, 'l')); } }
const pk = F2.hipMeasure(ex, 5, 4);
const rep = CA.scan(ex, { trunk: (W) => trunkFromFloor(W), hip: (W, p) => p.ch.hip_r.flex, arms: (W) => CA.minOf(W, ['hand_r', 'forearm_r', 'upperarm_r', 'hand_l', 'forearm_l']) });
const Wl = L.fk(lie, F.contacts), Wt = L.fk(poses.topHold, F.contacts), set = F2.setKin(ex), d = F2.deg;
const armLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
set('Trunk', 'Lying (shoulder blades on the mat)', `${d(trunkFromFloor(Wt))} from the floor`);
set('Hip flexion', d(lie.ch.hip_r.flex), `${d(pk)} (pelvis rolled toward the thighs)`);
set('Shoulder elevation', 'Dumbbells at the shoulders, elbows by the ribs', `≈${Math.round(S2.humElev(L.fk(poses.pr_top, F.contacts)))}° pressed from the seated top`);
set('Tempo', 'Rest 0.7 s', '1.4 s up, 1.2 s press, 0.3 s lockout, 1.2 s lower, 2.0 s down, 0.6 s rest');
F2.finish(meta.exercise.name, ex, rep, [(rep.trunk[1] < 72 || rep.trunk[1] > 88) && `peak trunk ${rep.trunk[1]}`, rep.arms[0] < -0.4 && 'arms through the mat', dbLow < 0 && `dumbbell through the mat ${dbLow}`, dbc.d < -0.5 && `dumbbell through the body ${JSON.stringify(dbc)}`]);
console.log(`  db low ${r1(dbLow)} clear ${JSON.stringify(dbc)}`);
for (const k of KEYS) { const p = poses[k.name], W = L.fk(p, F.contacts); console.log(`  ${k.name.padEnd(8)} trunk=${trunkFromFloor(W).toFixed(1)} hip=${p.ch.hip_r.flex} min=${L.shapeMinY(W).id} arms=${CA.minOf(W, ['hand_r', 'forearm_r']).toFixed(1)}`); }
