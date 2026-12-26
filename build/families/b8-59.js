// Batch 8 package b8-59 helpers. Meta comes from a compact spec through build/families/g3-meta.js (sources copied by id
// from metas already in the repo) via b7-15's assemble / scan / finish; this file only adds a URL-to-reference step that
// also accepts movement reference animated-GIF links and "female" titles. The outside reference is a movement reference only: the pages could
// not be read here, so each movement follows the exercise name and standard coaching. Shared helpers are imported, never
// edited.
const H = require('./b7-15');
const G = require('./g3-meta');

const NOTE = H.NOTE;
const COMMON = ['Stop if sharp pain, numbness or giving-way occurs.'];

function meta(spec) {
  const s = Object.assign({}, spec);
  const num = (s.url.match(/(?:videos|animated-gifs)\/(\d+)-/) || [])[1];
  const female = /-female\.html$/.test(s.url);
  s.ref = [num, s.url, `${s.name}${female ? ' (female)' : ''}`, false];
  s.safety = Object.assign({}, s.safety || {});
  s.safety.cautions = [...(s.safety.cautions || []), ...COMMON.filter((c) => !(s.safety.cautions || []).includes(c))];
  const m = G.build(s);

  return m;
}

module.exports = Object.assign({}, H, { meta, NOTE });

/* ---------------- One-leg hinge on the left leg in the lunge family (build/families/lunge.js) ---------------- */
// hinge(F, o): o = { hinge (deg trunk pitch forward), knee (stance knee), leg: angle of the free (right) leg from vertical
// (deg, + = back), freeKnee (deg), lean (balance: weighted pelvis / C7 / free knee x over the stance mid-foot), spine,
// footZ, arms }. Returns a lunge-family spec with the right foot swinging (weight 0) at the computed ankle point.
const L = require('../lib');
const { R, V, rig, r1, clone } = L;
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const legLen = (k) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(k * R.DEG));
function hingeSpec(F, o) {
  const LEFT = o.left || { c: 'flat', x: 0, z: -F.half };
  const knee = o.knee ?? 10, hinge = o.hinge ?? 0, fk = o.freeKnee ?? 8, legA = o.leg ?? 0, midX = o.midX ?? 4;
  let x = o.x ?? 0, rf = { c: 'flat', x: -10, z: o.footZ ?? F.half, lift: 6, w: 0 };
  let s = null;
  for (let it = 0; it < 4; it++) {
    s = F.rootY({ root: [x, 85, o.z ?? -2], pitch: -hinge, spine: o.spine || { l5: -1, t12: 0, t6: 0 }, feet: { l: LEFT, r: rf } }, knee, 'l');
    const W = L.fk(F.build(s), F.contacts);
    const a = legA * R.DEG, d = legLen(fk), hp = W.hip_r.p;
    const t = o.foot ? o.foot(W) : [hp[0] - d * Math.sin(a), hp[1] - d * Math.cos(a), o.footZ ?? F.half];
    rf = { c: 'flat', x: r1(t[0]), z: r1(t[2]), lift: r1(Math.max(1.6, t[1] - F.ANK_FLAT)), w: 0, pitch: o.footPitch };
    const com = 0.55 * W.pelvis.p[0] + 0.3 * W.neck_c7.p[0] + 0.15 * W.knee_r.p[0];
    if (o.x == null) x = r1(x - (com - midX));
  }
  s.feet.r = rf;
  return s;
}
module.exports.hingeSpec = hingeSpec;
module.exports.legLen = legLen;
// ankle point for a free leg: thigh a deg forward of vertical (- = back), knee flexed k deg, in the sagittal plane
function footFromHip(hp, a, k, z) {
  const ar = a * R.DEG, br = (a - k) * R.DEG;
  const kn = [hp[0] + TH * Math.sin(ar), hp[1] - TH * Math.cos(ar)];
  return [kn[0] + SH * Math.sin(br), kn[1] - SH * Math.cos(br), z];
}
// wrap an arms(p) function so the head and neck stay inside their extension limits in deep hinges
const capNeck = (arms, lim = -24) => (p) => { const q = arms ? arms(p) : p; for (const j of ['neck_c7', 'head_c1']) if (q.ch[j] && q.ch[j].flex < lim) q.ch[j].flex = lim; return q; };
module.exports.footFromHip = footFromHip;
module.exports.capNeck = capNeck;

/* ---------------- Supine on the mat (core-b lie, as author-air-twisting-crunch.js) ---------------- */
// lieKey(k, ref): k = { curl: {l5,t12,t6} (added flexion), rot (total trunk turn, + toward the right), lat, neck,
//   legs: { r: { flex, abd, rot, knee, ankle }, l: ... } (FK), arms: 'cradle' (fingertips behind the head) | fn(p, ref) }
// ref = { r, l } core-b armOf seeds carried from key to key. Pelvis stays on the mat (root fixed).
const CB = require('./core-b');
const SPL = { spine_l5: 0.08, spine_t12: 0.46, spine_t6: 0.46 };
const LIE = CB.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
const ARM0 = { shoulder: { plane: -5, elev: 126, axial: -125 }, elbow: { flex: 136 }, wrist: { pron: 35, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };
function lieKey(k, ref) {
  const p = clone(LIE), c = k.curl || {};
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) {
    const add = c[j.replace('spine_', '')] || 0;
    p.ch[j] = { rot: r1((k.rot || 0) * SPL[j]), latFlex: r1((k.lat || 0) * (j === 'spine_l5' ? 0 : 0.5)), flex: r1(Math.min(rig.byId[j].limits.flex[1] - 1, LIE.ch[j].flex + add)) };
  }
  CB.neck(p, k.neck ?? -6, (k.rot || 0) * 0.25);
  for (const s of ['r', 'l']) { const g = k.legs[s]; p.ch[`hip_${s}`] = { flex: r1(g.flex), abd: r1(g.abd ?? 0), rot: r1(g.rot ?? 0) }; p.ch[`knee_${s}`] = { flex: r1(g.knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(g.ankle ?? -15) }; }
  let q = p;
  if (!k.arms || k.arms === 'cradle') {
    for (const s of ['r', 'l']) { q = CB.cradle(q, { side: s, guess: ref && ref[s], ref: ref && ref[s], elbowOut: k.elbowOut ?? 18, elbowAnt: k.elbowAnt ?? -3, floor: k.floor ?? 1.0 }); delete q.__cost; }
  } else q = k.arms(q, ref);
  delete q.__cost;
  return q;
}
// best cradle seed for a curled lying pose (as author-air-twisting-crunch.js)
function cradleSeed() {
  let best = null;
  for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
    const g = clone(ARM0); g.shoulder.axial = axial; g.wrist.pron = pron;
    const p = clone(LIE); p.ch.spine_t12.flex += 13; p.ch.spine_t6.flex += 18; CB.neck(p, 30);
    const q = CB.cradle(p, { guess: g, elbowOut: 18 }); if (!best || q.__cost < best.__cost) best = q;
  }
  return { r: CB.armOf(best, 'r'), l: CB.armOf(best, 'l') };
}
const legsBoth = (flex, knee, o = {}) => ({ r: Object.assign({ flex, knee }, o), l: Object.assign({ flex, knee }, o) });
const armsOf = (p) => ({ r: CB.armOf(p, 'r'), l: CB.armOf(p, 'l') });
// sequence of keys solved in order, each seeded with the previous arms; returns poses by name
function lieSeq(keys, seed) {
  const poses = {}; let ref = seed || cradleSeed();
  for (const [name, k] of keys) { poses[name] = lieKey(k, ref); ref = armsOf(poses[name]); }
  return poses;
}
const kfs = (list) => list.map(([pose, t]) => ({ t: +t.toFixed(3), pose }));
Object.assign(module.exports, { CB, LIE, lieKey, cradleSeed, legsBoth, armsOf, lieSeq, kfs });
// hip flexion that rests a straight leg's heel `clr` cm above the mat in the lie base (knee `knee`, ankle `ankle`)
function flatLegFlex(knee = 3, ankle = -10, clr = 0.4) {
  let lo = -10, hi = 40;
  for (let i = 0; i < 40; i++) { const f = (lo + hi) / 2, p = clone(LIE); for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: f, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi: ankle }; }
    const W = L.fk(p), y = Math.min(CB.bottomOf(W, 'foot_r'), CB.bottomOf(W, 'calf_r'), CB.bottomOf(W, 'shank_r')); if (y < clr) lo = f; else hi = f; }
  return r1(hi);
}
module.exports.flatLegFlex = flatLegFlex;

/* ---------------- Seated on the mat leaning back on the hands (as author-weighted-leg-extension-crunch.js) ---------------- */
// seatKit(): body(k) with k = { lean (trunk pitch back, deg), curl (spine flexion), side (deg: both legs swung toward the
// athlete's left, + = left), legs: { flex, knee, abd? } or per side { r: {...}, l: {...} }, rot (trunk turn) }. The
// lowest point of the right buttock stays at the origin; the hands are planted behind the hips (fitted every key).
const Hh = require('./hips');
function seatKit({ abd0 = -2, dorsi = 12, handOut = 6, handBack = 5, ref = { lean: 52, curl: 0, legs: { flex: 48, knee: 8 } } } = {}) {
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  const seatPt = (W) => Hh.lowPoint(W, 'buttock_r');
  function body(k) {
    const curl = k.curl || 0, rot = k.rot || 0;
    const p = { root: { pos: [0, 15, 0], rot: { pitch: r1(k.lean) } }, ch: { spine_l5: { ...z0(), flex: r1(curl * 0.4), rot: r1(rot * 0.15) }, spine_t12: { ...z0(), flex: r1(curl * 0.35), rot: r1(rot * 0.45) }, spine_t6: { ...z0(), flex: r1(curl * 0.25), rot: r1(rot * 0.4) },
      neck_c7: { rot: r1(-rot * 0.2), flex: r1(8 + curl * 0.2) }, head_c1: { rot: r1(-rot * 0.2), flex: r1(6 + curl * 0.15) } } };
    for (const s of ['r', 'l']) {
      const g = (k.legs.r && k.legs.l) ? k.legs[s] : k.legs, sd = k.side || 0;
      const abd = (g.abd ?? abd0) + (s === 'r' ? -sd : sd);
      p.ch[`hip_${s}`] = { flex: r1(g.flex), abd: r1(abd), rot: r1(g.rot ?? 0) }; p.ch[`knee_${s}`] = { flex: r1(g.knee) }; p.ch[`ankle_${s}`] = { dorsi: g.dorsi ?? dorsi }; p.ch[`sc_${s}`] = { protract: -6, elevate: 4 };
    }
    return L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => { const s = seatPt(W); return [s[0] * 3, s[1] * 3]; }]).pose;
  }
  const W0 = L.fk(body(ref));
  const HAND = { r: [r1(W0.shoulder_r.p[0] + handBack), 2.7, r1(W0.shoulder_r.p[2] + handOut)], l: [r1(W0.shoulder_l.p[0] + handBack), 2.7, r1(W0.shoulder_l.p[2] - handOut)] };
  const contacts = ['r', 'l'].map((s) => Hh.handC(s, [-0.2, 0.3, s === 'r' ? 1 : -1]));
  const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: -40, elev: 40, axial: 0 }, [`elbow_${s}`]: { flex: 20 }, [`wrist_${s}`]: { pron: 0, flex: -70, dev: 0 } }, { [`shoulder_${s}`]: { plane: -60, elev: 50, axial: 40 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: 80, flex: -70, dev: 0 } }];
  function pose(k) {
    let p = body(k);
    for (const s of ['r', 'l']) { p = Hh.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); delete p.__cost; }
    p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
    return p;
  }
  // loop probe: feet / calves above the floor, seat point on the floor
  function probe(ex) {
    const tl = R.buildTimeline(ex); let foot = 1e9, seat = [1e9, -1e9], legGap = 1e9;
    for (let i = 0; i <= 400; i++) { const W = R.evalPose(rig, tl.pose((i / 400) * tl.duration), ex.contacts); foot = Math.min(foot, Hh.bottomOf(W, 'foot_r'), Hh.bottomOf(W, 'foot_l'), Hh.bottomOf(W, 'calf_r'), Hh.bottomOf(W, 'calf_l')); const s = seatPt(W)[1]; seat = [Math.min(seat[0], s), Math.max(seat[1], s)]; }
    return { foot: r1(foot), seat: seat.map(r1) };
  }
  return { body, pose, contacts, HAND, probe, seatPt };
}
module.exports.seatKit = seatKit;
