// Package b8-64 helpers (batch 8): a meta wrapper on the b7-32 generator
// plus small shared bits for the b8-64 authors. Builds on the existing
// families without changing them.
const fs = require('fs');
const path = require('path');
const M = require('./b7-32');
const { L } = M;
const { R, V, rig, r1, clone } = L;

function meta(s) {
  return M.meta(s);
}
// build/meta/<id>.json from the closest existing meta (b7-12 derive), re-saved here
function derive(baseId, id, over) {
  const B12 = require('./b7-12');
  const m = B12.derive(baseId, id, over);
  fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
// joint-limit violations (as verify checks them)
function limits(poses) {
  const out = [];
  for (const [n, p] of Object.entries(poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) out.push(`${n}.${j}.${c}=${p.ch[j][c]}`); }
  return out;
}
function fail(id, list) { const bad = list.filter(Boolean); if (bad.length) { console.error(`FAIL ${id}: ${bad.join('; ')}`); process.exitCode = 1; } }
/* ---------------- straight-arm prone holds on the floor (planche lean, straddle planche) ---------------- */
// Hands planted palms down (fingers turned out by `yaw`, deg: the right hand's fingers rotate toward +z for yaw < 0) at
// WR / WL (wrist joint targets). solveHold(spec) solves root x, y, pitch (and, with feet on the floor, the hip flexion and
// ankle plantarflexion) for: straight arms (shoulder-wrist distance = armD), and either
//   - toe: [x]     the toe joints (balls of the feet) held at that x with the feet touching the floor (they roll on the sole) and the shoulders `lean` cm ahead of the wrists
//   - com: true    the centre of mass over the wrists (feet off the floor) with the ankles `hipDy` cm above the shoulders
// Legs are FK (no foot contacts). Then both arms are fitted to the planted-hand IK (H.fitArm).
const H = require('./hips');
const { com } = require('./single');
const Q = L.Q;
const handYaw = (s, yaw) => { const q = Q.mul(Q.axis([0, 1, 0], yaw), L.handRotR); return (s === 'r' ? q : Q.mirrorZ(q)).map((v) => +v.toFixed(6)); };
function holdContacts(yaw = 0, pole = [-1, 0.1, 0.35]) {
  return ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [pole[0], pole[1], s === 'r' ? pole[2] : -pole[2]], handRot: handYaw(s, yaw) }));
}
const footShapeMinY = (W) => Math.min(...['foot_r', 'foot_l'].map((id) => { const g = R.shapeWorld(W, rig.shapes.find((x) => x.id === id)); return g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); }));
function solveHold(spec) {
  const { WR, WL, contacts, armD = L.reach(3), legs, spine = { l5: 2, t12: 2, t6: 0 }, sc = { protract: 22, elevate: 0 }, neck = -6 } = spec;
  const p = clone(L.POSES.plank().pose); delete p.ik;
  p.root = { pos: spec.root0 || [-10, 50, 0], rot: { pitch: spec.pitch0 ?? -80 } };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: spine.l5, latFlex: 0 }, spine_t12: { rot: 0, flex: spine.t12, latFlex: 0 }, spine_t6: { rot: 0, flex: spine.t6, latFlex: 0 },
    neck_c7: { rot: 0, flex: r1(neck * 0.5) }, head_c1: { rot: 0, flex: r1(neck * 0.5) }, sc_r: clone(sc), sc_l: clone(sc) });
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`] = { flex: legs.hip ?? 0, abd: legs.abd ?? 0, rot: 0 }; p.ch[`knee_${sd}`] = { flex: legs.knee ?? 0 }; p.ch[`ankle_${sd}`] = { dorsi: legs.dorsi ?? -30 }; }
  const midS = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const paths = ['root.pos.0', 'root.pos.1', 'root.rot.pitch'];
  const objs = [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - armD) * 4]];
  if (spec.toe) {
    paths.push('ch.hip_r.flex', 'ch.ankle_r.dorsi');
    const tie = (q) => { q.ch.hip_l.flex = q.ch.hip_r.flex; q.ch.ankle_l.dorsi = q.ch.ankle_r.dorsi; return q; };
    objs.push((W) => [(W.toe_r.p[0] - spec.toe[0]) * 4, (footShapeMinY(W) - 0.2) * 4, (midS(W)[0] - WR[0] - spec.lean) * 2]);
    objs.push((W, q) => [(q.ch.hip_r.flex - (legs.hip ?? 0)) * (spec.hipW ?? 1), Math.max(0, q.ch.ankle_r.dorsi - 30) * 5, Math.max(0, -74 - q.ch.ankle_r.dorsi) * 5]);
    const res = (x) => { const q = clone(p); paths.forEach((pt, i) => L.setPathV(q, pt, x[i])); tie(q); const W = L.fk(q); return objs.flatMap((f) => f(W, q)); };
    const sol = R.solveLM(paths.map((pt) => L.getPath(p, pt) ?? 0), res, { iters: 800 });
    paths.forEach((pt, i) => L.setPathV(p, pt, sol.x[i])); tie(p); p.__cost = sol.cost;
  } else {
    objs.push((W) => [(com(W)[0] - WR[0] - (spec.comDx || 0)) * 2, (W.ankle_r.p[1] - W.shoulder_r.p[1] - (spec.hipDy || 0)) * 1]);
    const res = (x) => { const q = clone(p); paths.forEach((pt, i) => L.setPathV(q, pt, x[i])); const W = L.fk(q); return objs.flatMap((f) => f(W, q)); };
    const sol = R.solveLM(paths.map((pt) => L.getPath(p, pt) ?? 0), res, { iters: 800 });
    paths.forEach((pt, i) => L.setPathV(p, pt, sol.x[i])); p.__cost = sol.cost;
  }
  p.root.pos = p.root.pos.map((v) => +v.toFixed(2)); p.root.rot.pitch = +p.root.rot.pitch.toFixed(2);
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`].flex = r1(p.ch[`hip_${sd}`].flex); p.ch[`ankle_${sd}`].dorsi = r1(p.ch[`ankle_${sd}`].dorsi); }
  const cost = p.__cost; delete p.__cost;
  p.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 } };
  let q = p;
  const G = [{ shoulder_r: { plane: 90, elev: 70, axial: 0 }, elbow_r: { flex: 5 } }, { shoulder_r: { plane: 80, elev: 40, axial: 20 }, elbow_r: { flex: 5 } }, { shoulder_r: { plane: 100, elev: 100, axial: -20 }, elbow_r: { flex: 5 } }];
  for (const sd of ['r', 'l']) { const gs = G.map((g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k.replace('_r', `_${sd}`), clone(v)]))); q = H.fitArm(q, sd, contacts[sd === 'r' ? 0 : 1], sd === 'r' ? WR : WL, gs); delete q.__cost; }
  q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 } };
  return q;
}
const setMeasure = (ex, name, pad = 3) => require('./b7-30').setMeasure(ex, name, pad);
module.exports = { M, L, meta, derive, limits, fail, setMeasure, handYaw, holdContacts, solveHold, footShapeMinY, com };
