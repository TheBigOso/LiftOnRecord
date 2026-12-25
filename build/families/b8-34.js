// Batch 8 package b8-34 (cable, band and floor variants): a small key engine on build/families/b7-06.js (meta writer,
// loop assembly, cable / item checks) and eq-cable.js armR (right arm on grip / elbow / palm targets), without changing
// either.
//  - arm(pose, side, spec): one arm on targets. The left arm is solved as the right arm of the mirror image (trunk
//    rotation / side bend and root yaw / roll negated, targets mirrored in Z), so either hand can follow its own path.
//  - keys({ N, base, r, l, post }): key poses f = 0 .. 1 (positions eased, play with linear timing). base(f, k) gives the
//    trunk / legs; r and l give each arm's target spec (or 'mirror' for l, or null to keep the base arm).
//  - run(meta, contacts, keys, props, checkOpt): assemble the five-phase loop and run the b7-06 checks.
//  - bases: standing, hinge, kneeling, half kneeling, floor seated, supine, prone; band and strap props.
const L = require('../lib');
const { V, R, r1, clone } = L;
const H = require('./hips');
const EQ = require('./equip');
const C = require('./eq-cable');
const K = require('./b7-06');
const F = require('./b3-shoulders');

const mz = (v) => (v ? [v[0], v[1], -v[2]] : v);
const ease = (u) => u * u * (3 - 2 * u);
const SIDED = ['shoulder', 'elbow', 'wrist', 'sc', 'hip', 'knee', 'ankle'];
const AXIAL = ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7', 'head_c1'];
function mirrorPose(p) {
  const q = clone(p); delete q.ik;
  q.root.pos = [q.root.pos[0], q.root.pos[1], -q.root.pos[2]]; q.root.rot = { ...(q.root.rot || {}) };
  for (const k of ['yaw', 'roll']) if (q.root.rot[k] != null) q.root.rot[k] = -q.root.rot[k];
  for (const j of AXIAL) if (q.ch[j]) { q.ch[j] = { ...q.ch[j] }; if (q.ch[j].rot != null) q.ch[j].rot = -q.ch[j].rot; if (q.ch[j].latFlex != null) q.ch[j].latFlex = -q.ch[j].latFlex; }
  for (const j of SIDED) { const a = p.ch[`${j}_r`], b = p.ch[`${j}_l`]; delete q.ch[`${j}_r`]; delete q.ch[`${j}_l`]; if (b) q.ch[`${j}_r`] = clone(b); if (a) q.ch[`${j}_l`] = clone(a); }
  return q;
}
const ARMJ = ['shoulder', 'elbow', 'wrist'];
function arm(pose, s, spec) {
  const src = s === 'r' ? (() => { const q = clone(pose); delete q.ik; return q; })() : mirrorPose(pose);
  const sp = s === 'r' ? spec : { ...spec, grip: mz(spec.grip), elbow: mz(spec.elbow), palm: mz(spec.palm), axis: mz(spec.axis) };
  const q = C.armR(src, null, sp);
  const out = {}; for (const j of ARMJ) out[j] = clone(q.ch[`${j}_r`]);
  out.err = q.__err; out.guess = C.guessOf(q);
  return out;
}
const setA = (p, s, a) => { for (const j of ARMJ) p.ch[`${j}_${s}`] = clone(a[j]); return p; };
const copyArm = (p, from, to) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (p.ch[`${j}_${from}`]) p.ch[`${j}_${to}`] = clone(p.ch[`${j}_${from}`]); return p; };

// keys: base(f, k) -> pose; r / l (f, k, W, p) -> armR spec without guess ('mirror' for l copies the right arm)
function keys({ N = 8, base, r = null, l = null, gR, gL, post = null, contacts = null }) {
  const out = [], err = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, k = ease(f);
    let p = base(f, k); const W = L.fk(p, contacts);
    if (r) { const a = arm(p, 'r', { ...r(f, k, W, p), guess: { ...gR } }); setA(p, 'r', a); gR = a.guess; err.push(a.err); }
    if (l === 'mirror') copyArm(p, 'r', 'l');
    else if (l) { const a = arm(p, 'l', { ...l(f, k, W, p), guess: { ...gL } }); setA(p, 'l', a); gL = a.guess; err.push(a.err); }
    if (post) p = post(p, f, k) || p;
    out.push(K.strip(p));
  }
  const worst = { grip: +err.reduce((m, e) => Math.max(m, e.grip || 0), 0).toFixed(2), elbow: +err.reduce((m, e) => Math.max(m, e.elbow || 0), 0).toFixed(2) };
  if (worst.grip > 1.5) console.error(`WARN grip target missed by ${worst.grip} cm`);
  return { keys: out, worst: JSON.stringify(worst), errs: err };
}
// run: assemble + check. The measure range is fitted around the authored peak (+-pad) and written back to the meta file.
function run(meta, contacts, ks, props, opt = {}) {
  const ex = K.assemble(meta, contacts, ks, props, { linear: true, back: opt.back || null });
  if (opt.kf) ex.keyframes = opt.kf(ex);
  const pk = require('./b6-08').measurePeak(ex), pad = opt.pad ?? 6, m = ex.checks.measure;
  if (pk != null) {
    m.min = Math.max(0, Math.floor(pk - pad)); m.max = Math.ceil(pk + pad);
    const fs = require('fs'), path = require('path'), f = path.join(__dirname, `../meta/${meta.exercise.id}.json`), mj = JSON.parse(fs.readFileSync(f, 'utf8'));
    mj.checks.measure = { ...m }; fs.writeFileSync(f, JSON.stringify(require('../clean-meta')(mj), null, 1));
  }
  const rep = K.check(meta.exercise.id, ex, opt);
  return { ex, rep };
}
const slerpDir = (a, b, k) => { a = V.norm(a); b = V.norm(b); const w = Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))); if (w < 1e-4) return a; return V.add(V.scale(a, Math.sin((1 - k) * w) / Math.sin(w)), V.scale(b, Math.sin(k * w) / Math.sin(w))); };
const perpTo = (v, d) => { d = V.norm(d); return V.norm(V.sub(v, V.scale(d, V.dot(v, d)))); };
// elbow-to-grip-point distance with the arm straight (for forearm sweeps about a fixed elbow)
const GRIP_LEN = (() => { const p = L.POSES.standing().pose; delete p.ik; p.ch.elbow_r = { flex: 0 }; p.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; const W = L.fk(p); return V.len(V.sub(EQ.gripPoint(W, 'r').p, W.elbow_r.p)); })();

/* ---------------- bases ---------------- */
const standing = (o) => F.standing(o);
const hinge = (o) => F.hinge(o);
function kneeling(o = {}) { const P = require('./b5-cablepush'); return P.tallKneel({ width: 11, toePitch: 80, ...o }); }
function kneelLean(kn, lean, spine) { const X = require('./b6-08'); return X.kneelLean(kn, lean, spine ? { spine } : {}); }
function halfKneel(o = {}) { const K3 = require('./b4-shoulders3'); return K3.halfKneel({ down: 'r', ...o }); }
// keep the pelvis (mid-hip) where it is while the root pitches (half kneeling / standing lean changes), refit planted legs
function pitchAboutHips(base, pitch, contacts, spine) {
  let p = clone(base.pose || base);
  const W0 = L.fk(p, contacts), hm0 = V.scale(V.add(W0.hip_r.p, W0.hip_l.p), 0.5);
  p.root.rot = { ...(p.root.rot || {}), pitch };
  if (spine) for (const j in spine) p.ch[j] = { ...p.ch[j], ...spine[j] };
  const W1 = L.fk(p, contacts), hm1 = V.scale(V.add(W1.hip_r.p, W1.hip_l.p), 0.5);
  p.root.pos = V.add(p.root.pos, V.sub(hm0, hm1)).map((v) => +v.toFixed(2));
  for (const c of contacts) if (p.ik && p.ik[c.id]) { const s = c.id.slice(-1); p = H.fitLeg(p, s, c, p.ik[c.id].target); }
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in p.ch[j] || {}) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  return p;
}
const zero = () => ({ rot: 0, flex: 0, latFlex: 0 });
function lowest(W) { return L.shapeMinY(W).y; }
const ground = (p, contacts) => { const q = clone(p); q.root.pos[1] = r1(q.root.pos[1] - lowest(L.fk(q, contacts))); return q; };
const mat = (x = 0, z = 0, size = [190, 0.6, 70]) => ({ id: 'mat', kind: 'mat', center: [x, 0, z], size });

/* ---------------- band props ---------------- */
const BAND_COLOR = '#d9534f';
// band loop body-mounted between two joints (knees or ankles): the gear-pack band loop
const loopBand = (where = 'knees', id = 'band') => require('./gear-attach').bandLoop({ where, id });

/* ---------------- text helpers ---------------- */
const deg = (v) => `≈${Math.round(v)}°`;
const elbowAng = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const trunkFwd = (W) => { const t = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(t[0], t[1]) / R.DEG; };
const chestYaw = (W) => Math.atan2(W.shoulder_r.p[0] - W.shoulder_l.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / R.DEG; // + right shoulder forward
const armDir = (plane, elev) => { const e = elev * R.DEG, pl = plane * R.DEG; return [Math.sin(e) * Math.sin(pl), -Math.cos(e), Math.sin(e) * Math.cos(pl)]; };
const lerpV = (a, b, k) => V.add(V.scale(a, 1 - k), V.scale(b, k));
const grip = (W, s = 'r') => EQ.gripPoint(W, s).p;
function fail(id, m) { console.error(`FAIL ${id}: ${m}`); process.exitCode = 1; }

module.exports = { L, V, R, r1, clone, H, EQ, C, K, F, mz, ease, mirrorPose, arm, setA, copyArm, keys, run, standing, hinge, kneeling, kneelLean, halfKneel, pitchAboutHips, zero, lowest, ground, mat, BAND_COLOR, loopBand, deg, elbowAng, trunkFwd, chestYaw, armDir, lerpV, grip, fail, slerpDir, perpTo, GRIP_LEN };

/* ---------------- standing one-arm twisting row / pull ---------------- */
// Standing (planted feet), the pelvis yawing a little and the ribs rotating (spine split) from rot0 to rot1 (deg, + =
// right shoulder back) while the right hand moves its D-handle from reaching toward the pulley (G0, at reach) to g1(W1)
// (finish target given the finish pose). The left hand rests on the hip. opt: { meta, anchor(S0) -> pulley, g1(W1),
// elbow0, elbow1 (unit dirs or null), palm0, palm1, rot0, rot1, yaw (pelvis share), lean, knee, stance, flex0, guess,
// tower offset, N }.
function twistRow(meta, o) {
  const st = standing({ stance: o.stance ?? 15, knee: o.knee ?? 14, lean: o.lean ?? 6 }), contacts = st.contacts;
  const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
  const baseAt = (k) => {
    let p = clone(st.pose); const th = o.rot0 + (o.rot1 - o.rot0) * k, yaw = th * (o.yaw ?? 0.25), sp = th - yaw;
    p.root.rot = { ...(p.root.rot || {}), yaw: r1(-yaw) };
    for (const j of Object.keys(SPLIT)) p.ch[j] = { ...(p.ch[j] || zero()), rot: r1(sp * SPLIT[j]) };
    p.ch.neck_c7 = { rot: r1(-th * 0.3), flex: 0 }; p.ch.head_c1 = { rot: r1(-th * 0.3), flex: o.head ?? 0 };
    p.ch.sc_r = { protract: r1(14 - 28 * k), elevate: r1(o.scUp ? o.scUp * (1 - k) : 0) }; p.ch.sc_l = { protract: 2, elevate: 2 };
    for (const c of contacts) { const s = c.id.slice(-1); p = H.fitLeg(p, s, c, p.ik[c.id].target, { rot: -8 }); }
    for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in p.ch[j] || {}) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
    return p;
  };
  const W0 = L.fk(baseAt(0), contacts), W1 = L.fk(baseAt(1), contacts), S0 = W0.shoulder_r.p;
  const anchor = o.anchor(S0).map(r1), REACH = L.reach(o.flex0 ?? 12) + 6;
  const G0 = V.add(S0, V.scale(V.norm(V.sub(anchor, S0)), REACH)), G1 = o.g1(W1);
  const LH = (() => { const B = require('./b5-cablepull'); return (p) => { const q = B.leftHandOnHip(p); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) p.ch[j] = clone(q.ch[j]); return p; }; })();
  const e0 = o.elbow0 || V.norm(V.sub(G0, S0));
  const { keys: ks, worst } = keys({
    N: o.N ?? 8, base: (f, k) => baseAt(k), contacts, gR: o.guess || { plane: 85, elev: 80, axial: -60, pron: 100, flex: 15 },
    r: (f, k, W) => ({ grip: lerpV(G0, G1, k), elbow: o.elbow1 ? V.add(W.shoulder_r.p, V.scale(V.norm(lerpV(e0, o.elbow1, k)), L.UA)) : null, wElbow: 0.3 + 0.6 * k, palm: V.norm(lerpV(o.palm0, o.palm1, k)), wPalm: 1.5 }),
    post: o.leftArm === false ? null : (p) => LH(p),
  });
  const props = [K.tower(anchor, o.towerOffset || [10, 0]), K.handle(anchor, 'r')];
  const res = run(meta, contacts, ks, props, { minLine: o.minLine ?? 1, items: [K.handleClear('r')] });
  const Wa = L.fk(ks[0], contacts), Wb = L.fk(ks[ks.length - 1], contacts);
  return { ...res, keys: ks, worst, anchor, Wa, Wb, contacts };
}
module.exports.twistRow = twistRow;

/* ---------------- lying on the mat (supine / prone) with a band loop ---------------- */
// Arms resting on the floor beside the body (supine: the shoulder plane goes negative toward the mat), fixed channels
// found by a scan so the upper arm, forearm and hand rest about 1 cm off the mat.
function armsOnFloor(p, { plane = -37, elev = 21 } = {}) {
  p.ch.shoulder_r = { plane, elev, axial: 0 }; p.ch.elbow_r = { flex: 8 }; p.ch.wrist_r = { pron: 0, flex: 0, dev: 0 };
  return copyArm(p, 'r', 'l');
}
// Supine hook lying: pelvis and back on the mat, feet flat (ankles at kneeX ahead of the hips), knees bent. Returns the
// pose (legs by FK, symmetric) and the ankle targets.
function supineHook({ footX = 44, half = 11 } = {}) {
  const CG = require('./b4-calvesglutes');
  let p = L.POSES.supine({ kneeFlex: 90 }).pose;
  p.ch.neck_c7 = { rot: 0, flex: 4 }; p.ch.head_c1 = { rot: 0, flex: 4 };
  p = ground(p);
  const W = L.fk(p), A = [r1(W.hip_r.p[0] + footX), L.ANKLE_H + 0.4, half];
  p = CG.legTo(p, 'r', { ankle: A, rotRef: 0, wRot: 0.1 }); delete p.__cost;
  // flat foot: ankle dorsiflexion so the sole is level (toe and heel at the same height)
  const flat = (q) => { const Wq = L.fk(q); return Wq.toe_r.p[1] - (Wq.ankle_r.p[1] - L.ANKLE_H + 1.2); };
  let lo = -40, hi = 35; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, q = clone(p); q.ch.ankle_r = { dorsi: m }; if (flat(q) > 0) hi = m; else lo = m; }
  p.ch.ankle_r = { dorsi: r1((lo + hi) / 2) };
  for (const j of ['hip', 'knee', 'ankle']) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]);
  p = armsOnFloor(ground(p));
  return { pose: p, ankleR: A };
}
// Rotate a leg's knee about the hip-ankle axis by `deg` outward (feet stay), legTo refit; mirrored to the left leg.
function kneesOpen(p, A, deg) {
  const CG = require('./b4-calvesglutes'), Q = L.Q;
  if (Math.abs(deg) < 0.01) return clone(p);
  const W = L.fk(p), ax = V.norm(V.sub(A, W.hip_r.p)), out = (q) => q[2];
  let kn = V.add(W.hip_r.p, Q.rot(Q.axis(ax, deg), V.sub(W.knee_r.p, W.hip_r.p)));
  if (out(kn) < W.knee_r.p[2]) kn = V.add(W.hip_r.p, Q.rot(Q.axis(ax, -deg), V.sub(W.knee_r.p, W.hip_r.p)));
  let q = CG.legTo(p, 'r', { knee: kn, ankle: A }); delete q.__cost;
  for (const j of ['hip', 'knee']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  return q;
}
module.exports = Object.assign(module.exports, { armsOnFloor, supineHook, kneesOpen });
