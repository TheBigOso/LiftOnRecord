// Dumbbell Overhead Sit-up:
// supine, knees bent about 90 degrees, feet flat (planted contacts); one dumbbell held across both hands by the handle,
// arms straight overhead in line with the trunk and hovering off the mat. Curl up into a full sit-up with the arms staying
// overhead (dumbbell over the head at the top), then roll back down low back first. Trunk and planted-feet machinery from
// author-arms-overhead-full-sit-up.js (core-a / b4-core2); the arms are set at a fixed elevation relative to the thorax
// with the plane chosen so the two handle grips sit 10 cm apart (two-hand dumbbell centred between the grips). Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');

const DB = require('./families/dumbbell');
const BB = require('./families/b8-22');
const ID = 'dumbbell-overhead-sit-up';
const meta = require('./families/b8-22-meta').write(ID);
// arms overhead: shoulder elevation `elev` relative to the thorax, slightly wider than the shoulders, elbows soft
// two-hand dumbbell grip overhead: bisect the plane of elevation so the two handle grips sit GW cm apart
const GW = 10;
function overhead(q, elev) {
  const mk = (pl) => { const p = clone(q); p.ch.shoulder_r = { plane: r1(pl), elev, axial: 30 }; p.ch.elbow_r = { flex: 6 }; p.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; p.ch.sc_r = { protract: 4, elevate: 14 }; return CA.mirrorArm(p); };
  let a = 30, b = 140;
  const EQ = require('./families/equip');
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2, W = L.fk(mk(m)); if (DB.dumbbellAt(W, 'r').c[2] - W.pelvis.p[2] > GW / 2) a = m; else b = m; }
  return mk((a + b) / 2);
}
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
  return overhead(q, k.elev);
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, pitch: 0, elev: +(process.env.LE ?? 180) },
  { name: 'lift', l5: 0, t12: 4, t6: 6, neck: 14, pitch: 0, elev: 158 },
  { name: 'curl', l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1, elev: 158 },
  { name: 'rise', l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40, elev: 158 },
  { name: 'top', l5: 24, t12: 12, t6: 8, neck: 12, fromFloor: 80, elev: 158 },
  { name: 'topHold', l5: 24.5, t12: 12.5, t6: 8, neck: 12, fromFloor: 81, elev: 158 },
  { name: 'lower', l5: 30, t12: 20, t6: 15, neck: 20, fromFloor: 45, elev: 158 },
  { name: 'lowBack', l5: 8, t12: 16, t6: 17, neck: 26, pitch: 0, elev: 158 },
  { name: 'touch', l5: 0, t12: 3, t6: 6, neck: 12, pitch: 0, elev: 158 },
];
const poses = {};
for (const k of KEYS) poses[k.name] = trunk(k);
const keyframes = F2.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'lift', 'curl', 'rise'], ['top', 'topHold'], ['down', 'touch', 'lower', 'lowBack'], ['rest', 'lie']]);
const ex = CA.buildModule(meta, poses, keyframes, F.contacts);
ex.props = [{ id: 'db', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
// two-hand dumbbell: centre between the grips, axis along them; plates 7-16 cm out, radius 6
const BODY = L.rig.shapes.filter((s) => !/^(eye|brow|hand|thumb|forearm|finger)/.test(s.id));
const dbPts = (W) => { const a = DB.dumbbellAt(W, 'r').c, b2 = DB.dumbbellAt(W, 'l').c, c = V.scale(V.add(a, b2), 0.5), ax = V.norm(V.sub(a, b2));
  const t = V.norm(V.cross(ax, [1, 0, 0])), bb = V.cross(ax, t), out = [];
  for (const sg of [-1, 1]) for (const s of [7, 11.5, 16]) for (let k = 0; k < 10; k++) { const an = (k / 10) * 2 * Math.PI; out.push(V.add(c, V.add(V.scale(ax, sg * s), V.add(V.scale(t, 6 * Math.cos(an)), V.scale(bb, 6 * Math.sin(an)))))); }
  return out; };
const F3 = require('./families/b3-shoulders');
let dbc = { d: 1e9 }, dbLow = 1e9;
{ const R2 = require('./lib').R, tl = R2.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const t = (i / 200) * ex.timeline.duration, W = R2.evalPose(L.rig, tl.pose(t), F.contacts);
  for (const p of dbPts(W)) { dbLow = Math.min(dbLow, p[1]); for (const s of BODY) { const d = F3.shapeDist(W, s, p); if (d < dbc.d) dbc = { d: +d.toFixed(2), what: s.id, t: +t.toFixed(2) }; } } } }
const pk = F2.hipMeasure(ex, 5, 4);
const rep = CA.scan(ex, { trunk: (W) => trunkFromFloor(W), hip: (W, p) => p.ch.hip_r.flex, arms: (W) => CA.minOf(W, ['hand_r', 'forearm_r', 'upperarm_r', 'hand_l', 'forearm_l']) });
const Wl = L.fk(lie, F.contacts), Wt = L.fk(poses.topHold, F.contacts), set = F2.setKin(ex), d = F2.deg;
const armLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
set('Trunk', 'Lying (shoulder blades on the mat)', `${d(trunkFromFloor(Wt))} from the floor`);
set('Hip flexion', d(lie.ch.hip_r.flex), `${d(pk)} (pelvis rolled toward the thighs)`);
set('Arms', `Straight overhead, dumbbell ${r1(dbLow)} cm off the mat at the lowest`, `Overhead, ${d(armLine(Wt))} from the trunk line; plates ≥${dbc.d} cm from the body`);
set('Tempo', 'Rest 0.7 s', '1.4 s up, 0.5 s at the top, 2.0 s down, 0.6 s rest');
F2.finish(meta.exercise.name, ex, rep, [(rep.trunk[1] < 72 || rep.trunk[1] > 88) && `peak trunk ${rep.trunk[1]}`, rep.arms[0] < -0.4 && 'arms through the mat', dbLow < 0 && `dumbbell through the mat ${dbLow}`, dbc.d < -0.5 && `dumbbell through the body ${JSON.stringify(dbc)}`]);
{ const EQ = require('./families/equip'), R2 = L.R, tl = R2.buildTimeline(ex); let wMin = 1e9, wMax = -1e9; for (let k = 0; k <= 120; k++) { const W = R2.evalPose(L.rig, tl.pose((ex.timeline.duration * k) / 120), ex.contacts), w = EQ.barAt(W, 'handle').width; wMin = Math.min(wMin, w); wMax = Math.max(wMax, w); }
  console.log(`  db low ${r1(dbLow)} clear ${JSON.stringify(dbc)} grip width ${r1(wMin)}-${r1(wMax)}`); if (wMax - wMin > 1.5) { console.error('FAIL: grip width'); process.exitCode = 1; } }
for (const k of KEYS) { const p = poses[k.name], W = L.fk(p, F.contacts); console.log(`  ${k.name.padEnd(8)} trunk=${trunkFromFloor(W).toFixed(1)} hip=${p.ch.hip_r.flex} min=${L.shapeMinY(W).id} arms=${CA.minOf(W, ['hand_r', 'forearm_r']).toFixed(1)}`); }
