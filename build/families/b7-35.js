// Batch 7 family b7-35: shared helpers for the b7-35 package (bodyweight core moves).
//   - sidePlank(): the forearm side plank frame of author-side-plank.js (right forearm and feet planted, elbow kept on its
//     mat point by the root solve), with key(), between(u) (hips on the mat -> hold) and the fitted hold pose
//   - armTo(): free-arm solve (either side) to a wrist target, optional elbow target, inside the rig limits
//   - seatedLean(): seated on the mat leaning back (russian twist base), feet planted or lifted
//   - mod(): module assembly, scan + guard wrappers
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const P = require('./prone');
const CA = require('./core-a');

const r3 = (v) => Math.round(v * 1000) / 1000;
const ease = (u) => u * u * (3 - 2 * u);
const deg = (v) => `≈${Math.round(v)}°`;
const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';

const limitPen = (paths, w = 2) => (W, pose) => paths.map((pth) => { const [, j, c] = pth.split('.'), lim = rig.byId[j].limits && rig.byId[j].limits[c], v = L.getPath(pose, pth) ?? 0; return lim ? (Math.max(0, lim[0] - v) + Math.max(0, v - lim[1])) * w : 0; });

/* ---------- Free arm to a wrist target (either side) ---------- */
// opt: guess {plane, elev, axial, flex}, elbow (world point, weight elbowW), wrist {pron, flex, dev}, extra(W) residuals,
// axialRef / axialW. Returns the pose with the arm channels set (left arm solved directly, no mirroring).
function armTo(pose, s, target, opt = {}) {
  const g = opt.guess || { plane: 60, elev: 60, axial: 0, flex: 30 };
  const p = clone(pose);
  p.ch[`shoulder_${s}`] = { plane: g.plane, elev: g.elev, axial: g.axial }; p.ch[`elbow_${s}`] = { flex: g.flex };
  if (opt.wrist) p.ch[`wrist_${s}`] = clone(opt.wrist);
  const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`];
  const objs = [L.obj.at(`wrist_${s}`, target, 3), limitPen(paths, 3), L.obj.reg(`ch.shoulder_${s}.axial`, opt.axialRef ?? 0, opt.axialW ?? 0.01)];
  if (opt.elbow) objs.push(L.obj.at(`elbow_${s}`, opt.elbow, opt.elbowW ?? 1));
  if (opt.extra) objs.push(opt.extra);
  const sol = L.solvePose(p, paths, objs, { iters: opt.iters || 400 });
  const out = sol.pose;
  for (const pth of paths) L.setPathV(out, pth, r1(L.getPath(out, pth)));
  out.__cost = sol.cost;
  return out;
}
const armOf = (p, s) => ({ plane: p.ch[`shoulder_${s}`].plane, elev: p.ch[`shoulder_${s}`].elev, axial: p.ch[`shoulder_${s}`].axial, flex: p.ch[`elbow_${s}`].flex });
const strip = (p) => { delete p.__cost; delete p.__fit; return p; };

/* ---------- Forearm side plank (from author-side-plank.js) ---------- */
function solveP(pose, paths, objs, contacts) {
  const set = (x) => { const q = clone(pose); paths.forEach((p, i) => L.setPathV(q, p, x[i])); return q; };
  const res = (x) => { const q = set(x), W = L.fk(q, contacts); return objs.flatMap((f) => f(W, q)); };
  const sol = R.solveLM(paths.map((p) => L.getPath(pose, p) ?? 0), res, { iters: 400 });
  return { pose: set(sol.x.map(r3)), cost: sol.cost };
}
function sidePlank({ topArm = { shoulder_l: { plane: 30, elev: 14, axial: 10 }, elbow_l: { flex: 12 }, wrist_l: { pron: 30, flex: 0, dev: 0 } }, SAG = -9, SETUP_KNEE = 12 } = {}) {
  const FEET_ABD = -3.5, WRIST_Y = P.PALM;
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  const base = { root: { pos: [0, 34, 0], rot: { yaw: -90, pitch: 0, roll: 75 } }, ch: Object.assign({
    spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 },
    hip_r: { flex: 0, abd: FEET_ABD, rot: 0 }, hip_l: { flex: 0, abd: FEET_ABD, rot: 0 }, knee_r: { flex: 9 }, knee_l: { flex: 9 }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
    sc_r: { protract: 4, elevate: -4 }, sc_l: { protract: 0, elevate: 0 } }, clone(topArm)) };
  const hold0 = solveP(base, ['root.pos.1', 'root.rot.roll'], [L.obj.atY('shoulder_r', P.ELBOW_Y + P.UA, 3), (W) => [P.bottomOf(W, 'foot_r') * 3]]).pose;
  const W0 = L.fk(hold0), S0 = W0.shoulder_r.p;
  const E = [r3(S0[0]), P.ELBOW_Y, r3(S0[2])];
  const WT = [E[0], WRIST_Y, r3(E[2] + Math.sqrt(P.FA ** 2 - (WRIST_Y - P.ELBOW_Y) ** 2))];
  const AT = { r: W0.ankle_r.p.map(r3), l: W0.ankle_l.p.map(r3) };
  const hand = Q.fromBasis([0, -1, 0], [0, 0, -1], [1, 0, 0]);
  const contacts = [
    Object.assign(L.handContact('r'), { label: 'Right forearm', pole: [0.15, -1, 0], handRot: P.qArr(hand) }),
    Object.assign(L.legContact('r'), { label: 'Right foot (outer edge)', pole: [0, 0, 1], handRot: P.qArr(W0.ankle_r.q) }),
    Object.assign(L.legContact('l'), { label: 'Left foot (stacked)', pole: [0, 0, 1], handRot: P.qArr(W0.ankle_l.q) }),
  ];
  hold0.ik = { arm_r: { target: WT, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  const sphere = (W) => V.sub(W.elbow_r.p, E).map((v) => v * 25);
  const finish = (p) => P.fitAll(p, contacts);
  const setSag = (p, s) => { for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: r3(s * (j === 'spine_t6' ? 0.6 : 1)) }; return p; };
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const legLen = (k) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(k * R.DEG));
  const knee = (k) => (W) => ['r', 'l'].map((sd) => (V.len(V.sub(W[`hip_${sd}`].p, AT[sd])) - legLen(k)) * 0.6);
  const KNEE0 = P.kneeAngle(L.fk(hold0, contacts), 'r');
  const abdR = (W) => Math.asin(Math.max(-1, Math.min(1, V.dot(V.norm(V.sub(W.knee_r.p, W.hip_r.p)), Q.rot(W.pelvis.q, [0, 0, 1]))))) / R.DEG;
  const lowHip = (W) => Math.min(P.bottomOf(W, 'pelvis'), P.bottomOf(W, 'buttock_r'), P.bottomOf(W, 'thigh_r'));
  function place(pose, extra, { sag = false, sagRef = 0, sagW = 0.1, sagMin = -99 } = {}) {
    const r0 = pose.root, sc0 = base.ch.sc_r;
    const set = (x) => { const q = clone(pose); q.root = { pos: [x[0], x[1], x[2]], rot: { yaw: -90, pitch: 0, roll: x[3] } }; q.ch.sc_r = { protract: x[4], elevate: x[5] }; if (sag) setSag(q, x[6]); return q; };
    const res = (x) => { const W = L.fk(set(x), contacts); return [...sphere(W), ...extra(W), x[2] * 0.3, (x[4] - sc0.protract) * 0.05, (x[5] - sc0.elevate) * 0.05, Math.min(0, x[5] + 9.5) * 3, Math.min(0, x[4] + 22) * 3, Math.max(0, x[4] - 28) * 3].concat(sag ? [(x[6] - sagRef) * sagW, Math.min(0, x[6] - sagMin) * 5] : []); };
    const x0 = [r0.pos[0], r0.pos[1], r0.pos[2] || 0, r0.rot.roll, pose.ch.sc_r.protract, pose.ch.sc_r.elevate].concat(sag ? [pose.ch.spine_l5.latFlex] : []);
    return set(R.solveLM(x0, res, { iters: 800 }).x.map(r3));
  }
  const setup = place(Object.assign(setSag(clone(hold0), SAG), { root: { pos: [hold0.root.pos[0], hold0.root.pos[1] - 12, 0], rot: { yaw: -90, pitch: 0, roll: hold0.root.rot.roll + 8 } } }),
    (W) => [lowHip(W) * 3, ...knee(SETUP_KNEE)(W).map((v) => v * 8), (abdR(W) + 20) * 0.5], { sag: true, sagRef: SAG, sagW: 0.02, sagMin: -14.5 });
  const Ws = L.fk(setup, contacts);
  const KEY = { setup: { sag: setup.ch.spine_l5.latFlex, hip: lowHip(Ws), abd: abdR(Ws), knee: SETUP_KNEE, elbow: P.elbowAngle(Ws, 'r') }, hold: { sag: 0, hip: lowHip(W0), abd: abdR(W0), knee: KNEE0, elbow: P.elbowAngle(L.fk(hold0, contacts), 'r') } };
  function key(k, start) {
    const p = setSag(clone(start || hold0), k.sag);
    return finish(place(p, (W) => [(lowHip(W) - k.hip) * 3, (abdR(W) - k.abd) * 0.5, ...knee(k.knee)(W).map((v) => v * 6), (P.elbowAngle(W, 'r') - k.elbow) * 0.5]));
  }
  function between(u) {
    const mix = (f) => KEY.setup[f] + (KEY.hold[f] - KEY.setup[f]) * u, lerp = (a, b) => r3(a + (b - a) * u);
    const start = clone(hold0); start.root = { pos: setup.root.pos.map((v, i) => lerp(v, hold0.root.pos[i])), rot: { yaw: -90, pitch: 0, roll: lerp(setup.root.rot.roll, hold0.root.rot.roll) } };
    return key({ sag: mix('sag'), hip: mix('hip'), abd: mix('abd'), knee: mix('knee'), elbow: mix('elbow') }, start);
  }
  const hold = key(KEY.hold);
  return { base, hold0, hold, setup: finish(setup), contacts, E, WT, AT, KEY, key, between, finish, place, setSag, lowHip, abdR, knee, KNEE0 };
}
// Body frame of the side plank: up = pelvis -> C7 (toward the head), side = toward the ceiling (right -> left shoulder),
// front = chest direction.
function bodyFrame(W) {
  const up = V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
  let side = V.sub(W.shoulder_l.p, W.shoulder_r.p); side = V.norm(V.sub(side, V.scale(up, V.dot(side, up))));
  const front = V.norm(V.cross(side, up));
  return { up, side, front: V.dot(front, Q.rot(W.spine_t6.q, [1, 0, 0])) < 0 ? V.scale(front, -1) : front };
}

/* ---------- Module helpers ---------- */
function mod(meta, poses, keyframes, contacts = []) {
  for (const p of Object.values(poses)) strip(p);
  const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: clone(meta.props || []), contacts,
    timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };

  const D = meta.timeline.duration, last = keyframes[keyframes.length - 1].t;
  if (Math.abs(last - D) > 1e-6) throw new Error(`keyframes end at ${last}, timeline ${D}`);
  return ex;
}
const setKin = (ex, prefix, setup, peak) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (!k) throw new Error('no kinematics row ' + prefix); if (setup != null) k.setup = setup; if (peak != null) k.peak = peak; };
// Measure range from the module itself (same definitions as test/verify.mjs).
function measurePeak(ex, name) {
  const tl = R.buildTimeline(ex), W0 = R.evalPose(rig, tl.pose(0), ex.contacts); let pk = -1e9;
  for (let i = 0; i <= 800; i++) {
    const pose = tl.pose((i / 800) * tl.duration), W = R.evalPose(rig, pose, ex.contacts); let v;
    if (name === 'kneeFlexion') v = Math.max(R.measures(W).knee, 180 - V.angle(V.sub(W.hip_l.p, W.knee_l.p), V.sub(W.ankle_l.p, W.knee_l.p)));
    else if (name === 'hipFlexion') v = Math.max(pose.ch.hip_r?.flex ?? 0, pose.ch.hip_l?.flex ?? 0);
    else if (name === 'trunkFlexion') v = V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
    else if (name === 'rootTravel') v = V.len(V.sub(W.pelvis.p, W0.pelvis.p));
    else if (name === 'shoulderLineIncl') v = R.measures(W).shoulderLineIncl;
    pk = Math.max(pk, v);
  }
  return pk;
}
function setMeasure(ex, name, lo = 4, hi = 4) {
  const pk = measurePeak(ex, name);
  ex.checks.measure = { name, min: Math.floor(pk - lo), max: Math.ceil(pk + hi) };
  return pk;
}
function report(label, ex, rep, extra = []) {
  console.log(`${label}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
  CA.guard(label, rep, extra);
}
const kf = (list) => list.map(([t, pose]) => ({ t: +(+t).toFixed(3), pose }));
// Linear blend of two poses' channels (root from a unless rootToo).
function blend(a, b, f, rootToo = false) {
  const p = clone(a);
  for (const j in b.ch) { p.ch[j] = p.ch[j] || {}; for (const c in b.ch[j]) { const va = a.ch[j] && a.ch[j][c] != null ? a.ch[j][c] : 0; p.ch[j][c] = r3(va + (b.ch[j][c] - va) * f); } }
  if (rootToo) { p.root.pos = a.root.pos.map((v, i) => r3(v + (b.root.pos[i] - v) * f)); for (const k in b.root.rot) p.root.rot[k] = r3((a.root.rot[k] || 0) + (b.root.rot[k] - (a.root.rot[k] || 0)) * f); }
  return p;
}

/* ---------- Standing (lunge family feet, fitted legs) with spine turn / side bend and arms ---------- */
// stander() -> { F, base, key(k) }. k: rot (trunk rotation, + = rig spine rot sign), lat (lateral flexion, + toward the
// right), shift (pelvis shift to the left, cm), neck (head turn share), arms: 'cradle' (both hands behind the head, each
// side solved on its own and carried key to key), 'cradleR' (right cradle, left hand on the hip) or a function(p).
function stander({ toe = 6, half = 11, knee = 5 } = {}) {
  const { makeFamily } = require('./lunge');
  const CB = require('./core-b');
  const F = makeFamily({ toe, half });
  const base = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee });
  const SPLIT_ROT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 }, SPLIT_LAT = { spine_l5: 0.38, spine_t12: 0.36, spine_t6: 0.26 };
  const REF = { r: { shoulder: { plane: -5, elev: 126, axial: -125 }, elbow: { flex: 136 }, wrist: { pron: 35, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } } };
  REF.l = clone(REF.r);
  const cradleSide = (p, s) => { const cr = CB.cradle(p, { side: s, elbowAnt: -4, elbowOut: 18, guess: REF[s], ref: REF[s] }); delete cr.__cost; REF[s] = CB.armOf(cr, s); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) p.ch[`${j}_${s}`] = clone(cr.ch[`${j}_${s}`]); return p; };
  function key(k = {}) {
    const s0 = clone(base); s0.root[2] = r1(-(k.shift || 0));
    let p = F.pose(F.rootY(s0, knee));
    for (const j of Object.keys(SPLIT_ROT)) p.ch[j] = { rot: r1((k.rot || 0) * SPLIT_ROT[j]), flex: r1(k.flex ? k.flex * SPLIT_LAT[j] : 0), latFlex: r1((k.lat || 0) * SPLIT_LAT[j]) };
    p.ch.neck_c7 = { rot: r1((k.rot || 0) * (k.neck ?? 0.15)), flex: 0 }; p.ch.head_c1 = { rot: r1((k.rot || 0) * (k.neck ?? 0.15) * 0.7), flex: 0 };
    if (k.arms === 'cradle') { cradleSide(p, 'r'); cradleSide(p, 'l'); }
    else if (k.arms === 'cradleR') { const h = F.handsOnHips(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) p.ch[`${j}_l`] = clone(h.ch[`${j}_l`]); cradleSide(p, 'r'); }
    else if (typeof k.arms === 'function') p = k.arms(p);
    return p;
  }
  return { F, base, key, contacts: F.contacts, cradleSide };
}

/* ---------- Seated lean (from author-russian-twist.js): pelvis rolled back, long spine, feet planted ---------- */
// seatedLean({ lean, knee }) -> { base, contacts, T, sitBottom, turn(theta, k) helpers }. Feet flat on the floor (leg
// contacts), trunk `lean` degrees back from vertical, knees about `knee` degrees.
function seatedLean({ lean = 45, knee = 95, hip = 100 } = {}) {
  const C = require('./core-b');
  const sitBottom = (W) => Math.min(C.bottomOf(W, 'pelvis'), C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'));
  let base = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
  Object.assign(base.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 10 }, spine_t12: { rot: 0, latFlex: 0, flex: 6 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 } });
  C.neck(base, 6);
  const setPitch = (p, P) => { p.root.rot = { pitch: r1(P) }; return p; };
  { let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = C.trunkFromVertical(L.fk(setPitch(clone(base), m))); if (a < lean) lo = m; else hi = m; } setPitch(base, (lo + hi) / 2); }
  for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: hip, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: knee }; base.ch[`ankle_${s}`] = { dorsi: -20 }; }
  base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const W0 = L.fk(base), HIP = W0.hip_r.p;
  const hipToAnkle = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos((180 - knee) * R.DEG));
  const ankleX = r1(HIP[0] + Math.sqrt(hipToAnkle ** 2 - (HIP[1] - L.ANKLE_H) ** 2));
  const T = { r: [ankleX, L.ANKLE_H, r1(HIP[2] - 1)], l: [ankleX, L.ANKLE_H, -r1(HIP[2] - 1)] };
  const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { pole: [0.2, 1, sd === 'r' ? 0.06 : -0.06] }));
  function fitLeg(pose, s) {
    const c = contacts.find((x) => x.id === `leg_${s}`), q = clone(pose); q.ik = { [c.id]: { target: T[s], weight: 1 } };
    const Wi = R.evalPose(rig, q, [c]);
    return L.solvePose(pose, [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`],
      [L.obj.at(`knee_${s}`, Wi[`knee_${s}`].p, 2), L.obj.at(`ankle_${s}`, Wi[`ankle_${s}`].p, 3), L.obj.at(`toe_${s}`, Wi[`toe_${s}`].p, 2), L.obj.reg(`ch.hip_${s}.abd`, 0, 0.05), L.obj.reg(`ch.hip_${s}.rot`, 0, 0.05)], { iters: 300 }).pose;
  }
  base = fitLeg(fitLeg(base, 'r'), 'l');
  base.ik = { leg_r: { target: T.r, weight: 1 }, leg_l: { target: T.l, weight: 1 } };
  base.ch.sc_r = { protract: 8, elevate: 2 }; base.ch.sc_l = { protract: 8, elevate: 2 };
  // spine turn (theta, + right) with a little lateral flexion toward the turn; head turns with the trunk
  const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
  function turn(p0, theta, { lat = 0, neck = 0.45, neckFlex = 6 } = {}) {
    const p = clone(p0);
    for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(theta * SPLIT[j]), latFlex: r1(lat * (j === 'spine_l5' ? 0.2 : 0.4)) });
    C.neck(p, neckFlex, theta * neck);
    return p;
  }
  // both hands clasped at a point given in the upper-chest frame: forward distance d, angle a about the trunk axis (deg,
  // + right), height h along the trunk axis (cm, + toward the head) from the shoulder midpoint. Straight arms (elbow ~flex).
  function clasp(p0, { d = 44, a = 0, h = -6, flex = 8, guess } = {}) {
    let p = clone(p0);
    const W = L.fk(p), fr = W.spine_t6.q, mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), ar = a * R.DEG;
    for (const s of ['r', 'l']) {
      const tgt = V.add(mid, Q.rot(fr, [d * Math.cos(ar) - (s === 'r' ? 1 : -1) * 2.5 * Math.sin(ar), h, d * Math.sin(ar) + (s === 'r' ? 2.5 : -2.5) * Math.cos(ar)]));
      const g = guess ? guess[s] : { plane: 90, elev: 80, axial: 0, flex };
      const q = armTo(p, s, V.add(tgt, [0, 0, 0]), { guess: g, wrist: { pron: s === 'r' ? 0 : 0, flex: 0, dev: 0 }, extra: (Wx, qq) => [(qq.ch[`elbow_${s}`].flex - flex) * 0.15, ...ARMCLEAR(Wx, s)] });
      p = q; delete p.__cost;
    }
    return p;
  }
  return { base, contacts, T, sitBottom, turn, clasp };
}
// hands must not dip into the thighs: tiny penalty when the wrist comes within 6 cm of the knee-hip line
function ARMCLEAR(W, s) {
  const seg = (pt, a, b) => { const ab = V.sub(b, a), t = Math.max(0, Math.min(1, V.dot(V.sub(pt, a), ab) / V.dot(ab, ab))); return V.len(V.sub(pt, V.add(a, V.scale(ab, t)))); };
  return ['r', 'l'].map((sd) => Math.min(0, seg(W[`wrist_${s}`].p, W[`hip_${sd}`].p, W[`knee_${sd}`].p) - 10) * 0.5);
}

module.exports = { seatedLean, stander, r3, ease, deg, NOTE, limitPen, armTo, armOf, strip, sidePlank, bodyFrame, mod, setKin, measurePeak, setMeasure, report, kf, blend };
