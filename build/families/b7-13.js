// Batch 7, package b7-13 (mostly dumbbell): shared helpers for the package's authors.
//  - meta(spec): writes build/meta/<id>.json through the g3-meta generator (reference block, activation curves, camera,
//    checks), with the package defaults.
//  - setMeasure(ex, name, pad): the verify measure at its sampled peak, with a small band.
//  - phaseT(meta): { id: phase } lookup; easeTimes for eased key spacing.
// Literature is cited only from sources already used in the repo (copied by id by g3-meta).
const G = require('./g3-meta');
const GB = require('./g3-benches');

const DB_SAFETY = [
  'Stop if sharp pain, numbness or tingling occurs.',
  'The dumbbell load is user-chosen: pick a weight you can control for every rep with good form.',
];
const urlRef = (url) => (url.match(/\/(\d+)-/) || [])[1];
function meta(spec) {
  const s = Object.assign({}, spec);
  s.ref = [urlRef(spec.url), spec.url, spec.name, false];
  s.safety = Object.assign({}, spec.safety || {});
  s.safety.cautions = [...DB_SAFETY, ...(s.safety.cautions || [])];
  return G.write(s);
}
const phaseT = (m) => Object.fromEntries(m.timeline.phases.map((p) => [p.id, p]));
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const easeTimes = (fs, t0, t1) => fs.map((f) => +(t0 + (t1 - t0) * inv(f)).toFixed(3));
// keyframes for a there-and-back loop: names[0] at rest, names[last] at the peak; up between [u0, u1], hold to d0, down to d1
function upDown(names, { u0, u1, d0, d1, D }) {
  const n = names.length - 1, fs = names.slice(1).map((_, i) => (i + 1) / n);
  const up = easeTimes(fs, u0, u1), dn = easeTimes(fs, d0, d1);
  const k = [{ t: 0, pose: names[0] }, { t: u0, pose: names[0] }, ...up.map((t, i) => ({ t, pose: names[i + 1] })),
    ...dn.map((t, i) => ({ t, pose: names[n - 1 - i] }))];
  k.splice(2 + n, 0, { t: d0, pose: names[n] });
  if (d1 < D) k.push({ t: D, pose: names[0] });
  return k.map((x) => ({ t: +x.t.toFixed(3), pose: x.pose }));
}
// Arm solver for either side on any (asymmetric) body: wrist target, optional elbow target and palm / thumb directions.
const L = require('../lib');
const { V, Q, r1, clone } = L;
const near = (v, ref) => v + 360 * Math.round((ref - v) / 360);
const SOFT = { plane: [-60, 140], elev: [0, 200], flex: [0, 150], pron: [-15, 175] };
function armTo(pose, s, spec) {
  const P = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`, `ch.wrist_${s}.pron`];
  const g = spec.guess || { plane: 30, elev: 40, axial: 0, flex: 30, pron: 90 }, c = spec.contacts;
  const objs = [L.obj.at(`wrist_${s}`, spec.wrist, 3)];
  if (spec.elbow) objs.push(L.obj.at(`elbow_${s}`, spec.elbow, spec.wElbow ?? 1));
  if (spec.palm) objs.push((W) => V.sub(Q.rot(W[`wrist_${s}`].q, [1, 0, 0]), V.norm(spec.palm)).map((v) => v * (spec.wPalm ?? 4)));
  if (spec.thumb) objs.push((W) => V.sub(Q.rot(W[`wrist_${s}`].q, [0, 0, 1]), V.norm(spec.thumb)).map((v) => v * (spec.wThumb ?? 4)));
  objs.push((W, q) => P.map((p) => { const lim = SOFT[p.split('.')[2]] , v = L.getPath(q, p); return lim ? (Math.max(0, lim[0] - v) + Math.max(0, v - lim[1])) * 3 : 0; }));
  objs.push(L.obj.reg(P[2], g.axial, 0.01), L.obj.reg(P[4], g.pron, 0.01), L.obj.reg(P[0], g.plane, 0.004));
  let best = null;
  for (const sd of [g, { ...g, axial: g.axial - 40 }, { ...g, axial: g.axial + 40 }, { ...g, pron: g.pron + 40 }, { ...g, pron: g.pron - 40 }]) {
    const q0 = clone(pose);
    q0.ch[`shoulder_${s}`] = { plane: sd.plane, elev: sd.elev, axial: sd.axial }; q0.ch[`elbow_${s}`] = { flex: sd.flex };
    q0.ch[`wrist_${s}`] = { pron: sd.pron, flex: spec.wristFlex || 0, dev: spec.wristDev || 0 };
    const r = L.solvePose(q0, P, objs, { iters: 400, contacts: c });
    if (!best || r.cost < best.cost - 1e-6) best = r;
  }
  const p = best.pose, sh = p.ch[`shoulder_${s}`];
  sh.plane = r1(near(sh.plane, g.plane)); sh.axial = r1(near(sh.axial, g.axial)); p.ch[`wrist_${s}`].pron = r1(near(p.ch[`wrist_${s}`].pron, g.pron));
  const W = L.fk(p, c);
  p.__err = { wrist: +V.len(V.sub(W[`wrist_${s}`].p, spec.wrist)).toFixed(2), elbow: spec.elbow ? +V.len(V.sub(W[`elbow_${s}`].p, spec.elbow)).toFixed(2) : 0, cost: +best.cost.toFixed(3) };
  return p;
}
const armGuess = (p, s) => ({ plane: p.ch[`shoulder_${s}`].plane, elev: p.ch[`shoulder_${s}`].elev, axial: p.ch[`shoulder_${s}`].axial, flex: p.ch[`elbow_${s}`].flex, pron: p.ch[`wrist_${s}`].pron });
const copyArm = (to, from, s) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (from.ch[`${j}_${s}`]) to.ch[`${j}_${s}`] = clone(from.ch[`${j}_${s}`]); return to; };
// elbow on the circle of possible elbows for a shoulder S and wrist target Wt, toward a hint direction
function elbowFor(S, Wt, hint) {
  const d = V.sub(Wt, S), dl = V.len(d), u = V.scale(d, 1 / dl);
  const a = (dl * dl + L.UA * L.UA - L.FA * L.FA) / (2 * dl), rc = Math.sqrt(Math.max(0, L.UA * L.UA - a * a));
  const h = V.sub(hint, V.scale(u, V.dot(hint, u)));
  return V.add(V.add(S, V.scale(u, a)), V.scale(V.norm(h), rc));
}
module.exports = { armTo, armGuess, copyArm, elbowFor, meta, setMeasure: GB.setMeasure, peakMeasure: GB.peakMeasure, phaseT, ease, easeTimes, upDown, mus: G.mus };
