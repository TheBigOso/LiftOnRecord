// Batch 8 package b8-28: shared helpers for the b8-28 authors (new file; imports other families without changing them).
//  - sideWall(opt): standing side plank against a wall on the right (+Z) side. The standing body is tipped rigidly toward
//    the wall about the line of the feet (root roll), so the feet roll onto their wall-side edges (the rig ankle has only
//    dorsiflexion: the rolled foot is the standing foot turned with the leg); the right forearm lies on the wall face with
//    the upper arm square to the trunk, forearm pointing forward along the wall. Leg contacts are planted (world-locked
//    rolled feet); the arms are FK, solved onto their wall points with b7-38 armTo.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const F = require('./b7-38');
const P = require('./prone');
const H = require('./hips');

const FA_R = 4.0;   // forearm half-thickness at the wall face
function sideWall({ lean = 24, footZ = 0.5, stagger = 10, elbowDrop = 0 } = {}) {
  const st = L.POSES.standing({ stance: 6 });
  const base = clone(st.pose); delete base.ik;
  for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 3 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
  // feet staggered heel-to-toe on one line (right foot behind, left in front, same z), so the tipped feet sit level
  base.ch.hip_r.flex = -stagger; base.ch.hip_l.flex = stagger;
  for (const s of ['r', 'l']) { const sol = L.solvePose(base, [`ch.hip_${s}.abd`], [(W) => [(W[`ankle_${s}`].p[2] - (s === 'r' ? footZ : -footZ)) * 2]], { iters: 100 }).pose; base.ch[`hip_${s}`].abd = r1(sol.ch[`hip_${s}`].abd); for (const q of ['knee', 'ankle']) base.ch[`${q}_${s}`] = sol.ch[`${q}_${s}`]; }
  base.ch.neck_c7 = { rot: 0, flex: 2 }; base.ch.head_c1 = { rot: 0, flex: 2 };
  // rigid tip toward +Z about the line of the feet, then lift so the lowest foot point rests on the floor
  const W0 = L.fk(base), mid0 = V.scale(V.add(W0.ankle_r.p, W0.ankle_l.p), 0.5);
  const tip = (p, roll) => {
    const q = clone(p); q.root.rot = Object.assign({}, q.root.rot, { yaw: 0, pitch: 0, roll });
    const W = L.fk(q), m = V.scale(V.add(W.ankle_r.p, W.ankle_l.p), 0.5);
    q.root.pos = V.add(q.root.pos, V.sub(mid0, m)).map((v) => +v.toFixed(3));
    const W2 = L.fk(q); let lo = 1e9; for (const id of ['foot_r', 'foot_l']) lo = Math.min(lo, P.bottomOf(W2, id));
    q.root.pos[1] = +(q.root.pos[1] - lo + 0.03).toFixed(3);
    return q;
  };
  const body = tip(base, lean);
  const Wb = L.fk(body);
  const AT = { r: Wb.ankle_r.p.map((v) => +v.toFixed(3)), l: Wb.ankle_l.p.map((v) => +v.toFixed(3)) };
  const contacts = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { label: `${s === 'r' ? 'Right' : 'Left'} foot (edge)`, pole: [1, 0, 0], handRot: P.qArr(Wb[`ankle_${s}`].q) }));
  body.ik = { leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  // support elbow: one upper arm from the shoulder, square to the trunk in the frontal plane, toward the wall
  const S0 = Wb.shoulder_r.p, tdir = V.norm(V.sub(Wb.neck_c7.p, Wb.pelvis.p));
  const side = V.norm([0, -tdir[2], tdir[1]]);   // perpendicular to the trunk, pointing toward +Z
  const E = V.add(S0, V.scale(side, L.UA)); E[1] -= elbowDrop;
  const WALLZ = r1(E[2] + FA_R);
  E[2] = WALLZ - FA_R;
  const T = [E[0] + Math.sqrt(L.FA ** 2 - 9), E[1] + 3, WALLZ - FA_R + 0.5];
  const supportArm = (p) => {
    const q = F.armTo(p, 'r', T, { extra: (W) => V.sub(W.elbow_r.p, E).map((v) => v * 3), wrist: { pron: 0, flex: 0, dev: 0 }, guess: [{ plane: 10, elev: 90, axial: 0, elbow: 90 }, { plane: 40, elev: 80, axial: 40, elbow: 100 }, { plane: 0, elev: 70, axial: -40, elbow: 90 }] });
    q.__err = Math.max(V.len(V.sub(L.fk(q, contacts).elbow_r.p, E)), V.len(V.sub(L.fk(q, contacts).wrist_r.p, T))); delete q.__cost; return q;
  };
  // top hand on the hip (side of the pelvis)
  const handOnHip = (p) => { const W = L.fk(p, contacts), tg = V.add(W.hip_l.p, Q.rot(W.pelvis.q, [-2, 9, -9])); const q = F.armTo(p, 'l', tg, { elbow: 95, elbowW: 0.01, guess: [{ plane: 0, elev: 30, axial: 60, elbow: 100 }, { plane: -30, elev: 40, axial: 40, elbow: 90 }] }); delete q.__cost; return q; };
  const fitLegs = (p) => { let q = p; for (const s of ['r', 'l']) { q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), AT[s]); delete q.__cost; } return q; };
  // body front/back clearance from the wall (forearm and hand of the support arm excluded)
  const wallGap = (W) => { let d = 1e9, id0 = null; for (const sh of rig.shapes) for (const id of sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]) { if (/^(forearm_r|hand_r|thumb_r)$/.test(id)) continue; const tol = /^(upperarm_r|biceps_r)$/.test(id) ? 1 : 0; const shp = rig.shapes.find((x) => x.id === id); if (!shp) continue; const z = maxZ(R.shapeWorld(W, shp)); if (WALLZ - z + tol < d) { d = WALLZ - z + tol; id0 = id; } } return { d: +d.toFixed(2), id: id0 }; };
  const leanOf = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AT.r, AT.l), 0.5)), [0, 1, 0]);
  const wallProp = (x0 = 0) => ({ id: 'wall', kind: 'wall', center: [r1(x0), 0, r1(WALLZ + 5)], size: [140, 220, 10] });
  return { base: body, contacts, AT, E, T, WALLZ, supportArm, handOnHip, fitLegs, wallGap, leanOf, wallProp, tip, lean };
}
function maxZ(g) { return g.kind === 'capsule' ? Math.max(g.a[2] + g.r[0], g.b[2] + g.r[1]) : g.c[2] + Math.hypot(g.axes[0][2], g.axes[1][2], g.axes[2][2]); }

module.exports = { sideWall, FA_R };

/* ---------------- Muscle-up on a straight pull-up bar ----------------
 * Overhand hands on the bar (EQ.pullupBar). Keys are given by the mid-shoulder point relative to the bar (x forward of
 * the bar centre, y above its centre), the whole-body pitch (+ = top back, away from the bar), spine, legs, shoulder blades
 * and the hand roll about the bar (0 = hanging grip, fingers up over the bar; -90 = support grip, hand on top of the bar,
 * fingers forward). The root is solved so the shoulders sit on their point; the arms are IK on wrist targets that move
 * round the bar with the hand roll (the grip point stays on the bar centre line), with the hand orientation given per
 * pose (ik handRot); stored arm channels are fitted to the IK solution. */
const EQ = require('./equip');
function muscleUp({ barH = 222, gz = 26, pole = [-0.35, -0.2, 1], tilt = 6 } = {}) {
  const PB = EQ.pullupBar({ height: barH, width: 120 }), bar = PB.bar, D2R = Math.PI / 180;
  const fl = [0, Math.cos(tilt * D2R), -Math.sin(tilt * D2R)];
  const XL = [1, 0, 0], YL = V.scale(fl, -1), ZL = V.cross(XL, YL);
  const rotL0 = Q.fromBasis(XL, YL, ZL);
  const handQ = (s, roll) => { const qL = Q.mul(Q.axis([0, 0, 1], roll), rotL0); return P.qArr(Q.norm(s === 'r' ? Q.mirrorZ(qL) : qL)); };
  const grip = { r: [bar.c[0], barH, gz], l: [bar.c[0], barH, -gz] };
  const wristT = (s, roll) => V.sub(grip[s], Q.rot(handQ(s, roll), [2.2, -7.2, 0])).map((v) => +v.toFixed(2));
  const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [pole[0], pole[1], s === 'r' ? pole[2] : -pole[2]], handRot: handQ(s, 0) }));
  const st = L.POSES.standing();
  function bodyPose(k) {
    const p = clone(st.pose); delete p.ik;
    p.root.pos = [0, 120, 0]; p.root.rot = { pitch: k.pitch };
    ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine[i] }; });
    p.ch.neck_c7 = { rot: 0, flex: k.neck[0] }; p.ch.head_c1 = { rot: 0, flex: k.neck[1] };
    p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: k.legs[0], abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: k.legs[1] }; p.ch[`ankle_${s}`] = { dorsi: k.legs[2] }; }
    p.ch.shoulder_r = { plane: 20, elev: 160, axial: 0 }; p.ch.shoulder_l = clone(p.ch.shoulder_r); p.ch.elbow_r = { flex: 60 }; p.ch.elbow_l = { flex: 60 };
    // root so the mid-shoulder point sits at (bar x + k.sx, barH + k.sy)
    const W = L.fk(p), M = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
    p.root.pos = [r1(p.root.pos[0] + bar.c[0] + k.sx - M[0]), r1(p.root.pos[1] + barH + k.sy - M[1]), 0];
    return p;
  }
  const guess = (s, k) => [{ [`shoulder_${s}`]: { plane: 20, elev: 160, axial: 0 }, [`elbow_${s}`]: { flex: 60 } }, { [`shoulder_${s}`]: { plane: -30, elev: 60, axial: 0 }, [`elbow_${s}`]: { flex: 100 } }, { [`shoulder_${s}`]: { plane: 0, elev: 20, axial: 0 }, [`elbow_${s}`]: { flex: 10 } }, ...(k.guess ? [k.guess(s)] : [])];
  function key(k) {
    let p = bodyPose(k);
    const WT = { r: wristT('r', k.roll), l: wristT('l', k.roll) };
    p.ik = { arm_r: { target: WT.r, weight: 1, handRot: handQ('r', k.roll) }, arm_l: { target: WT.l, weight: 1, handRot: handQ('l', k.roll) } };
    for (const s of ['r', 'l']) { const c = Object.assign({}, contacts.find((cc) => cc.id === `arm_${s}`), { handRot: handQ(s, k.roll) }); p = H.fitArm(p, s, c, WT[s], guess(s, k)); delete p.__cost; }
    const W = L.fk(p, contacts);
    p.__reach = Math.max(...['r', 'l'].map((s) => V.len(V.sub(W[`wrist_${s}`].p, WT[s]))));
    return p;
  }
  const barA = V.sub(bar.c, [0, 0, 60]), barB = V.add(bar.c, [0, 0, 60]);
  const barClear = (W, skip = /^(hand|thumb)_/) => EQ.segmentClear(W, barA, barB, bar.r, { skip, n: 24 });
  return { PB, bar, grip, contacts, key, bodyPose, wristT, handQ, barClear, barH };
}
module.exports.muscleUp = muscleUp;

// Muscle-up author: the key path (hang -> pull -> transition -> dip -> press -> support) with a midpoint key solved
// between each pair, keyframed by `segments` ([phaseId, fromKey, toKey] runs, eased; a run with from === to holds), then
// checked over the loop: grip points on the bar line, body clear of the bar, floor, joint limits.
const MU_PATH = {
  hang: { sx: -4, sy: -56.8, pitch: 0, sc: { protract: 4, elevate: 26 }, legs: [4, 16, -28], roll: 0 },
  scap: { sx: -4, sy: -55.5, pitch: 3, sc: { protract: 0, elevate: 8 }, legs: [6, 18, -28], roll: 0 },
  p1: { sx: -7, sy: -40, pitch: 6, spine: [-2, -3, -3], neck: [-3, -3], sc: { protract: -6, elevate: 2 }, legs: [12, 24, -28], roll: 0 },
  p2: { sx: -11, sy: -26, pitch: 10, spine: [-2, -5, -6], neck: [-3, -3], sc: { protract: -12, elevate: -4 }, legs: [20, 28, -28], roll: -5 },
  top: { sx: -15, sy: -12, pitch: 12, spine: [-2, -5, -6], neck: [-3, -3], sc: { protract: -16, elevate: -10 }, legs: [26, 30, -28], roll: -15 },
  t1: { sx: -20, sy: 0, pitch: 0, spine: [2, 4, 6], neck: [6, 6], sc: { protract: -6, elevate: -8 }, legs: [30, 30, -28], roll: -45 },
  t2: { sx: -12, sy: 12, pitch: -15, spine: [3, 5, 7], neck: [6, 6], sc: { protract: 0, elevate: -4 }, legs: [30, 28, -28], roll: -65 },
  dip: { sx: -4, sy: 24, pitch: -30, spine: [3, 5, 6], neck: [4, 4], sc: { protract: 6, elevate: 2 }, legs: [24, 24, -28], roll: -82 },
  press: { sx: -1, sy: 38, pitch: -24, spine: [2, 3, 3], neck: [2, 2], sc: { protract: 4, elevate: -2 }, legs: [14, 18, -28], roll: -90 },
  sup: { sx: 0, sy: 51.5, pitch: -16, sc: { protract: 4, elevate: -8 }, legs: [5, 15, -28], roll: -90 },
};
const MU_ORDER = Object.keys(MU_PATH);
const muFill = (k) => Object.assign({ spine: [0, 0, 0], neck: [0, 0] }, clone(k));
function muLerp(a, b, f) { const A = muFill(a), B = muFill(b), o = {}; for (const k of Object.keys(A)) { const x = A[k], y = B[k]; o[k] = Array.isArray(x) ? x.map((v, i) => +(v + (y[i] - v) * f).toFixed(3)) : (typeof x === 'object' ? Object.fromEntries(Object.keys(x).map((c) => [c, +(x[c] + (y[c] - x[c]) * f).toFixed(3)])) : +(x + (y - x) * f).toFixed(3)); } return o; }
function muAuthor(meta, segments, { label }) {
  const M = muscleUp();
  const names = [], specs = {};
  MU_ORDER.forEach((n, i) => { if (i) { const m = `${MU_ORDER[i - 1]}_${n}`; names.push(m); specs[m] = muLerp(MU_PATH[MU_ORDER[i - 1]], MU_PATH[n], 0.5); } names.push(n); specs[n] = muFill(MU_PATH[n]); });
  const poses = {}; let reach = 0;
  for (const n of names) { poses[n] = M.key(specs[n]); reach = Math.max(reach, poses[n].__reach); delete poses[n].__reach; }
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
  const kf = [];
  const push = (t, pose) => { if (kf.length && Math.abs(kf[kf.length - 1].t - t) < 1e-4) kf[kf.length - 1].pose = pose; else kf.push({ t: +t.toFixed(3), pose }); };
  for (const [id, from, to] of segments) {
    const p = ph[id], a = names.indexOf(from), b = names.indexOf(to);
    if (!kf.length) push(p.start, from);
    if (a === b) { push(p.end, to); continue; }
    const run = []; for (let i = a; a < b ? i <= b : i >= b; i += a < b ? 1 : -1) run.push(names[i]);
    // even path spacing in time with an ease at both ends of the run
    const n = run.length - 1, ez = (u) => u * u * (3 - 2 * u) * 0.5 + u * 0.5;
    run.forEach((nm, i) => { if (i) push(p.start + (p.end - p.start) * ez(i / n), nm); });
  }
  if (kf[kf.length - 1].t < D - 1e-4) push(D, kf[kf.length - 1].pose);
  const ex = H.module_(meta, M.contacts, poses, kf);
  ex.props = [M.PB.prop];
  // loop scan
  const tl = R.buildTimeline(ex), rep = { gripErr: 0, bar: { d: 1e9 }, floor: 1e9, handNorm: [1, 1] };
  for (let i = 0; i <= 800; i++) {
    const t = (i / 800) * tl.duration, pz = tl.pose(t), W = R.evalPose(rig, pz, ex.contacts);
    for (const s of ['r', 'l']) { rep.gripErr = Math.max(rep.gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, M.grip[s]))); const hr = pz.ik[`arm_${s}`].handRot, nq = Math.hypot(...hr); rep.handNorm = [Math.min(rep.handNorm[0], nq), Math.max(rep.handNorm[1], nq)]; }
    const c = M.barClear(W, /^(hand|thumb|forearm)_/); if (c.d < rep.bar.d) rep.bar = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
    rep.floor = Math.min(rep.floor, L.shapeMinY(W).y);
  }
  rep.gripErr = +rep.gripErr.toFixed(2); rep.floor = +rep.floor.toFixed(1); rep.handNorm = rep.handNorm.map((v) => +v.toFixed(4));
  const viol = [];
  for (const [n, p] of Object.entries(ex.poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${n}.${j}.${c}=${p.ch[j][c]}`); }
  // kinematics rows
  const elbowOf = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
  const Wh = L.fk(poses.hang, M.contacts), Wt = L.fk(poses.top, M.contacts), Wd = L.fk(poses.dip, M.contacts), Ws = L.fk(poses.sup, M.contacts);
  const set = H.setKin(ex);
  set('Pull', 'setup', `Dead hang, elbows ${F.deg(elbowOf(Wh))}`); set('Pull', 'peak', `Chest to the bar, elbows ${F.deg(elbowOf(Wt))}, body leaning back ${F.deg(MU_PATH.top.pitch)}`);
  set('Transition', 'setup', `Wrists roll over the bar (hand turned ${-MU_PATH.t1.roll}° at mid-transition)`); set('Transition', 'peak', `Shoulders over the bar, bottom of the dip: elbows ${F.deg(elbowOf(Wd))}, trunk leaning ${F.deg(-MU_PATH.dip.pitch)} forward`);
  set('Press', 'setup', `From the dip (shoulders ${r1(Wd.shoulder_r.p[1] - M.barH)} cm above the bar)`); set('Press', 'peak', `Straight-arm support, elbows ${F.deg(elbowOf(Ws))}, shoulders ${r1(Ws.shoulder_r.p[1] - M.barH)} cm above the bar, hips at the bar`);
  set('Grip', 'setup', `Overhand, grip points ${2 * M.grip.r[2]} cm apart`); set('Grip', 'peak', `Unchanged on the bar (grip points within ${rep.gripErr} cm of the bar line)`);
  X14.fitMeasure(ex, 'rootTravel');

  const bad = [rep.gripErr > 0.6 && `grip leaves the bar ${rep.gripErr}`, rep.bar.d < 0.3 && `body through the bar ${JSON.stringify(rep.bar)}`, rep.floor < 0 && 'feet touch the floor', reach > 0.4 && `arm cannot reach the bar ${reach.toFixed(2)}`, viol.length && `joint limits ${viol.slice(0, 4).join(', ')}`].filter(Boolean);
  if (JSON.stringify(ex).includes('§')) bad.push('section symbol');
  console.log(`${label}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} reach ${reach.toFixed(2)} measure ${JSON.stringify(ex.checks.measure)} keys ${kf.length}`);
  if (bad.length) { console.error(`FAIL ${label}: ${bad.join('; ')}`); process.exitCode = 1; }
  return { ex, rep, M, poses };
}
const X14 = require('./b6-14');
Object.assign(module.exports, { MU_PATH, muAuthor });
