// Batch 7 package b7-38 (bodyweight waist work): shared helpers for the b7-38 authors. Builds on prone.js (forearm
// contacts, fitted channels, sweep), core-a / core-b (lying and seated bases, cradle, scan, mirror), hips.js (module,
// leg / arm fits) and b6-18.js (standing base) without changing them.
//  - sidePlank(opt): side plank on the right forearm (as author-side-plank.js) or on the right hand (straight arm), with
//    both feet planted or only the bottom foot (the top leg FK, free to lift). Keys are placed by a root solve that keeps
//    the support elbow on its mat point (forearm) or the support shoulder over the planted hand (straight arm).
//  - armTo(pose, s, target, opt): FK arm solve putting the wrist (or a hand point) on a world target.
//  - stand(): standing on both feet (planted), from b6-18 standing().
//  - finish(ex, label, opt): whole-loop scan (floor, slides, limits), measure band, guard and write.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const P = require('./prone');
const CA = require('./core-a');
const CB = require('./core-b');
const H = require('./hips');
const X = require('./b6-14');

const r3 = (v) => Math.round(v * 1000) / 1000;
const ease = (u) => u * u * (3 - 2 * u);
const deg = (v) => `≈${Math.round(v)}°`;
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const NOTE = H.NOTE;

function solveX(pose, paths, objs, contacts, iters = 400) {
  const set = (x) => { const q = clone(pose); paths.forEach((p, i) => L.setPathV(q, p, x[i])); return q; };
  const res = (x) => { const q = set(x), W = L.fk(q, contacts); return objs.flatMap((f) => f(W, q)); };
  const sol = R.solveLM(paths.map((p) => L.getPath(pose, p) ?? 0), res, { iters });
  return { pose: set(sol.x.map(r3)), cost: sol.cost };
}

/* ---------------- Side plank (right side down; head toward -X, chest facing +Z) ---------------- */
function sidePlank({ support = 'forearm', feet = 'stack', feetAbd = -3.5, knee = 9, elbow = 5, topArm = null } = {}) {
  const hand = support === 'hand';
  const WRIST_Y = P.PALM;
  const base = { root: { pos: [0, hand ? 50 : 34, 0], rot: { yaw: -90, pitch: 0, roll: hand ? 68 : 75 } }, ch: {
    spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 },
    hip_r: { flex: 0, abd: feetAbd, rot: 0 }, hip_l: { flex: 0, abd: feetAbd, rot: 0 }, knee_r: { flex: knee }, knee_l: { flex: knee }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
    sc_r: { protract: 4, elevate: -4 }, sc_l: { protract: 0, elevate: 0 },
    shoulder_l: { plane: 30, elev: 14, axial: 10 }, elbow_l: { flex: 12 }, wrist_l: { pron: 30, flex: 0, dev: 0 } } };
  if (topArm) Object.assign(base.ch, clone(topArm));
  const SH_H = hand ? WRIST_Y + L.reach(elbow) : P.ELBOW_Y + P.UA;
  const hold0 = solveX(base, ['root.pos.1', 'root.rot.roll'], [L.obj.atY('shoulder_r', SH_H, 3), (W) => [P.bottomOf(W, 'foot_r') * 3]]).pose;
  const W0 = L.fk(hold0), S0 = W0.shoulder_r.p;
  let E = null, WT;
  if (hand) WT = [r3(S0[0]), WRIST_Y, r3(S0[2])];
  else { E = [r3(S0[0]), P.ELBOW_Y, r3(S0[2])]; WT = [E[0], WRIST_Y, r3(E[2] + Math.sqrt(P.FA ** 2 - (WRIST_Y - P.ELBOW_Y) ** 2))]; }
  const SHT = hand ? [WT[0], r3(WT[1] + L.reach(elbow)), WT[2]] : null;
  const AT = { r: W0.ankle_r.p.map(r3), l: W0.ankle_l.p.map(r3) };
  const HAND0 = Q.fromBasis([0, -1, 0], [0, 0, -1], [1, 0, 0]);
  const contacts = [Object.assign(L.handContact('r'), hand ? { label: 'Right hand', pole: [0, 0, -1], handRot: P.qArr(HAND0) } : { label: 'Right forearm', pole: [0.15, -1, 0], handRot: P.qArr(HAND0) }),
    Object.assign(L.legContact('r'), { label: 'Right foot (outer edge)', pole: [0, 0, 1], handRot: P.qArr(W0.ankle_r.q) })];
  if (feet === 'stack') contacts.push(Object.assign(L.legContact('l'), { label: 'Left foot (stacked)', pole: [0, 0, 1], handRot: P.qArr(W0.ankle_l.q) }));
  hold0.ik = { arm_r: { target: WT, weight: 1 }, leg_r: { target: AT.r, weight: 1 } };
  if (feet === 'stack') hold0.ik.leg_l = { target: AT.l, weight: 1 };
  const anchor = hand ? (W) => V.sub(W.shoulder_r.p, SHT).map((v) => v * 25) : (W) => V.sub(W.elbow_r.p, E).map((v) => v * 25);
  const setSag = (p, s) => { for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = Object.assign({}, p.ch[j] || z0(), { latFlex: r3(s * (j === 'spine_t6' ? 0.6 : 1)) }); return p; };
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const legLen = (k) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(k * R.DEG));
  const legSides = feet === 'stack' ? ['r', 'l'] : ['r'];
  const kneeObj = (k) => (W) => legSides.map((sd) => (V.len(V.sub(W[`hip_${sd}`].p, AT[sd])) - legLen(k)) * 0.6);
  const abdR = (W) => Math.asin(Math.max(-1, Math.min(1, V.dot(V.norm(V.sub(W.knee_r.p, W.hip_r.p)), Q.rot(W.pelvis.q, [0, 0, 1]))))) / R.DEG;
  const lowHip = (W) => Math.min(P.bottomOf(W, 'pelvis'), P.bottomOf(W, 'buttock_r'), P.bottomOf(W, 'thigh_r'));
  const sc0 = base.ch.sc_r;
  // root x, y, z, roll and the support shoulder blade (and optionally the side bend) so the support stays planted
  function place(pose, extra, { sag = false, sagRef = 0, sagW = 0.1, sagMin = -99 } = {}) {
    const r0 = pose.root;
    const set = (x) => { const q = clone(pose); q.root = { pos: [x[0], x[1], x[2]], rot: { yaw: -90, pitch: 0, roll: x[3] } }; q.ch.sc_r = { protract: x[4], elevate: x[5] }; if (sag) setSag(q, x[6]); return q; };
    const res = (x) => { const W = L.fk(set(x), contacts); return [...anchor(W), ...extra(W), x[2] * 0.3, (x[4] - sc0.protract) * 0.05, (x[5] - sc0.elevate) * 0.05, Math.min(0, x[5] + 9.5) * 3, Math.min(0, x[4] + 22) * 3, Math.max(0, x[4] - 28) * 3].concat(sag ? [(x[6] - sagRef) * sagW, Math.min(0, x[6] - sagMin) * 5] : []); };
    const x0 = [r0.pos[0], r0.pos[1], r0.pos[2] || 0, r0.rot.roll, pose.ch.sc_r.protract, pose.ch.sc_r.elevate].concat(sag ? [pose.ch.spine_l5.latFlex] : []);
    return set(R.solveLM(x0, res, { iters: 800 }).x.map(r3));
  }
  const finish = (p) => P.fitAll(p, contacts);
  const KNEE0 = P.kneeAngle(L.fk(hold0, contacts), 'r');
  const W1 = L.fk(hold0, contacts);
  const holdK = { sag: 0, hip: lowHip(W1), abd: abdR(W1), knee: KNEE0, elbow: P.elbowAngle(W1, 'r') };
  function key(k, start) {
    const p = setSag(clone(start || hold0), k.sag);
    return finish(place(p, (W) => [(lowHip(W) - k.hip) * 3, (abdR(W) - k.abd) * 0.5, ...kneeObj(k.knee)(W).map((v) => v * 6), (P.elbowAngle(W, 'r') - k.elbow) * 0.5].concat(k.extra ? k.extra(W) : [])));
  }
  // setup: hips resting on the mat (forearm support only)
  let setupK = null, setup = null;
  if (!hand) {
    const SAG = -9;
    const s0 = Object.assign(setSag(clone(hold0), SAG), { root: { pos: [hold0.root.pos[0], hold0.root.pos[1] - 12, 0], rot: { yaw: -90, pitch: 0, roll: hold0.root.rot.roll + 8 } } });
    setup = place(s0, (W) => [lowHip(W) * 3, ...kneeObj(12)(W).map((v) => v * 8), (abdR(W) + 20) * 0.5], { sag: true, sagRef: SAG, sagW: 0.02, sagMin: -14.5 });
    const Ws = L.fk(setup, contacts);
    setupK = { sag: setup.ch.spine_l5.latFlex, hip: lowHip(Ws), abd: abdR(Ws), knee: 12, elbow: P.elbowAngle(Ws, 'r') };
    setup = finish(setup);
  }
  // between(u): u = 0 setup (hips down) ... 1 hold, solved from an interpolated start
  function between(u, extraFn) {
    const mix = (f) => setupK[f] + (holdK[f] - setupK[f]) * u, lerp = (a, b) => r3(a + (b - a) * u);
    const start = clone(hold0); start.root = { pos: setup.root.pos.map((v, i) => lerp(v, hold0.root.pos[i])), rot: { yaw: -90, pitch: 0, roll: lerp(setup.root.rot.roll, hold0.root.rot.roll) } };
    return key({ sag: mix('sag'), hip: mix('hip'), abd: mix('abd'), knee: mix('knee'), elbow: mix('elbow'), extra: extraFn }, start);
  }
  const hold = key(holdK);
  return { contacts, hold0, hold, setup, holdK, setupK, key, between, place, finish, E, WT, SHT, AT, lowHip, abdR, setSag, anchor };
}

/* ---------------- Arm to a world target (FK channels) ---------------- */
const ARMP = (s) => [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`];
// opt: { pt: wrist-local offset of the hand point (default wrist joint), guess: channel seed(s), elbow: preferred flex,
//        palm: world direction for the palm normal (wrist local +x), wrist: fixed wrist channels, extra(W) residuals, sc }
function armTo(pose, s, target, opt = {}) {
  const paths = ARMP(s).concat(opt.palm ? [`ch.wrist_${s}.pron`, `ch.wrist_${s}.flex`, `ch.wrist_${s}.dev`] : []);
  const pt = opt.pt || [0, 0, 0];
  const objs = [(W) => V.sub(V.add(W[`wrist_${s}`].p, Q.rot(W[`wrist_${s}`].q, pt)), target).map((v) => v * 3), CA.limitPen(paths, 3)];
  if (opt.elbow != null) objs.push(L.obj.reg(`ch.elbow_${s}.flex`, opt.elbow, opt.elbowW ?? 0.02));
  if (opt.palm) objs.push((W) => V.sub(Q.rot(W[`wrist_${s}`].q, [1, 0, 0]), V.norm(opt.palm)).map((v) => v * (opt.palmW ?? 1.5)), L.obj.reg(`ch.wrist_${s}.flex`, 0, 0.03), L.obj.reg(`ch.wrist_${s}.dev`, 0, 0.03));
  if (opt.ref) for (const c of ['plane', 'elev', 'axial']) objs.push(L.obj.reg(`ch.shoulder_${s}.${c}`, opt.ref[c], opt.refW ?? 0.01));
  if (opt.extra) objs.push(opt.extra);
  objs.push((W) => [Math.min(0, L.shapeMinY(W).y - 0.3) * 2]);
  const seeds = opt.guess ? [].concat(opt.guess) : [{ plane: 90, elev: 60, axial: 0, elbow: 30 }, { plane: 40, elev: 100, axial: 40, elbow: 30 }, { plane: 120, elev: 120, axial: -40, elbow: 60 }];
  let best = null;
  for (const g of seeds) {
    const q0 = clone(pose);
    q0.ch[`shoulder_${s}`] = { plane: g.plane, elev: g.elev, axial: g.axial }; q0.ch[`elbow_${s}`] = { flex: g.elbow };
    if (opt.wrist) q0.ch[`wrist_${s}`] = clone(opt.wrist); else if (!q0.ch[`wrist_${s}`]) q0.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
    if (opt.sc) q0.ch[`sc_${s}`] = clone(opt.sc);
    const r = L.solvePose(q0, paths, objs, { iters: opt.iters || 300 });
    if (!best || r.cost < best.cost - 1e-6) best = r;
  }
  const out = best.pose; out.ch[`shoulder_${s}`].axial = r1(L.wrap(out.ch[`shoulder_${s}`].axial)); out.ch[`shoulder_${s}`].plane = r1(L.wrap(out.ch[`shoulder_${s}`].plane));
  if (out.ch[`wrist_${s}`]) out.ch[`wrist_${s}`].pron = r1(L.wrap(out.ch[`wrist_${s}`].pron));
  out.__cost = best.cost;
  return out;
}
const armOf = (p, s) => ({ plane: p.ch[`shoulder_${s}`].plane, elev: p.ch[`shoulder_${s}`].elev, axial: p.ch[`shoulder_${s}`].axial, elbow: p.ch[`elbow_${s}`].flex });
const copyArm = (to, from, s) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (from.ch[`${j}_${s}`]) to.ch[`${j}_${s}`] = clone(from.ch[`${j}_${s}`]); return to; };

/* ---------------- Standing on both feet ---------------- */
function stand(opt = {}) { return require('./b6-18').standing(opt); }
// spine helpers: total lateral flexion / rotation / flexion split over the three segments
const SPLIT = { spine_l5: 0.38, spine_t12: 0.36, spine_t6: 0.26 };
function spineSet(p, { lat = 0, rot = 0, flex = 0 } = {}, split = SPLIT) {
  for (const j in split) p.ch[j] = { rot: r1(rot * (j === 'spine_l5' ? 0.15 : j === 'spine_t12' ? 0.45 : 0.4)), flex: r1(flex * split[j]), latFlex: r1(lat * split[j]) };
  return p;
}


/* ---------------- Seated on the mat (as author-russian-twist.js): pelvis rolled back, long spine, knees bent ---------------- */
// lean: trunk from vertical (deg); knee: knee angle with the feet planted (leg contacts) at footZ either side.
const sitBottom = (W) => Math.min(CB.bottomOf(W, 'pelvis'), CB.bottomOf(W, 'buttock_r'), CB.bottomOf(W, 'buttock_l'));
function seat({ lean = 45, knee = 95, spine = { l5: 10, t12: 6, t6: 2 }, neckFlex = 6, footIn = 1, hip = 100 } = {}) {
  let base = CB.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
  Object.assign(base.ch, { spine_l5: { rot: 0, latFlex: 0, flex: spine.l5 }, spine_t12: { rot: 0, latFlex: 0, flex: spine.t12 }, spine_t6: { rot: 0, latFlex: 0, flex: spine.t6 } });
  CB.neck(base, neckFlex);
  const setPitch = (p, Pt) => { p.root.rot = { pitch: r1(Pt) }; return p; };
  { let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = CB.trunkFromVertical(L.fk(setPitch(clone(base), m))); if (a < lean) lo = m; else hi = m; } setPitch(base, (lo + hi) / 2); }
  for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: hip, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: knee }; base.ch[`ankle_${s}`] = { dorsi: -20 }; }
  base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const W0 = L.fk(base), HIP = W0.hip_r.p;
  const hipToAnkle = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos((180 - knee) * R.DEG));
  const ankleX = r1(HIP[0] + Math.sqrt(hipToAnkle ** 2 - (HIP[1] - L.ANKLE_H) ** 2));
  const T = { r: [ankleX, L.ANKLE_H, r1(HIP[2] - footIn)], l: [ankleX, L.ANKLE_H, -r1(HIP[2] - footIn)] };
  const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { pole: [0.2, 1, sd === 'r' ? 0.06 : -0.06] }));
  const fitLeg = (pose, s) => { const c = contacts.find((x) => x.id === `leg_${s}`), q = clone(pose); q.ik = { [c.id]: { target: T[s], weight: 1 } };
    const Wi = R.evalPose(rig, q, [c]);
    return L.solvePose(pose, [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`],
      [L.obj.at(`knee_${s}`, Wi[`knee_${s}`].p, 2), L.obj.at(`ankle_${s}`, Wi[`ankle_${s}`].p, 3), L.obj.at(`toe_${s}`, Wi[`toe_${s}`].p, 2), L.obj.reg(`ch.hip_${s}.abd`, 0, 0.05), L.obj.reg(`ch.hip_${s}.rot`, 0, 0.05)], { iters: 300 }).pose; };
  const plant = (p) => { const q = fitLeg(fitLeg(p, 'r'), 'l'); q.ik = { leg_r: { target: T.r.slice(), weight: 1 }, leg_l: { target: T.l.slice(), weight: 1 } }; return q; };
  base = plant(base);
  base.ch.sc_r = { protract: 8, elevate: 2 }; base.ch.sc_l = { protract: 8, elevate: 2 };
  // change the lean (pelvis pitch about the sit bones) keeping the buttocks on the mat; re-plant the feet
  const setLean = (p0, a) => { let p = clone(p0); let lo = -10, hi = 120; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; const a2 = CB.trunkFromVertical(L.fk(setPitch(p, m))); if (a2 < a) lo = m; else hi = m; } setPitch(p, (lo + hi) / 2);
    p.root.pos[1] = r1(p.root.pos[1] - sitBottom(L.fk(p)) + 0.2); return p; };
  return { base, contacts, T, fitLeg, plant, setLean, setPitch };
}

/* ---------------- Standing kit: spine bends, pelvis shift, one leg lifted (FK, contact released) ---------------- */
// key(k): k.lat / k.rot / k.flex spine totals, k.shift pelvis shift toward +Z (cm), k.drop pelvis drop (cm), k.lift = { s, hip,
// knee, ankle } for a lifted leg (its contact weight 0; channels set), k.neck = { flex, rot }. Planted legs are refitted.
function standKit(opt = {}) {
  const st = stand(opt), H_ = H;
  const cOf = (s) => st.contacts.find((c) => c.id === `leg_${s}`);
  const toe = opt.toeOut ?? 6;
  function key(k = {}) {
    let p = clone(st.pose);
    spineSet(p, { lat: k.lat || 0, rot: k.rot || 0, flex: k.flex || 0 }, k.split || SPLIT);
    p.root.pos = [r1(p.root.pos[0] + (k.fwd || 0)), r1(p.root.pos[1] - (k.drop || 0)), r1(p.root.pos[2] + (k.shift || 0))];
    // planted legs must keep a soft knee: lower the pelvis if a shift or bend would over-reach them
    { const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset), Lmax = Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos((opt.minKnee ?? 3) * R.DEG));
      for (let it = 0; it < 4; it++) { const W = L.fk(p); let over = 0; for (const s of ['r', 'l']) { if (k.lift && k.lift.s === s) continue; over = Math.max(over, V.len(V.sub(W[`hip_${s}`].p, st.T[s])) - Lmax); } if (over <= 0) break; p.root.pos[1] = r1(p.root.pos[1] - over - 0.1); } }
    if (k.neck) { p.ch.neck_c7 = { rot: r1((k.neck.rot || 0) * 0.4), flex: r1((k.neck.flex || 0) * 0.55) }; p.ch.head_c1 = { rot: r1((k.neck.rot || 0) * 0.6), flex: r1((k.neck.flex || 0) * 0.45) }; }
    for (const s of ['r', 'l']) {
      if (k.lift && k.lift.s === s) continue;
      p = H_.fitLeg(p, s, cOf(s), st.T[s], { rot: s === 'r' ? toe : -toe }); delete p.__cost;
    }
    p.ik = clone(st.pose.ik);
    if (k.lift) {
      const s = k.lift.s; p.ch[`hip_${s}`] = clone(k.lift.hip); p.ch[`knee_${s}`] = { flex: k.lift.knee }; p.ch[`ankle_${s}`] = { dorsi: k.lift.ankle ?? -10 };
      p.ik[`leg_${s}`].weight = 0;
    }
    return p;
  }
  return { st, key, contacts: st.contacts, T: st.T };
}
// copy the arm channels (both sides) of `from` into `to`
const copyArms = (to, from) => { copyArm(to, from, 'r'); copyArm(to, from, 'l'); return to; };

// add spine bends (lat / rot / flex totals) on top of a base pose's spine
function spineAdd(p, base, { lat = 0, rot = 0, flex = 0 } = {}, split = SPLIT) {
  for (const j in split) { const b = base.ch[j] || z0(); p.ch[j] = { rot: r1((b.rot || 0) + rot * (j === 'spine_l5' ? 0.1 : j === 'spine_t12' ? 0.45 : 0.45)), flex: r1((b.flex || 0) + flex * split[j]), latFlex: r1((b.latFlex || 0) + lat * split[j]) }; }
  return p;
}

/* ---------------- Loop scan, measure, guard, write ---------------- */
// wrap the leg angles and the shoulder plane into (-180, 180]; shoulder axial and wrist pronation are left as solved (no
// limits; authors keep them continuous from key to key)
function wrapPoses(poses) {
  for (const p of Object.values(poses)) for (const j in p.ch) for (const c in p.ch[j]) {
    if (typeof p.ch[j][c] !== 'number' || /^sc_|^spine|^neck|^head/.test(j) || (/^shoulder/.test(j) && c !== 'plane') || /^wrist/.test(j)) continue;
    p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  }
}
function finish(ex, label, { measure = null, fns = {}, bad = [], pad = 3 } = {}) {

  wrapPoses(ex.poses);
  for (const p of Object.values(ex.poses)) delete p.__cost;
  if (measure) X.fitMeasure(ex, measure, pad);
  const rep = CA.scan(ex, fns);
  const legs = X.legLimitScan(ex);
  const extra = (typeof bad === 'function' ? bad(rep) : bad).concat(legs.length ? [`leg limits ${legs.slice(0, 3).join('; ')}`] : []);
  if (/§/.test(JSON.stringify(ex))) extra.push('section symbol');
  console.log(`${label}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} measure ${JSON.stringify(ex.checks.measure || null)}`);
  CA.guard(label, rep, extra);
  return rep;
}
// keyframes from [t, name] pairs; poses registered from [t, name, pose]
function timeline(list) {
  const poses = {}, keyframes = [];
  for (const [t, n, p] of list) { if (p && !poses[n]) poses[n] = p; keyframes.push({ t: +(+t).toFixed(3), pose: n }); }
  return { poses, keyframes };
}
const phaseEnds = (meta) => Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p.end]));

module.exports = { L, R, V, Q, rig, r1, r3, clone, P, CA, CB, H, X, ease, deg, z0, NOTE, solveX, sidePlank, armTo, armOf, copyArm, copyArms, standKit, stand, seat, sitBottom, spineAdd, spineSet, SPLIT, finish, timeline, phaseEnds };
