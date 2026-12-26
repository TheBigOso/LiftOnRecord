// EZ-Bar Shoulder Press Sit-up:
// lying on the back, knees bent about 90 degrees, feet flat (planted contacts), an EZ curl bar held overhand on the outer
// cambers (44 cm between the grip points) at the upper chest, elbows by the sides. Curl up and keep curling into a full
// sit-up with the bar at the chest; at the top press the bar overhead until the arms are long, lower it back to the chest,
// then roll back down low back first. Trunk and planted-feet machinery copied from author-arms-overhead-full-sit-up.js /
// author-sit-up.js (the pelvis rolls on the buttocks, legs re-fitted to the anchored feet); at every key both arms are
// solved onto the bar's grip points placed in the thorax frame (gear-bars armTo with the EZ camber, mirrored).
// Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');
const G = require('./families/gear-bars');
const K4 = require('./families/b4-shoulders3');
const X = require('./families/gear-g3-bars');
const C3 = require('./families/b3-chest');
const meta = require('./meta/ez-bar-shoulder-press-sit-up.json');
const ENV = (k, d) => +(process.env[k] ?? d);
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
  return q;
}
// EZ bar in both hands: grip point in the thorax frame (u along the trunk to the neck, v out of the chest), press fraction
const GW = G.EZ.width, CAM = G.EZ.camber * R.DEG;
const R8 = (() => { const q = clone(lie); q.ch.elbow_r = { flex: 8 }; q.ch.shoulder_r = { plane: 90, elev: 170, axial: 0 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.8; })();
let guess = [[80, 30, -60, 130, 90], [60, 40, -80, 120, 60], [90, 20, -40, 140, 120]], worst = 0, last = null;
function withBar(q0, press) {
  const q = clone(q0); q.ch.sc_r = { protract: r1(4 + 4 * press), elevate: r1(14 * press * press) }; q.ch.sc_l = clone(q.ch.sc_r);
  const W = L.fk(q, F.contacts), Fr = C3.trunkFrame(W), S = W.shoulder_r.p, dz = GW / 2 - S[2];
  const chest = V.add(S, V.add(V.scale(Fr.u, ENV('CU', -3)), V.scale(Fr.v, ENV('CV', 19))));
  const along = Math.sqrt(Math.max(1, R8 * R8 - dz * dz - 9)) - ENV('TOPIN', 3), top = V.add(S, V.add(V.scale(Fr.u, along), V.scale(Fr.v, 3)));
  const g0 = V.add(V.add(chest, V.scale(V.sub(top, chest), press)), V.scale(Fr.v, ENV('BUMP', 14) * Math.sin(Math.PI * press))), g = [g0[0], g0[1], GW / 2];
  const P0 = V.norm(V.add(V.scale(Fr.v, 1 - press), V.scale(Fr.u, 0.3 + press))), Z = [0, 0, -1];
  const thumb = V.add(V.scale(Z, Math.cos(CAM)), V.scale(P0, Math.sin(CAM))), palm = V.sub(V.scale(P0, Math.cos(CAM)), V.scale(Z, Math.sin(CAM)));
  const E = press < 0.4 ? V.add(S, V.add(V.scale(Fr.u, -22), V.add(V.scale(Fr.v, 4), [0, 0, 6]))) : null;
  const pv = last, cont = pv ? [(W2, qq) => [L.wrap(qq.ch.shoulder_r.axial - pv.ch.shoulder_r.axial) * ENV('CW', 0.05), L.wrap(qq.ch.wrist_r.pron - pv.ch.wrist_r.pron) * ENV('CW', 0.05), L.wrap(qq.ch.shoulder_r.plane - pv.ch.shoulder_r.plane) * ENV('CW', 0.05)]] : [];
  const p = q;
  const r = G.armTo(p, g, { grip: 'bar', thumb, palm, wDir: ENV('WD', 3.5), elbow: E, wElbow: 0.3 * (1 - press), guesses: guess, extra: cont, mirror: true, contacts: F.contacts });
  if (process.env.DBG) console.log('key', press, r.__err, JSON.stringify(r.ch.shoulder_r), r.ch.elbow_r.flex, JSON.stringify(r.ch.wrist_r));
  worst = Math.max(worst, r.__err); delete r.__err; delete r.__cost; guess = [G.guessOf(r)]; last = r;
  return r;
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, pitch: 0 },
  { name: 'lift', l5: 0, t12: 4, t6: 6, neck: 14, pitch: 0 },
  { name: 'curl', l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 },
  { name: 'rise', l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40 },
  { name: 'top', l5: 24, t12: 12, t6: 8, neck: 12, fromFloor: 80 },
  { name: 'lower', l5: 30, t12: 20, t6: 15, neck: 20, fromFloor: 45 },
  { name: 'lowBack', l5: 8, t12: 16, t6: 17, neck: 26, pitch: 0 },
  { name: 'lowMid', l5: 4, t12: 9.5, t6: 11.5, neck: 19, pitch: 0 },
  { name: 'touch', l5: 0, t12: 3, t6: 6, neck: 12, pitch: 0 },
];
const poses = {}, T = {};
for (const k of KEYS) T[k.name] = trunk(k);
for (const n of ['lie', 'lift', 'curl', 'rise', 'top']) poses[n] = withBar(T[n], 0);
const PR = [0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.96, 1];
PR.forEach((f, i) => { poses[`pr${i}`] = withBar(T.top, f); });
last = poses.top; guess = [G.guessOf(poses.top)];
for (const n of ['lower', 'lowBack', 'lowMid', 'touch']) poses[n] = withBar(T[n], 0);
for (const k of Object.keys(poses)) X.unwrapArms(poses[k], poses.lie);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const tp = ph.top, pu = K4.easeTimes(PR, tp[0], tp[0] + (tp[1] - tp[0]) * 0.4), pd = K4.easeTimes(PR, tp[0] + (tp[1] - tp[0]) * 0.5, tp[1]);
const lerpT = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'lie' }, { t: ph.lie[1], pose: 'lie' },
  { t: lerpT('up', 0.25), pose: 'lift' }, { t: lerpT('up', 0.5), pose: 'curl' }, { t: lerpT('up', 0.75), pose: 'rise' }, { t: ph.up[1], pose: 'top' },
  ...pu.map((t, i) => ({ t, pose: `pr${i}` })), { t: lerpT('top', 0.5), pose: `pr${PR.length - 1}` }, ...pd.map((t, i) => ({ t, pose: i === PR.length - 1 ? 'top' : `pr${PR.length - 2 - i}` })),
  { t: lerpT('down', 0.3), pose: 'lower' }, { t: lerpT('down', 0.65), pose: 'lowBack' }, { t: lerpT('down', 0.83), pose: 'lowMid' }, { t: ph.down[1], pose: 'touch' },
  { t: lerpT('rest', 0.5), pose: 'lie' }, { t: D, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, F.contacts);
const bar = G.ezProp({ width: GW, grip: 'outer', plates: 1, plateD: 25 });
ex.props = [...(meta.props || []).filter((p) => p.kind === 'mat'), bar];
const pk = F2.hipMeasure(ex, 5, 4);
const sw = { width: [1e9, -1e9], clear: { d: 1e9 }, floor: 1e9, camber: 0 };
const rep = CA.scan(ex, { trunk: (W) => trunkFromFloor(W), ez: (W) => { const e = G.ezAt(W); sw.width = [Math.min(sw.width[0], e.width), Math.max(sw.width[1], e.width)]; sw.camber = Math.max(sw.camber, Math.abs(e.camber - G.EZ.camber)); const c = G.ezClear(W, bar.params); if (c.d < sw.clear.d) sw.clear = { ...c, d: r1(c.d) }; sw.floor = Math.min(sw.floor, G.ezMinY(W, bar.params)); return 0; }, arms: (W) => CA.minOf(W, ['hand_r', 'forearm_r', 'upperarm_r', 'hand_l', 'forearm_l']) });
const Wl = L.fk(poses.lie, F.contacts), Wt = L.fk(poses.top, F.contacts), Wp = L.fk(poses[`pr${PR.length - 1}`], F.contacts), set = F2.setKin(ex), d = F2.deg;
const armLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
set('Trunk', 'Lying (shoulder blades on the mat), bar at the upper chest', `${d(trunkFromFloor(Wt))} from the floor at the top`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} (pelvis rolled toward the thighs)`);
set('Arms', `Bar at the chest, elbows ${d(K4.elbowAng(Wl))}`, `Pressed overhead at the top: ${d(armLine(Wp))} from the trunk line, elbows ${d(K4.elbowAng(Wp))}`);
set('Tempo', `Rest ${ph.lie[1]} s`, `${r1(ph.up[1] - ph.up[0])} s up, ${r1(tp[1] - tp[0])} s press and back to the chest, ${r1(ph.down[1] - ph.down[0])} s down`);
F2.finish('EZ-Bar Shoulder Press Sit-up', ex, { ...rep, worst, sw: { ...sw, width: sw.width.map(r1), floor: r1(sw.floor), camber: r1(sw.camber) } }, [(rep.trunk[1] < 72 || rep.trunk[1] > 88) && `peak trunk ${rep.trunk[1]}`, rep.arms[0] < -0.4 && 'arms through the mat', worst > 0.8 && `hands off the bar ${worst}`, sw.width[1] - sw.width[0] > 1.2 && `grip width varies ${sw.width}`, sw.camber > 6 && `camber ${r1(sw.camber)}`, sw.clear.d < 0 && `bar into the body ${JSON.stringify(sw.clear)}`, sw.floor < 0.5 && 'bar at the floor']);
