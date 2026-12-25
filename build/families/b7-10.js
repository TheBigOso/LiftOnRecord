// Batch 7 package b7-10 helpers: kettlebell holds for lower-body and core work, built on the existing families without
// changing them.
//   rackBoth(p) / rackRight(p, left)   kettlebells racked on the forearm (grip 'rack'), solved once and applied as fixed
//                                      arm channels so the bells ride with the trunk (b4-squats2 rackArms, as the
//                                      kettlebell double push press)
//   goblet(p)                          one kettlebell held by the horns in front of the chest: both palms on the horns, the
//                                      bell hanging below the handle against the sternum. The player draws a two-hand bell
//                                      past the knuckles, so a horns grip (fists upright) is drawn as a body-mounted bell
//                                      between the two fingertips (attach joint handtip_r with handtip_l) with a rig-space
//                                      offset that puts the handle between the palms.
//   hangRight(p, left)                 right arm long at the side holding a kettlebell (neutral grip), left free or on the hip
//   kbClear(W, ...)                    bell clearance for these holds; scan / gate from b6-12
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const EQ = require('./equip');
const K = require('./b4-squats2');
const B3 = require('./b3-legs');
const X = require('./b6-12');
const H = require('./hips');

const KB = EQ.KB;
const NOTE = X.NOTE;
const ARM_J = ['sc', 'shoulder', 'elbow', 'wrist'];
const copyArm = (from, to, side) => { for (const j of ARM_J) if (from.ch[`${j}_${side}`]) to.ch[`${j}_${side}`] = clone(from.ch[`${j}_${side}`]); return to; };
const armsOf = (p) => { const o = {}; for (const s of ['r', 'l']) for (const j of ARM_J) if (p.ch[`${j}_${s}`]) o[`${j}_${s}`] = clone(p.ch[`${j}_${s}`]); return o; };
const withArms = (p, arms) => { const q = clone(p); for (const k in arms) q.ch[k] = clone(arms[k]); delete q.__err; delete q.__armCost; return q; };

/* ---------------- props ---------------- */
const kbHand = (side, id) => ({ id: id || `kb${side.toUpperCase()}`, kind: 'kettlebell', size: [KB.width, KB.bell, KB.bell], attach: { joint: `wrist_${side}`, grip: 'handle' } });
const kbRack = (side, id) => ({ id: id || `kb${side.toUpperCase()}`, kind: 'kettlebell', size: [KB.width, KB.bell, KB.bell], attach: { joint: `wrist_${side}`, grip: 'rack' } });
const kbTwo = (id = 'kb') => ({ id, kind: 'kettlebell', size: [KB.width, KB.bell, KB.bell], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } });
// horns grip: body-mounted between the fingertips; offset (rig space, cm) from their midpoint to the handle
const GOBLET_OFF = [-2, -11, 0];
const kbGoblet = (off = GOBLET_OFF, id = 'kb') => ({ id, kind: 'kettlebell', size: [KB.width, KB.bell, KB.bell], attach: { joint: 'handtip_r', with: 'handtip_l', offset: off.slice() } });
// bell centre / radius of the goblet bell (as the player places it: midpoint + offset, bell 6 + 0.42 D below the handle)
function gobletBell(W, off = GOBLET_OFF) {
  const h = V.add(V.scale(V.add(W.handtip_r.p, W.handtip_l.p), 0.5), off);
  return { handle: h, c: V.add(h, [0, -(6 + KB.bell * 0.42), 0]), r: (KB.bell / 2) * 0.96 };
}
const shapeIds = rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
function sphereClear(W, c, r, skip) { let best = { d: 1e9 }; for (const id of shapeIds) { if (skip && skip.test(id)) continue; const d = EQ.pointShape(W, c, id) - r; if (d < best.d) best = { d: +d.toFixed(2), id }; } return best; }

/* ---------------- holds ---------------- */
// kettlebell rack (right arm, trunk frame from the shoulder [fwd, up, out]), as the kettlebell double push press
const KB_RACK = { wrist: [13, -9, 3], elbow: [7, -27, 4], palm: [0.15, 0, -1], wristFlex: -8, wristDev: 0, sc: { protract: 6, elevate: 6 }, level: 1 };
function rackSolve(p, opt = {}) { const q = K.rackArms(p, Object.assign({}, KB_RACK, opt)); const err = q.__err; delete q.__err; return { q, err }; }
// Both racked: solve on the given reference pose, return an arms function applying the same channels
function rackBoth(ref, opt) { const { q, err } = rackSolve(ref, opt); const arms = armsOf(q); return { arms, err, apply: (p) => withArms(p, arms) }; }
// Right racked, left on the hip (lunge.js / hips.js handsOnHips) or reaching out to the side ('out')
function rackRight(ref, { left = 'hip', opt } = {}) {
  const { q, err } = rackSolve(ref, opt);
  const hip = H.handsOnHips(clone(ref));
  const arms = armsOf(q); for (const j of ARM_J) arms[`${j}_l`] = clone(hip.ch[`${j}_l`]);
  return { arms, err, apply: (p) => withArms(p, arms) };
}
// Goblet (horns): right wrist at `at` in the spine_t6 frame [fwd, up, out], palm facing in, fingers up and a little forward,
// elbow down under the hand; mirrored. Solved once on `ref`; the bell rides with the trunk.
function goblet(ref, { at = [25, 9, 8.5], fingers = [0.3, 1, 0], elbow = [12, -11, 15], sc = { protract: 8, elevate: 4 } } = {}) {
  const p = clone(ref); p.ch.sc_r = clone(sc); p.ch.sc_l = clone(sc);
  const W0 = L.fk(p), T = W0.spine_t6, tgt = V.add(T.p, Q.rot(T.q, at)), el = V.add(T.p, Q.rot(T.q, elbow));
  const fd = V.norm(Q.rot(T.q, fingers)), palm = V.norm(Q.rot(T.q, [0, 0, -1]));
  const paths = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'];
  const lim = { 'ch.shoulder_r.elev': [3, 200], 'ch.elbow_r.flex': [0, 148], 'ch.wrist_r.flex': [-70, 70], 'ch.wrist_r.dev': [-18, 30], 'ch.shoulder_r.plane': [-55, 135] };
  const objs = [L.obj.at('wrist_r', tgt, 3), L.obj.at('elbow_r', el, 0.5),
    (W) => V.sub(Q.rot(W.wrist_r.q, [0, -1, 0]), fd).map((v) => v * 4), (W) => V.sub(Q.rot(W.wrist_r.q, [1, 0, 0]), palm).map((v) => v * 4),
    (W, q) => paths.map((pp) => { const l = lim[pp], v = L.getPath(q, pp) ?? 0; return l ? (Math.max(0, l[0] - v) + Math.max(0, v - l[1])) * 4 : 0; }),
    L.obj.reg('ch.wrist_r.dev', 0, 0.02), L.obj.reg('ch.wrist_r.flex', 0, 0.01)];
  let best = null;
  for (const g of [[60, 30, 0, 130, 0, 0, 0], [80, 20, 60, 140, 30, 0, 0], [40, 40, -40, 130, 90, 0, 0], [70, 25, 30, 135, 60, -20, 0], [30, 20, -70, 140, 0, 0, 0]]) {
    const q0 = clone(p); paths.forEach((pp, i) => L.setPathV(q0, pp, g[i]));
    const r = L.solvePose(q0, paths, objs, { iters: 500 }); if (!best || r.cost < best.cost) best = r;
  }
  const q = best.pose;
  for (const pp of ['ch.shoulder_r.plane', 'ch.shoulder_r.axial', 'ch.wrist_r.pron']) L.setPathV(q, pp, r1(L.wrap(L.getPath(q, pp))));
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  const W = L.fk(q), arms = armsOf(q);
  return { arms, cost: +best.cost.toFixed(3), err: +V.len(V.sub(W.wrist_r.p, tgt)).toFixed(2), apply: (pp) => withArms(pp, arms) };
}
// Right arm long at the side with a kettlebell (neutral grip, bell beside the thigh), left: 'hip' (hand on the hip),
// 'hang' (mirrored, empty) or 'out' (reaching out to the side for balance)
function hangRight(ref, { left = 'hip', out = 9, fwd = 1, elbow = 6 } = {}) {
  const q = B3.armsHang(clone(ref), { out, fwd, elbow }); delete q.__armCost;
  const arms = armsOf(q);
  if (left === 'hip') { const hip = H.handsOnHips(clone(ref)); for (const j of ARM_J) arms[`${j}_l`] = clone(hip.ch[`${j}_l`]); }
  return { arms, apply: (p) => withArms(p, arms) };
}

// Both hands on one kettlebell handle at the midline (two-hand kettlebell, grip 'handle'): the right grip point at
// centre + (0, 0, w/2), palm facing in (-Z), fingers along `fingers` (the bell is drawn past the knuckles); left mirrored.
// centre must lie on the midline (z = 0). state.guess carries the branch between keys.
const GBARS = require('./gear-bars');
function twoHands(p, centre, { w = 12, fingers = [0, 1, 0], elbow = null, wF = 1.5, state = {}, contacts = null, extra = [] } = {}) {
  const g = [centre[0], centre[1], w / 2], fd = V.norm(fingers);
  const q = GBARS.armTo(p, g, { grip: 'handle', palm: [0, 0, -1], wDir: 1, elbow, guesses: state.guess ? [state.guess] : (state.seeds || undefined),
    extra: [(W) => V.sub(Q.rot(W.wrist_r.q, [0, -1, 0]), fd).map((v) => v * wF), ...extra], mirror: true, contacts });
  state.err = Math.max(state.err || 0, q.__err); state.guess = GBARS.guessOf(q); delete q.__err; delete q.__cost;
  return q;
}

// Both hands on one kettlebell handle anywhere: right grip at c + ax * w/2, left at c - ax * w/2, palms facing each other
// along the handle, fingers along `fingers`. Each arm solved on its own (left as the right arm of the mirrored pose).
function twoHandsAt(p, c, ax, { w = 12, fingers = [0, -1, 0], wF = 1.5, state = {}, elbowFlex = null, overhand = false } = {}) {
  const a = V.norm(ax), fd = V.norm(fingers);
  const solve = (pose, g, palm, fdir, st) => {
    const q = GBARS.armTo(pose, g, { grip: 'handle', ...(overhand ? { axis: palm } : { palm }), wDir: 1, guesses: st.guess ? [st.guess] : undefined,
      extra: [(W) => V.sub(Q.rot(W.wrist_r.q, [0, -1, 0]), fdir).map((v) => v * wF), ...(elbowFlex != null ? [(W, qq) => [(qq.ch.elbow_r.flex - elbowFlex) * 0.4]] : [])] });
    if (st.guess) { const near = (v, ref) => r1(v + 360 * Math.round((ref - v) / 360)); q.ch.shoulder_r.plane = near(q.ch.shoulder_r.plane, st.guess[0]); q.ch.shoulder_r.axial = near(q.ch.shoulder_r.axial, st.guess[2]); q.ch.wrist_r.pron = near(q.ch.wrist_r.pron, st.guess[4]); }
    st.err = q.__err; st.guess = GBARS.guessOf(q); delete q.__err; delete q.__cost; return q;
  };
  state.r = state.r || {}; state.l = state.l || {};
  const qr = solve(p, V.add(c, V.scale(a, w / 2)), V.scale(a, -1), fd, state.r);
  const m = X.mirror(p), mz = (v) => [v[0], v[1], -v[2]];
  const ql = solve(m, mz(V.sub(c, V.scale(a, w / 2))), mz(a), mz(fd), state.l);
  const out = clone(qr); for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(ql.ch[`${j}_r`]);
  state.err = Math.max(state.err || 0, state.r.err, state.l.err);
  return out;
}

/* ---------------- checks ---------------- */
// Bell positions for a hold: { type: 'goblet' | 'rack' | 'handle' | 'two', side, off }
function bellOf(W, h) {
  if (h.type === 'goblet') return gobletBell(W, h.off || GOBLET_OFF);
  if (h.type === 'two') return EQ.kettlebellAt(W, 'r', { two: true });
  return EQ.kettlebellAt(W, h.side || 'r', { grip: h.type === 'rack' ? 'rack' : 'handle' });
}
// Whole-loop scan: body floor, each bell's floor height and clearance from the body (holding hands and forearms skipped,
// h.skip widens it), channel jumps and stored-channel joint limits.
function holdScan(ex, holds = [], { n = 600 } = {}) {
  const tl = R.buildTimeline(ex), D = ex.timeline.duration, out = { floor: 1e9, bells: holds.map(() => ({ floor: 1e9, body: { d: 1e9 } })), jump: { v: 0 } };
  let prev = null;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * D, pz = tl.pose(t), W = R.evalPose(rig, pz, ex.contacts);
    const f = L.shapeMinY(W); if (f.y < out.floor) { out.floor = +f.y.toFixed(2); out.floorAt = [f.id, +t.toFixed(2)]; }
    holds.forEach((h, k) => {
      const b = bellOf(W, h), o = out.bells[k];
      o.floor = Math.min(o.floor, +(b.c[1] - b.r).toFixed(2));
      const sk = h.skip || (h.type === 'goblet' || h.type === 'two' ? /^(hand|thumb|forearm)_/ : new RegExp(`^(hand|thumb|forearm)_${h.side || 'r'}$`));
      const c = sphereClear(W, b.c, b.r, sk); if (c.d < o.body.d) o.body = { d: c.d, id: c.id, t: +t.toFixed(2) };
    });
    const cc = X.CH(pz);
    if (prev) for (const k in cc) { const d = Math.abs(cc[k] - (prev[k] ?? cc[k])); if (d > out.jump.v) out.jump = { v: +d.toFixed(2), k, t: +t.toFixed(2) }; }
    prev = cc;
  }
  out.limits = X.limits(ex.poses);
  return out;
}
// Fail the author on floor, bells into the floor or body, joint limits, channel jumps, slides, and a peak measure outside
// the stored range
function gate(name, scan, { slide = 0, minBell = -0.5, maxJump = 8, peak = null, extra = [] } = {}) {
  const bad = [];
  if (scan.floor < -0.5) bad.push(`below the floor ${scan.floor} ${JSON.stringify(scan.floorAt)}`);
  scan.bells.forEach((b, i) => { if (b.floor < 0) bad.push(`bell ${i} below the floor ${b.floor}`); if (b.body.d < minBell) bad.push(`bell ${i} into the body ${JSON.stringify(b.body)}`); });
  if (scan.limits.length) bad.push(`joint limits ${scan.limits.slice(0, 5).join(', ')}`);
  if (scan.jump.v > maxJump) bad.push(`channel jump ${JSON.stringify(scan.jump)}`);
  if (slide > 0.05) bad.push(`planted contact slides ${slide}`);
  if (peak) { const [v, m] = peak; if (v < m.min || v > m.max) bad.push(`peak ${m.name} ${v} outside ${m.min}-${m.max}`); }
  for (const e of extra) if (e) bad.push(e);
  if (bad.length) { console.error(`FAIL ${name}: ${bad.join('; ')}`); process.exitCode = 1; } else console.log(`OK ${name}`);
  return bad;
}
const setKin = (ex) => (prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (!k) throw new Error(`no kinematics row ${prefix}`); k[field] = v; };
const modOf = (meta, contacts, poses, keyframes, props) => ({ schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: Object.assign(clone(meta.exercise), {}), camera: meta.camera, props: props || meta.props, contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) });
const finishRef = (ex) => { return ex; };

module.exports = { twoHandsAt, twoHands, bellOf, holdScan, gate, setKin, modOf, finishRef,  KB, NOTE, kbHand, kbRack, kbTwo, kbGoblet, GOBLET_OFF, gobletBell, sphereClear, KB_RACK, rackBoth, rackRight, goblet, hangRight, armsOf, withArms, copyArm, X, EQ, K, B3, H };
