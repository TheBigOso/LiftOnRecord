// Batch 7, package b7-29 (mostly body-weight hip work): shared helpers for the package's authors.
//  - meta(spec): build/meta/<id>.json through the g3-meta generator.
// Literature only by id from sources already in the repo.
//  - finish(ex, rep, opt): verify measure at its sampled peak, the shared guard (floor, slide, still joints, limits), write.
//  - side lying (left side down, head toward +X, front toward +Z, right side up): sideBase({ hf, kf }) solves the body
//    resting on the mat (as author-hip-abduction.js / author-band-clamshell.js) with the right hand planted in front of
//    the chest; topLeg / stacked helpers place the top (right) leg.
//  - keys(list): keyframes from [pose, t] pairs; easeKeys for eased there-and-back sweeps.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./hips');
const G = require('./g3-meta');
const GB = require('./g3-benches');
const CA = require('./core-a');
const F4 = require('./b4-calvesglutes');
const X = require('./b6-14');

const urlRef = (url) => (url.match(/\/(\d+)-/) || [])[1];
const STOP = 'Stop if sharp pain, numbness, tingling or cramping occurs.';
function meta(spec) {
  const s = Object.assign({}, spec);
  s.ref = [urlRef(spec.url), spec.url, spec.name, false];
  s.safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, spec.safety || {});
  s.safety.cautions = [STOP, ...s.safety.cautions];
  const m = G.write(s);
  if (spec.props) { m.props = spec.props; require('fs').writeFileSync(require('path').join(__dirname, `../meta/${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); }
  return m;
}
const MAT = (x = 0, len = 190, w = 70) => ({ id: 'mat', kind: 'mat', center: [x, 0, 0], size: [len, 0.6, w] });

function finish(ex, rep, { measure = 'hipFlexion', pad = 2, extra = [] } = {}) {
  X.wrapPoses(ex.poses);
  for (const p of Object.values(ex.poses)) { delete p.__cost; delete p.__err; delete p.__x; }
  const v = GB.setMeasure(ex, measure, pad);

  const f = L.write(ex);
  CA.guard(ex.exercise.id, rep, extra);
  const lv = X.legLimitScan ? X.legLimitScan(ex) : [];
  if (lv && lv.length) { console.error(`FAIL ${ex.exercise.id}: contact legs out of limits ${lv.slice(0, 3)}`); process.exitCode = 1; }
  console.log(`${ex.exercise.name}: wrote ${f}\n  measure ${measure} peak ${v.toFixed(1)} ${JSON.stringify(rep)}`);
  return f;
}
// keyframes from [poseName, t] pairs
const keys = (list) => list.map(([pose, t]) => ({ t: +(+t).toFixed(3), pose }));
const ease = (u) => u * u * (3 - 2 * u);

/* ---------------- side lying ---------------- */
const ROT = { yaw: -90, roll: -90 };
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
function sideBody(hf, kf, hfTop = hf, kfTop = kf) {
  return { root: { pos: [0, 20, 0], rot: { ...ROT } }, ch: {
    spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 4, latFlex: -12 }, head_c1: { rot: 0, flex: 4, latFlex: -10 },
    sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 0, elevate: 12 },
    shoulder_l: { plane: 80, elev: 168, axial: 0 }, elbow_l: { flex: 12 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
    shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
    hip_l: { flex: hf, abd: 0, rot: 0 }, knee_l: { flex: kf }, ankle_l: { dorsi: -10 },
    hip_r: { flex: hfTop, abd: 0, rot: 0 }, knee_r: { flex: kfTop }, ankle_r: { dorsi: -10 } } };
}
// Body resting on the mat on the left side: pelvis, bottom shoulder, bottom thigh and shin (rig shapes = drawn body).
function sideBase({ hf = 4, kf = 4, ankle = -10 } = {}) {
  const b = sideBody(hf, kf); b.ch.ankle_l.dorsi = ankle; b.ch.ankle_r.dorsi = ankle;
  const base = L.solvePose(b, ['root.pos.1', 'ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.hip_l.abd', 'ch.hip_l.rot'], [
    (W) => [(H.bottomOf(W, 'pelvis') - 0.6) * 3, H.bottomOf(W, 'deltoid_l') * 3, (H.bottomOf(W, 'thigh_l') - 0.3) * 2, (H.bottomOf(W, 'shank_l') - 0.4) * 2, Math.min(0, H.bottomOf(W, 'foot_l')) * 4,
      ...['ribcage', 'chest', 'abdomen', 'buttock_l', 'upperarm_l', 'hand_l', 'forearm_l', 'thigh_l', 'shank_l', 'foot_l', 'calf_l', 'quad_l', 'pelvis'].map((id) => Math.min(0, H.bottomOf(W, id) - 0.1) * 20)],
    L.obj.reg('ch.spine_l5.latFlex', 0, 0.05), L.obj.reg('ch.spine_t12.latFlex', 0, 0.05), L.obj.reg('ch.spine_t6.latFlex', 0, 0.05), L.obj.reg('ch.hip_l.rot', 0, 0.1)], { iters: 400 }).pose;
  const Wb = L.fk(base);
  const up = V.norm(V.sub(Wb.hip_r.p, Wb.hip_l.p));
  const HAND_R = [r1(Wb.spine_t12.p[0] + 6), 2.7, r1(Wb.shoulder_r.p[2] + 4)];
  const contacts = [H.handC('r', [-0.3, 1, 0.6])];
  const hand = (p0) => {
    let p = clone(p0); p.ik = Object.assign(p.ik || {}, { arm_r: { target: HAND_R.slice(), weight: 1 } });
    p = H.fitArm(p, 'r', contacts[0], HAND_R, [{ shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: -60, dev: 0 } }]); delete p.__cost;
    return p;
  };
  // top leg stacked on the bottom one (knee and ankle one limb thickness up the pelvis axis)
  const stacked = (p0 = base, gap = 0.6) => {
    const GA = require('./gear-attach');
    const K = V.add(Wb.knee_l.p, V.scale(up, 2 * GA.limbR('thigh', 1) + gap)), A = V.add(Wb.ankle_l.p, V.scale(up, 2 * GA.limbR('shank', 1) + gap));
    const q = F4.legTo(p0, 'r', { knee: K, ankle: A }); delete q.__cost; return q;
  };
  // straight top leg resting on the bottom one: adducted until the ankles are one shin thickness apart (as hip-abduction)
  const stackedStraight = (p0 = base, { flex = -4, knee = 2, dorsi = -10, dy = 7 } = {}) => {
    let a = -25, b = 10;
    const at = (m) => { const p = clone(p0); p.ch.hip_r = { flex, abd: m, rot: 0 }; p.ch.knee_r = { flex: knee }; p.ch.ankle_r = { dorsi }; return p; };
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2, W = L.fk(at(m)); if (W.ankle_r.p[1] - W.ankle_l.p[1] > dy) b = m; else a = m; }
    return at(r1((a + b) / 2));
  };
  return { base, Wb, up, HAND_R, contacts, hand, stacked, stackedStraight };
}
// clearance between the legs (b6-20 legGap)
const LEGN = (s) => [`thigh_${s}`, `shank_${s}`, `calf_${s}`, `quad_${s}`];
const legGap = (W, feet = false) => { const B = require('./b6-20'); if (feet) return B.legGap(W); const a = B.shapeGap(W, LEGN('r'), LEGN('l')), b = B.shapeGap(W, LEGN('l'), LEGN('r')); return a.d < b.d ? a : b; };
// rotate world point p about an axis through c
const rotAbout = (p, c, ax, deg) => V.add(c, Q.rot(Q.axis(V.norm(ax), deg), V.sub(p, c)));
// lerp of leg channels (side s) between two poses
function lerpLeg(a, b, s, f) {
  const p = clone(a);
  for (const j of [`hip_${s}`, `knee_${s}`, `ankle_${s}`]) for (const c in b.ch[j]) p.ch[j][c] = r1(a.ch[j][c] + (b.ch[j][c] - a.ch[j][c]) * f);
  return p;
}

/* ---------------- bear plank (hands and balls of the feet planted, knees hovering) ---------------- */
// Thighs about vertical under the hips, knees bent about KF with the knee joints KNEE_Y cm up (knees 3-5 cm off the
// floor), back flat, arms straight with the palms flat under the shoulders (planted), feet on the balls (planted, the
// world foot orientation at the solved dorsiflexion). Trunk angle chosen so a straight arm reaches the floor.
function bearBase({ KF = 95, KNEE_Y = 9.5, HZ = 17, half = 9 } = {}) {
  const bodyAt = (a) => {
    const p = { root: { pos: [0, 50, 0], rot: { pitch: r1(a - 90) } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 8 }, head_c1: { rot: 0, flex: 8 },
      sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 8, elevate: 0 }, hip_r: { flex: r1(90 - a), abd: 3, rot: 0 }, hip_l: { flex: r1(90 - a), abd: 3, rot: 0 }, knee_r: { flex: KF }, knee_l: { flex: KF },
      ankle_r: { dorsi: 10 }, ankle_l: { dorsi: 10 }, shoulder_r: { plane: 90, elev: 75, axial: 0 }, shoulder_l: { plane: 90, elev: 75, axial: 0 }, elbow_r: { flex: 6 }, elbow_l: { flex: 6 },
      wrist_r: { pron: 0, flex: -70, dev: 0 }, wrist_l: { pron: 0, flex: -70, dev: 0 } } };
    const W = L.fk(p); p.root.pos[1] = r1(p.root.pos[1] - (W.knee_r.p[1] - KNEE_Y));
    return p;
  };
  let lo = -5, hi = 45;
  for (let i = 0; i < 40; i++) { const a = (lo + hi) / 2, W = L.fk(bodyAt(a)); if (W.shoulder_r.p[1] - 2.7 > L.reach(6)) hi = a; else lo = a; }
  const A = r1((lo + hi) / 2); let p = bodyAt(A);
  let dlo = -40, dhi = 35;
  for (let i = 0; i < 40; i++) { const d = (dlo + dhi) / 2, q = clone(p); q.ch.ankle_r.dorsi = d; q.ch.ankle_l.dorsi = d; if (H.bottomOf(L.fk(q), 'foot_r') > 0.05) dlo = d; else dhi = d; }
  for (const sd of ['r', 'l']) p.ch[`ankle_${sd}`].dorsi = r1((dlo + dhi) / 2);
  const W = L.fk(p);
  const legs = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { pole: [0.3, -1, sd === 'r' ? 0.08 : -0.08], handRot: W[`ankle_${sd}`].q.map((v) => +v.toFixed(6)) }));
  const arms = ['r', 'l'].map((sd) => H.handC(sd, [-1, 0.2, sd === 'r' ? 0.4 : -0.4]));
  const contacts = legs.concat(arms);
  const FOOT = { r: W.ankle_r.p.map(r1), l: W.ankle_l.p.map(r1) };
  const HAND = { r: [r1(W.shoulder_r.p[0] + 1), 2.7, HZ], l: [r1(W.shoulder_r.p[0] + 1), 2.7, -HZ] };
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 }, arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) p = H.fitLeg(p, sd, legs.find((c) => c.id === `leg_${sd}`), FOOT[sd], { handRot: W[`ankle_${sd}`].q });
  const GUESS = (sd) => [{ [`shoulder_${sd}`]: { plane: 90, elev: 75, axial: 0 }, [`elbow_${sd}`]: { flex: 6 }, [`wrist_${sd}`]: { pron: 0, flex: -70, dev: 0 } }, { [`shoulder_${sd}`]: { plane: 90, elev: 75, axial: 0 }, [`elbow_${sd}`]: { flex: 6 }, [`wrist_${sd}`]: { pron: 90, flex: -70, dev: 0 } }];
  for (const sd of ['r', 'l']) { p = H.fitArm(p, sd, arms.find((c) => c.id === `arm_${sd}`), HAND[sd], GUESS(sd)); delete p.__cost; }
  return { pose: p, contacts, FOOT, HAND, A, W: L.fk(p, contacts) };
}

/* ---------------- long sit leaning back on the hands ---------------- */
// Sitting on the mat, legs long (heels planted, leg contacts), trunk leaning back LEAN degrees, hands planted on the mat
// behind and outside the shoulders (arm contacts). From b4-shoulders2 longSit + gear-g3attach handsOn.
function sitBack({ lean = 28 } = {}) {
  const S2 = require('./b4-shoulders2'), GA3 = require('./gear-g3attach');
  const b = S2.longSit({ lean, hipFlex: 89.5 - lean, l5: 0, t12: 4, t6: 4 });
  const W = L.fk(b.pose, b.contacts);
  const arms = ['r', 'l'].map((sd) => H.handC(sd, [-1, 0.1, sd === 'r' ? 0.5 : -0.5]));
  const HAND = { r: [r1(W.shoulder_r.p[0] - 11), 2.7, 29], l: [r1(W.shoulder_r.p[0] - 11), 2.7, -29] };
  const pose = GA3.handsOn(b.pose, arms, HAND);
  for (const sd of ['r', 'l']) { const c = b.contacts.find((x) => x.id === `leg_${sd}`); const q = H.fitLeg(pose, sd, c, pose.ik[`leg_${sd}`].target, { handRot: c.handRot, abd: pose.ch[`hip_${sd}`].abd, rot: pose.ch[`hip_${sd}`].rot }); for (const j of [`hip_${sd}`, `knee_${sd}`, `ankle_${sd}`]) pose.ch[j] = q.ch[j]; }
  return { pose, contacts: b.contacts.concat(arms), HAND };
}

module.exports = { sitBack, bearBase, L, R, V, Q, rig, r1, clone, H, G, GB, CA, F4, X, meta, MAT, finish, keys, ease, sideBase, legGap, rotAbout, lerpLeg, urlRef };
