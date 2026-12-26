// Russian Twist (beginner level).
// Bilateral: seated, knees bent, feet flat and a little apart (planted contacts), trunk only slightly leaned
// back (about 28 degrees) with a long spine, hands together in front of the chest. Smaller, slower turns than the
// standard version (author-russian-twist.js, whose seated frame and hand solve this copies): the chest and hands turn
// about 30 degrees each way; the pelvis stays still. Two turns each way per loop.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-b');
const meta = require('./meta/russian-twist-beginner-level.json');
const K = require('./families/b7-37');

const LEAN = 28, KNEE = 90;
const sitBottom = (W) => Math.min(C.bottomOf(W, 'pelvis'), C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'));

/* ---------------- 1) Seated lean: pelvis rolled back, long spine, trunk 45 degrees from vertical ---------------- */
let base = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
Object.assign(base.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 10 }, spine_t12: { rot: 0, latFlex: 0, flex: 6 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 } });
C.neck(base, 6);
const setPitch = (p, P) => { p.root.rot = { pitch: r1(P) }; return p; };
{ let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = C.trunkFromVertical(L.fk(setPitch(clone(base), m))); if (a < LEAN) lo = m; else hi = m; } setPitch(base, (lo + hi) / 2); }
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 100, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: KNEE }; base.ch[`ankle_${s}`] = { dorsi: -20 }; }
base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);

/* ---------------- 2) Feet planted: ankle on the floor so the knee sits at ~95 degrees ---------------- */
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const W0 = L.fk(base), HIP = W0.hip_r.p;
const hipToAnkle = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos((180 - KNEE) * R.DEG));
const ankleX = r1(HIP[0] + Math.sqrt(hipToAnkle ** 2 - (HIP[1] - L.ANKLE_H) ** 2));
const T = { r: [ankleX, L.ANKLE_H, r1(HIP[2] + 3)], l: [ankleX, L.ANKLE_H, -r1(HIP[2] + 3)] };
const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { pole: [0.2, 1, sd === 'r' ? 0.06 : -0.06] }));
function fitLeg(pose, s) {
  const c = contacts.find((x) => x.id === `leg_${s}`), q = clone(pose); q.ik = { [c.id]: { target: T[s], weight: 1 } };
  const Wi = R.evalPose(rig, q, [c]);
  return L.solvePose(pose, [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`],
    [L.obj.at(`knee_${s}`, Wi[`knee_${s}`].p, 2), L.obj.at(`ankle_${s}`, Wi[`ankle_${s}`].p, 3), L.obj.at(`toe_${s}`, Wi[`toe_${s}`].p, 2), L.obj.reg(`ch.hip_${s}.abd`, 0, 0.05), L.obj.reg(`ch.hip_${s}.rot`, 0, 0.05)], { iters: 300 }).pose;
}
base = fitLeg(fitLeg(base, 'r'), 'l');
base.ik = { leg_r: { target: T.r, weight: 1 }, leg_l: { target: T.l, weight: 1 } };
base.ch.sc_r = { protract: 8, elevate: 2 }; base.ch.sc_l = { protract: 8, elevate: 2 };

/* ---------------- 3) Hands together in front of the chest ---------------- */
// Hand target in the upper-back (T6) frame: forward of the sternum, rotated `extra` degrees further about the trunk axis and
// dropped `drop` cm (toward the hip) at the end of each turn.
function hands(pose, extra = 0, drop = 0, guess) {
  let p = clone(pose);
  const W = L.fk(p), fr = W.spine_t6.q, org = W.spine_t6.p;
  const local = (z) => { const a = extra * R.DEG, v = [44 * Math.cos(a), -6 - drop * 0.7, 44 * Math.sin(a) + z]; return V.add(org, Q.rot(fr, v)); };
  for (const s of ['r', 'l']) {
    const tgt = local(s === 'r' ? 2.5 : -2.5);
    const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`];
    if (guess) for (const c of ['plane', 'elev', 'axial']) p.ch[`shoulder_${s}`][c] = guess[s].shoulder[c];
    else { p.ch[`shoulder_${s}`] = { plane: 95, elev: 60, axial: 20 }; p.ch[`elbow_${s}`] = { flex: 70 }; }
    p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
    p = L.solvePose(p, paths, [(Wx) => V.sub(V.add(Wx[`wrist_${s}`].p, Q.rot(Wx[`wrist_${s}`].q, [0, -5, 0])), tgt).map((v) => v * 3),
      // elbows soft and down, not flared
      (Wx) => [(Wx[`elbow_${s}`].p[1] - Wx[`wrist_${s}`].p[1] + 2) * 0.3], L.obj.reg(`ch.elbow_${s}.flex`, 50, 0.005), L.obj.reg(`ch.shoulder_${s}.axial`, 20, 0.02), C.limitPen(paths)], { iters: 300 }).pose;
  }
  return p;
}
const center = hands(base);
const ARM = { r: C.armOf(center, 'r'), l: C.armOf(center, 'l') };
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
// Turn: theta (+ right), extra hand travel, drop, neck rotation share, small pelvis yaw, lateral flexion toward the turn.
function turn(theta, k = {}) {
  const p = clone(center);
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(theta * SPLIT[j]), latFlex: r1((k.lat || 0) * (j === 'spine_l5' ? 0.2 : 0.4)) });
  C.neck(p, 6, theta * 0.45);
  return hands(p, k.extra || 0, k.drop || 0, ARM);
}
const poses = { center, R: turn(30, { extra: 8, drop: 6, lat: 3 }), Rhold: turn(31.5, { extra: 9, drop: 7, lat: 3.3 }) };
poses.L = C.mirror(poses.R); poses.Lhold = C.mirror(poses.Rhold);
const PH = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), tw = PH.twists, dt = (tw.end - tw.start) / 4;
const kl = [['center', 0], ['center', tw.start]];
for (let k = 0; k < 4; k++) { const sd = k % 2 ? 'L' : 'R', a = tw.start + k * dt; kl.push([sd, a + dt * 0.62], [`${sd}hold`, a + dt * 0.78]); }
kl.push(['center', PH.reset.start + 0.2], ['center', PH.reset.end]);
const ex = C.moduleOf(meta, poses, K.keysFrom(kl), contacts);
const rep = K.finish('russian-twist-beginner-level', ex, { lo: 3, hi: 3 });
