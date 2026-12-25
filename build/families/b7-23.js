// Batch 7 package b7-23 (mostly body-weight back and shoulder-blade work). Shared helpers for the b7-23 authors:
//   meta(spec)          full build/meta/<id>.json from a compact spec (g3-meta.js build), movement reference reference filled in
//   dirB(e, pl)         unit direction in the trunk frame: e = degrees from straight down the trunk (toward the feet),
//                       pl = 0 out to the side, 90 forward out of the chest, -90 back; the trunk frame is the spine_t6
//                       frame (x out of the chest, y up the spine, z to the right), so the same numbers work standing,
//                       seated, prone, supine or on a bench
//   armKey(pose, k)     right arm onto an upper-arm and forearm direction (k.up = [e, pl], k.fore = [e, pl]) with palm /
//                       thumb wishes in the trunk frame (b3-shoulders.js solveArm); the left arm is the mirror image
//   drill(meta, spec)   open-chain arm drill: a body (standing, seated, prone, supine) plus arm keys in a timeline; checks
//                       floor, planted contacts, still joints and joint limits; asymmetric keys {r, l} are allowed
const fs = require('fs');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const G3M = require('./g3-meta');
const F3 = require('./b3-shoulders');
const H = require('./hips');
const CA = require('./core-a');
const P = require('./prone');

const D2R = Math.PI / 180;
const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const REF = {
  'bent-over-shoulder-pendulum': [24723, 'Bent Over Shoulder Pendulum'], 'inverted-row-under-table': [19373, 'Inverted Row under Table'],
  'lying-prone-y-to-t-to-w': [19506, 'Lying Prone Y to T to W'], 'standing-archer-alternate-arm-row': [21225, 'Standing Archer Alternate Arm Row'],
  'standing-isometric-shoulder-external-rotation-with-towel': [25413, 'Standing Isometric Shoulder External Rotation with Towel'],
  'stationary-arms-throw': [21238, 'Stationary Arms Throw'], '45-degrees-back-extension-scapula-adduction': [20046, '45 degrees Back Extension Scapula Adduction'],
  'around-the-world-lying-on-floor': [19149, 'Around the World Lying on Floor'], 'chest-pull-back': [13828, 'Chest Pull Back'], 'floor-w-raise': [25130, 'Floor W Raise'],
  headbanger: [23444, 'Headbanger'], 'inverted-legs-elevated-close-grip-row': [22974, 'Inverted Legs Elevated Close grip Row'],
  'kneeling-elbow-mobilisation': [20574, 'Kneeling Elbow Mobilisation'], 'l-sit-rope-climb': [23439, 'L-Sit Rope Climb'], 'lying-floor-slide': [18019, 'Lying Floor Slide'],
  'lying-upper-body-superman-row': [21239, 'Lying Upper Body Superman Row'], 'negative-push-up': [17498, 'Negative Push-up'],
  'parallel-bars-bent-knee-inverted-row': [18137, 'Parallel Bars Bent Knee Inverted Row'], 'prone-y-raise': [15723, 'Prone Y Raise'],
  'seated-back-press': [20125, 'Seated Back Press'], 'seated-internal-and-external-shoulder-rotation': [20122, 'Seated Internal and External Shoulder Rotation'],
  'seated-open-wings': [20126, 'Seated Open Wings'], 'seated-overhead-reach-press': [20127, 'Seated Overhead Reach Press'],
};
// spec as g3-meta.js build() without `ref`; writes build/meta/<id>.json and returns the meta object
function meta(spec) {
  const [num, title] = REF[spec.id];
  const s = Object.assign({ difficulty: 'Beginner', equipment: ['Body weight'], camera: 'threeQuarter' }, spec, { ref: [String(num), '', title, false] });
  const m = G3M.write(s);

  if (spec.props) m.props = spec.props;
  fs.writeFileSync(require('path').join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

const dirB = (e, pl) => { const a = e * D2R, b = pl * D2R; return [Math.sin(a) * Math.sin(b), -Math.cos(a), Math.sin(a) * Math.cos(b)]; };
const frame = (W) => (v) => Q.rot(W.spine_t6.q, v);
// k: { up: [e, pl], fore: [e, pl], palm?: trunk vector, thumb?: trunk vector, sc?: {protract, elevate}, guess? }
function armKey(pose, k, contacts) {
  const p = clone(pose);
  if (k.sc) { p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc); }
  const W = L.fk(p, contacts), T = frame(W), S = W.shoulder_r.p;
  // k.upWorld / k.foreWorld: directions given in world space instead of the trunk frame
  const u = V.norm(k.upWorld || T(dirB(...k.up)));
  const E = V.add(S, V.scale(u, L.UA - 0.05));
  // k.wristAt: wrist target as a trunk-frame offset from the head joint (head_c1) instead of a forearm direction
  const Wt = k.wristAt ? V.add(W.head_c1.p, T(k.wristAt)) : V.add(E, V.scale(V.norm(k.foreWorld || T(dirB(...k.fore))), L.FA - 0.3));
  const q = F3.solveArm(p, { wrist: Wt, elbow: E, wElbow: k.wElbow ?? 1, palm: k.palm ? T(k.palm) : undefined, thumb: k.thumb ? T(k.thumb) : undefined, wPalm: k.wPalm ?? 4, wThumb: k.wThumb ?? 3, guess: k.guess || { plane: 30, elev: 60, axial: 0, flex: 30, pron: 90 } });
  return q;
}
const ARMCH = ['shoulder', 'elbow', 'wrist'];
function copyRtoL(dst, src) { for (const j of ARMCH) dst.ch[`${j}_l`] = clone(src.ch[`${j}_r`]); dst.ch.sc_l = clone(src.ch.sc_r); return dst; }
const lowArm = (W, s = 'r') => Math.min(...[`upperarm_${s}`, `forearm_${s}`, `hand_${s}`, `thumb_${s}`].map((id) => P.bottomOf(W, id)));
// bisection on x in [lo, hi] for fn(x) = target (fn monotonic)
function solve1(fn, lo, hi, target, n = 32) {
  const s = Math.sign(fn(hi) - fn(lo));
  for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if ((fn(m) - target) * s < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// spec: { base: pose, contacts, props, keys: { name: k | {r: k, l: k} | (base) => pose }, body?: (p, name) => void,
//   seq: [[t, name]...], planted: [], still: [], measure: {name, min, max} | 'auto', jumpMax }
function drill(m, spec) {
  const id = m.exercise.id, contacts = spec.contacts || [];
  const poses = {}, err = {};
  let g = spec.guess || null;
  for (const [name, k] of Object.entries(spec.keys)) {
    let b = clone(spec.base);
    if (spec.body) spec.body(b, name);
    if (k.body) k.body(b);
    let q;
    if (typeof k === 'function') q = k(b);
    else if (k.r) {
      const qr = armKey(b, Object.assign({ guess: k.r.guess || g }, k.r), contacts), ql = armKey(b, Object.assign({ guess: k.l.guess || g }, k.l), contacts);
      q = clone(qr); copyRtoL(q, ql); err[name] = Math.max(qr.__err.wrist, ql.__err.wrist, k.r.wristAt ? 0 : qr.__err.elbow, k.l.wristAt ? 0 : ql.__err.elbow);
    } else {
      q = armKey(b, Object.assign({ guess: k.guess || g }, k), contacts); err[name] = Math.max(q.__err.wrist, k.wristAt ? 0 : q.__err.elbow); g = F3.armGuess(q);
      copyRtoL(q, q);
    }
    delete q.__err; delete q.__cost;
    for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(q.ch[j][c]);
    poses[name] = q;
  }
  // unwrap the free angle channels toward the previous key in the sequence so keys interpolate the short way
  const order = []; for (const [, n] of spec.seq) if (!order.includes(n)) order.push(n);
  for (let i = 1; i < order.length; i++) { const q = poses[order[i]], pv = poses[order[i - 1]]; for (const [j, c] of [['shoulder_r', 'axial'], ['shoulder_l', 'axial'], ['wrist_r', 'pron'], ['wrist_l', 'pron'], ['shoulder_r', 'plane'], ['shoulder_l', 'plane']]) if (q.ch[j] && pv.ch[j]) { const v = q.ch[j][c], rr = pv.ch[j][c]; if (c !== 'plane') q.ch[j][c] = r1(v + 360 * Math.round((rr - v) / 360)); } }
  const keyframes = spec.seq.map(([t, pose]) => ({ t, pose }));
  const ex = H.module_(m, contacts, poses, keyframes);
  if (spec.props) ex.props = spec.props;
  if (spec.planted) ex.checks.plantedContacts = spec.planted;
  if (spec.still) ex.checks.stillJoints = spec.still;
  const rep = CA.scan(ex, spec.probe || {});
  if (spec.measure === 'auto' || !spec.measure) {
    // trunk flexion of the body (constant in these drills): a tight band around the start value
    const W0 = L.fk(poses[spec.seq[0][1]], contacts), tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
    ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 4), max: Math.ceil(tf + 4) };
  } else ex.checks.measure = spec.measure;
  // big frame-to-frame channel jumps (branch flips)
  const tl = R.buildTimeline(ex); let prev = null, jump = { v: 0 };
  for (let i = 0; i <= 600; i++) { const t = (i / 600) * ex.timeline.duration, pz = tl.pose(t); const cc = {}; for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l']) for (const c in pz.ch[j] || {}) cc[`${j}.${c}`] = pz.ch[j][c]; if (prev) for (const k in cc) { const d = Math.abs(cc[k] - prev[k]); if (d > jump.v) jump = { v: +d.toFixed(1), k, t: +t.toFixed(2) }; } prev = cc; }
  rep.jump = jump; rep.err = err;
  const bad = [];
  if (Math.max(0, ...Object.values(err)) > 1.5) bad.push(`arm targets missed ${JSON.stringify(err)}`);
  if (jump.v > (spec.jumpMax ?? 6)) bad.push(`channel jump ${JSON.stringify(jump)}`);
  CA.guard(id, rep, bad.concat(spec.extra ? spec.extra(ex, rep) : []));
  return { ex, poses, rep };
}
const write = (ex, label) => { const f = L.write(ex); console.log(`${label || ex.exercise.name}: wrote ${f}`); return f; };
const setKin = (ex) => H.setKin(ex);

/* ---------------- bodies ---------------- */
// standing tall, both feet planted (b6-18 standing)
function standing(o = {}) { const B = require('./b6-18'); const S = B.standing(Object.assign({ stance: 10, toeOut: 6, knee: 3 }, o)); return { pose: S.pose, contacts: S.contacts, planted: ['leg_r', 'leg_l'] }; }
// seated tall on the end of a flat bench, feet flat (b4-shoulders3 seatedFlat)
function seated(o = {}) { const K = require('./b4-shoulders3'); const b = K.seatedFlat(Object.assign({ seatH: 45, stance: 16, hipFlex: 88, footAhead: 3 }, o)); const p = clone(b.pose); p.ch.neck_c7 = { rot: 0, flex: 2 }; p.ch.head_c1 = { rot: 0, flex: 0 }; return { pose: p, contacts: b.contacts, props: [b.bench.prop], planted: ['leg_r', 'leg_l'] }; }
// prone on a mat, chest and pelvis down (b6-16 proneLie)
function prone(o = {}) { const B = require('./b6-16'); return { pose: B.proneLie(Object.assign({ neck: -10 }, o)), contacts: [], props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }] }; }

module.exports = { meta, REF, NOTE, dirB, frame, armKey, copyRtoL, lowArm, solve1, drill, write, setKin, standing, seated, prone, D2R };

// prone / supine arm key fitted to a height: kFn(pl) -> key; pl is bisected in [lo, hi] so that the lowest arm part
// ('arm') or the hand ('hand') sits `target` cm above the mat
function fitPl(base, kFn, target, { part = 'arm', lo = -50, hi = 50, contacts = [] } = {}) {
  const h = (pl) => { const W = L.fk(armKey(base, kFn(pl), contacts), contacts); return part === 'arm' ? lowArm(W) : P.bottomOf(W, 'hand_r'); };
  return r1(solve1(h, lo, hi, target, 18));
}
module.exports.fitPl = fitPl;
