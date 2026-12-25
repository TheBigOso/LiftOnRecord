// Package b7-20 (batch 7): chair, bench and step exercises. Shared helpers built on hips.js (H), b5-cablepull.js (B),
// gear-g3attach.js (G: meta generator, rhythm, standing one-leg base) and b6-14.js (X: measure fit, final checks):
//  - chair(): a chair made of two box props (seat + backrest), facing +X (sitter) or turned around (backrest toward a
//    person standing or kneeling behind it).
//  - seated(): sitting near the front of the chair, feet flat (B.seatedBox), with sit() for trunk lean / rotation and
//    legFK() for a free (moving) leg: FK channels, contact weight 0, optional flat foot and floor clearance.
//  - armTo(): right or left wrist to a world target (left solved on the mirror image, so trunk rotation is handled).
//  - handsOn(): planted hand contacts (palms down) on a chair seat or backrest top.
//  - standChair(): standing on the left leg facing the chair back, hands on the backrest top (G.standLeg legs).
//  - finish(): module, loop report, seat / prop clearance, measure band, kinematics fill, write, checks.
const L = require('../lib');
const { R, V, Q, r1, clone } = L;
const H = require('./hips');
const B = require('./b5-cablepull');
const G = require('./gear-g3attach');
const X = require('./b6-14');
const GB = require('./gear-g3-bars');

const meta = (s) => G.meta(Object.assign({ cam: 'threeQuarter', checks: {} }, s));
const ease = (x) => x * x * (3 - 2 * x);

/* ---------------- chair (seat box + backrest box) ---------------- */
// facing +1: the sitter faces +X; the seat spans [frontX - depth, frontX], the backrest stands at its -X edge.
// facing -1 (turned around for support): the backrest's centre plane is at backX, the seat runs from it toward +X.
function chair({ frontX = null, backX = null, seatY = 46, depth = 44, width = 44, backY = 90, id = 'chair', facing = 1 }) {
  let seatX0, bx;
  if (facing === 1) { seatX0 = frontX - depth; bx = seatX0 - 1.5; } else { bx = backX; seatX0 = backX + 1.5; }
  return [
    { id: `${id}_seat`, kind: 'box', center: [r1(seatX0 + depth / 2), 0, 0], size: [depth, seatY, width] },
    { id: `${id}_back`, kind: 'box', center: [r1(bx), seatY, 0], size: [3, r1(backY - seatY), width] },
  ];
}

/* ---------------- seated on the chair ---------------- */
function seated({ stance = 14, footAhead = 6, hipAbd = 6, seatH = 46, front = 20 } = {}) {
  const b = B.seatedBox({ feet: 'floor', seatH, stance, footAhead, hipAbd, seatW: 44 });
  b.chair = chair({ frontX: r1(b.seatPt[0] + front), seatY: seatH });
  b.seatBox = b.chair[0];
  const W = L.fk(b.pose, b.contacts);
  b.footSlope = V.norm(V.sub(W.toe_r.p, W.ankle_r.p))[1];
  return b;
}
// trunk lean (+ forward, about the buttocks) and spine channels; legs re-planted on the base targets
function sit(b, { lean = 0, spine = null, neck = null, head = null } = {}) {
  const p = lean || spine ? B.leanTo(b, lean, { spine }) : clone(b.pose);
  if (neck) p.ch.neck_c7 = { ...p.ch.neck_c7, ...neck };
  if (head) p.ch.head_c1 = { ...p.ch.head_c1, ...head };
  return p;
}
// trunk rotation split over the spine (deg, + = chest turns to the right, toward +Z)
const spineRot = (rot, { flex = 0, lat = 0 } = {}) => ({ spine_l5: { rot: r1(Math.max(-6, Math.min(6, rot * 0.12))), flex: r1(flex * 0.4), latFlex: r1(lat * 0.3) }, spine_t12: { rot: r1(rot * 0.44), flex: r1(flex * 0.35), latFlex: r1(lat * 0.4) }, spine_t6: { rot: r1(rot * 0.44), flex: r1(flex * 0.25), latFlex: r1(lat * 0.3) } });
const footMin = (W, s) => H.bottomOf(W, `foot_${s}`);
// Free leg s: FK channels (contact weight 0). flat: solve the ankle so the sole keeps the base slope; minFoot: lift the
// thigh (more hip flexion) until the foot clears the floor by that much.
function legFK(p, s, { flex, abd, rot, knee, ankle = null, flat = false }, { minFoot = null, slope = null, contacts = null } = {}) {
  const q = clone(p), h = q.ch[`hip_${s}`];
  q.ch[`hip_${s}`] = { flex: r1(flex ?? h.flex), abd: r1(abd ?? h.abd), rot: r1(rot ?? h.rot) };
  if (knee != null) q.ch[`knee_${s}`] = { flex: r1(knee) };
  if (ankle != null) q.ch[`ankle_${s}`] = { dorsi: r1(ankle) };
  if (q.ik && q.ik[`leg_${s}`]) q.ik[`leg_${s}`].weight = 0;
  const fk = () => L.fk(q, contacts);
  if (flat && slope != null) {
    let a = -75, c = 35;
    for (let i = 0; i < 40; i++) { const m = (a + c) / 2; q.ch[`ankle_${s}`] = { dorsi: m }; const W = fk(); if (V.norm(V.sub(W[`toe_${s}`].p, W[`ankle_${s}`].p))[1] > slope) a = m; else c = m; }
    q.ch[`ankle_${s}`] = { dorsi: r1((a + c) / 2) };
  }
  if (minFoot != null && footMin(fk(), s) < minFoot) {
    let a = q.ch[`hip_${s}`].flex, c = a + 40;
    for (let i = 0; i < 40; i++) { q.ch[`hip_${s}`].flex = (a + c) / 2; if (footMin(fk(), s) < minFoot) a = q.ch[`hip_${s}`].flex; else c = q.ch[`hip_${s}`].flex; }
    q.ch[`hip_${s}`].flex = r1(c + 0.1);
  }
  return q;
}

/* ---------------- arms ---------------- */
function mirrorPose(p) {
  const m = clone(p);
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7', 'head_c1']) if (m.ch[j]) { if (m.ch[j].rot != null) m.ch[j].rot = -m.ch[j].rot; if (m.ch[j].latFlex != null) m.ch[j].latFlex = -m.ch[j].latFlex; }
  if (m.root.rot) { if (m.root.rot.yaw != null) m.root.rot.yaw = -m.root.rot.yaw; if (m.root.rot.roll != null) m.root.rot.roll = -m.root.rot.roll; }
  m.root.pos = [m.root.pos[0], m.root.pos[1], -m.root.pos[2]];
  if (m.ch.sc_l) m.ch.sc_r = clone(m.ch.sc_l);
  delete m.ik;
  return m;
}
// wrist of side s to a world target (cm); opt as L.armToTarget (wrist, flex, axial, guess, extra)
function armTo(p, s, target, opt = {}) {
  if (s === 'r') { const q = L.armToTarget(p, target, opt); return q; }
  const m = mirrorPose(p), sol = L.armToTarget(m, [target[0], target[1], -target[2]], opt), q = clone(p);
  for (const j of ['shoulder', 'elbow', 'wrist']) if (sol.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(sol.ch[`${j}_r`]);
  return q;
}
// set arm channels directly: a = { plane, elev, axial, el, wr: {pron, flex, dev} }
function setArm(p, s, a) {
  p.ch[`shoulder_${s}`] = { plane: r1(a.plane), elev: r1(a.elev), axial: r1(a.axial ?? 0) };
  p.ch[`elbow_${s}`] = { flex: r1(a.el ?? 5) };
  p.ch[`wrist_${s}`] = a.wr ? { pron: r1(a.wr.pron ?? 0), flex: r1(a.wr.flex ?? 0), dev: r1(a.wr.dev ?? 0) } : { pron: 0, flex: 0, dev: 0 };
  return p;
}
// planted hands (palms down, fingers +X) on world targets HAND {r, l}
const handContacts = () => ['r', 'l'].map((s) => H.handC(s, [-1, 0.1, s === 'r' ? 0.5 : -0.5]));
const ARM_GUESS = (s) => [
  { [`shoulder_${s}`]: { plane: 70, elev: 50, axial: 0 }, [`elbow_${s}`]: { flex: 20 }, [`wrist_${s}`]: { pron: 0, flex: -40, dev: 0 } },
  { [`shoulder_${s}`]: { plane: 85, elev: 75, axial: 0 }, [`elbow_${s}`]: { flex: 25 }, [`wrist_${s}`]: { pron: 0, flex: -50, dev: 0 } },
  { [`shoulder_${s}`]: { plane: -30, elev: 30, axial: 0 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 0, flex: -70, dev: 0 } },
  { [`shoulder_${s}`]: { plane: 20, elev: 25, axial: 40 }, [`elbow_${s}`]: { flex: 15 }, [`wrist_${s}`]: { pron: 80, flex: -70, dev: 0 } }];
function handsOn(p, arms, HAND, sc = { protract: 4, elevate: 2 }) {
  let q = clone(p); q.ch.sc_r = clone(sc); q.ch.sc_l = clone(sc);
  for (const c of arms) { const s = c.id.slice(-1); q = H.fitArm(q, s, c, HAND[s], ARM_GUESS(s)); delete q.__cost; q.ik = q.ik || {}; q.ik[c.id] = { target: HAND[s].slice(), weight: 1 }; }
  return q;
}
// hand target on top of a box surface: palm resting (wrist 2.7 cm above the surface)
const HAND_Y = 2.7;

/* ---------------- standing on the left leg, hands on a chair back in front ---------------- */
// opts as G.standLeg (hinge, kneeL, leg(f), toe, half, shiftZ) plus elbow (hand distance from the shoulder for that elbow
// bend) or reach (cm, horizontal),
// handZ, backY (backrest top). Returns { poseAt, contacts, planted, chair, HAND }.
function standChair(opts = {}) {
  const o = Object.assign({ elbow: 20, handZ: 19, backY: 88 }, opts);
  const S = G.standLeg(Object.assign({}, opts, { hands: 'free' }));
  const p0 = S.poseAt(0, { arms: false }), W0 = L.fk(p0, S.contacts);
  const Sh = W0.shoulder_r.p, dy = o.backY + HAND_Y - Sh[1], dz = o.handZ - Sh[2];
  const bx = r1(Sh[0] + 2 + (o.reach ?? Math.sqrt(Math.max(0, L.reach(o.elbow) ** 2 - dy * dy - dz * dz))));
  const HAND = { r: [r1(bx - 2), o.backY + HAND_Y, o.handZ], l: [r1(bx - 2), o.backY + HAND_Y, -o.handZ] };
  const arms = handContacts(), contacts = S.contacts.concat(arms);
  const poseAt = (f) => handsOn(S.poseAt(f, { arms: false }), arms, HAND);
  const ch = chair({ backX: bx, backY: o.backY, facing: -1 });
  return { poseAt, contacts, planted: contacts.map((c) => c.id), chair: ch, HAND, FOOT_L: S.FOOT_L };
}

/* ---------------- keyframe helpers ---------------- */
// a sequence of (time, pose) keys with automatic pose names
function seq() {
  const poses = {}, keyframes = []; let n = 0;
  const api = {
    poses, keyframes,
    add(t, pose, name) { const k = name || `k${n++}`; if (!poses[k]) poses[k] = pose; keyframes.push({ t: +t.toFixed(3), pose: k }); return api; },
    ref(t, name) { keyframes.push({ t: +t.toFixed(3), pose: name }); return api; },
    // sample poseAt(u) for u from u0 to u1 in n steps over [t0, t1] (skipping the first key if skipFirst)
    sweep(poseAt, t0, t1, n2, { u0 = 0, u1 = 1, skipFirst = true, eased = false, tag = null } = {}) {
      for (let i = skipFirst ? 1 : 0; i <= n2; i++) { const f = i / n2, u = u0 + (u1 - u0) * (eased ? ease(f) : f); api.add(t0 + (t1 - t0) * f, poseAt(u), tag ? `${tag}${i}` : undefined); }
      return api;
    },
  };
  return api;
}

/* ---------------- finish ---------------- */
const SEAT_SKIP = /^(hand|thumb|buttock|thigh|quad|pelvis)/;
function finish({ meta: m, contacts, poses, keyframes, props = [], planted = [], measure = 'trunkFlexion', pad = 3, label, seat = null, boxes = [], skip = /^(hand|thumb)_/, kin = null, fails = [], minFootFree = null, freeFeet = [] }) {
  for (const p of Object.values(poses)) { delete p.__cost; delete p.__err; }
  X.wrapPoses(poses);
  const ex = H.module_(m, contacts, poses, keyframes);
  ex.props = (m.props || []).concat(props);
  let seatMin = 1e9, free = 1e9;
  const rep = H.loopReport(ex, { planted, probe: (W) => { if (seat) seatMin = Math.min(seatMin, B.thighOnSeat(W, seat)); for (const s of freeFeet) free = Math.min(free, footMin(W, s)); } });
  // body vs prop boxes (sampled)
  const tl = R.buildTimeline(ex), D = ex.timeline.duration; let clr = { d: 1e9 };
  for (let i = 0; i <= 40 && boxes.length; i++) {
    const t = (i / 40) * D, W = R.evalPose(L.rig, tl.pose(t), contacts);
    for (const b of boxes) { const c = GB.boxClear(W, b.box, b.skip || skip, 5); if (c.d < clr.d) clr = { ...c, d: r1(c.d), box: b.box.id, t: r1(t) }; }
  }
  const pk = X.fitMeasure(ex, measure, pad);
  if (kin) kin(H.setKin(ex), ex);

  const f = L.write(ex);
  console.log(`${label}: wrote ${f}\n  floor ${rep.floor} ${JSON.stringify(rep.floorAt)} slide ${rep.slide} knee ${rep.kneeR} hip ${rep.hipFlexR} seat ${seat ? r1(seatMin) : '-'} free ${freeFeet.length ? r1(free) : '-'} props ${JSON.stringify(clr)} ${measure} ${pk.toFixed(1)}`);
  const out = fails.slice();
  if (seat && seatMin < -2.5) out.push(`thighs into the seat ${r1(seatMin)}`);
  if (clr.d < -1) out.push(`body into a prop ${JSON.stringify(clr)}`);
  if (freeFeet.length && minFootFree != null && free < minFootFree) out.push(`free foot scuffs the floor ${r1(free)}`);
  for (const s of out) { console.error(`FAIL ${label}: ${s}`); process.exitCode = 1; }
  X.finishChecks(ex, label, rep);
  return { ex, rep, clr, seatMin, pk };
}

module.exports = { meta, ease, chair, seated, sit, spineRot, legFK, footMin, mirrorPose, armTo, setArm, handContacts, handsOn, HAND_Y, standChair, seq, finish, SEAT_SKIP };
