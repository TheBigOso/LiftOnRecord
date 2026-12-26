// Russian Twist, bodyweight version. Bilateral: seated, knees bent, heels/feet on the floor (planted
// contacts), trunk leaned back about 45 degrees with a long spine, hands together in front of the chest. The trunk turns
// side to side through the spine channels (mostly thoracic); the hands travel with the chest toward the floor beside each
// hip. The pelvis stays on the mat; two full turns each way per loop.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-b');
const meta = require('./meta/russian-twist.json');

const LEAN = 45, KNEE = 95;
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
const T = { r: [ankleX, L.ANKLE_H, r1(HIP[2] - 1)], l: [ankleX, L.ANKLE_H, -r1(HIP[2] - 1)] };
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
function hands(pose, extra = 0, drop = 0, guess, fwd = 44) {
  let p = clone(pose);
  const W = L.fk(p), fr = W.spine_t6.q, org = W.spine_t6.p;
  const local = (z) => { const a = extra * R.DEG, v = [fwd * Math.cos(a), -6 - drop * 0.7, fwd * Math.sin(a) + z]; return V.add(org, Q.rot(fr, v)); };
  for (const s of ['r', 'l']) {
    const tgt = local(s === 'r' ? 2.5 : -2.5);
    const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`];
    if (guess) { for (const c of ['plane', 'elev', 'axial']) p.ch[`shoulder_${s}`][c] = guess[s].shoulder[c]; p.ch[`elbow_${s}`] = { flex: guess[s].elbow.flex }; }
    else { p.ch[`shoulder_${s}`] = { plane: 95, elev: 60, axial: 20 }; p.ch[`elbow_${s}`] = { flex: 70 }; }
    p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
    p = L.solvePose(p, paths, [(Wx) => V.sub(V.add(Wx[`wrist_${s}`].p, Q.rot(Wx[`wrist_${s}`].q, [0, -5, 0])), tgt).map((v) => v * 3),
      // elbows soft and down, not flared
      (Wx) => [(Wx[`elbow_${s}`].p[1] - Wx[`wrist_${s}`].p[1] + 2) * 0.3], L.obj.reg(`ch.elbow_${s}.flex`, 50, 0.005), L.obj.reg(`ch.shoulder_${s}.axial`, guess ? guess[s].shoulder.axial : 20, 0.02), C.limitPen(paths)], { iters: 300 }).pose;
  }
  return p;
}
const center = hands(base);
const ARM = { r: C.armOf(center, 'r'), l: C.armOf(center, 'l') };
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
// GYM-239 top 50 review: the turn is a pure rotation (no side bend, so the head does not tip toward the shoulder), the head
// turns with the chest, and the hands stay clasped through the whole path. Every key is solved from its neighbour (seeded
// arms), with in-between keys every few degrees, so the arms never swap solution branches between keys and the hands cannot
// drift apart mid-turn. Left turns are exact mirror images of right turns at the same height.
const TURN = { theta: +(process.env.TH ?? 50), extra: +(process.env.EXTRA ?? 20), drop: +(process.env.DROP ?? 24), inward: +(process.env.IN ?? 8), hold: 1.05 };
// f in [0, hold]: share of the full turn to the right.
function turn(f, guess) {
  const p = clone(center), theta = TURN.theta * f;
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(theta * SPLIT[j]), latFlex: 0 });
  C.neck(p, 6, theta * 0.35);
  return hands(p, TURN.extra * f, TURN.drop * Math.pow(Math.min(f, TURN.hold), 1.5), guess, 44 - TURN.inward * f);
}
const cache = new Map([[0, center]]);
const name = (f) => (f === 0 ? 'center' : `${f > 0 ? 'R' : 'L'}${Math.round(Math.abs(f) * 1000)}`);
function need(fs) {
  const mags = [...new Set(fs.map((f) => +Math.abs(f).toFixed(3)))].sort((a, b) => a - b);
  let prev = center;
  for (const m of mags) { if (!cache.has(m)) cache.set(m, turn(m, { r: C.armOf(prev, 'r'), l: C.armOf(prev, 'l') })); prev = cache.get(m); }
}
const ease = (u) => (1 - Math.cos(Math.PI * u)) / 2;
// Segment from fraction a to b over [t0, t1] with n eased steps (the end key included, the start key not).
const seg = (a, b, t0, t1, n) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / n; return { t: +(t0 + (t1 - t0) * u).toFixed(3), f: +(a + (b - a) * ease(u)).toFixed(3) }; });
const H = TURN.hold, plan = [{ t: 0, f: 0 }, { t: 0.8, f: 0 }, ...seg(0, 1, 0.8, 1.7, 5), { t: 1.95, f: H }, ...seg(H, -1, 1.95, 3.05, 8), { t: 3.3, f: -H },
  ...seg(-H, 1, 3.3, 4.4, 8), { t: 4.65, f: H }, ...seg(H, -1, 4.65, 5.75, 8), { t: 6.0, f: -H }, ...seg(-H, 0, 6.0, 6.9, 5), { t: 7.6, f: 0 }];
for (const k of plan) if (Math.abs(k.f) < 0.002) k.f = 0;
need(plan.map((k) => k.f));
const poses = {};
for (const k of plan) { const m = +Math.abs(k.f).toFixed(3), q = cache.get(m); poses[name(k.f)] = k.f < 0 ? C.mirror(q) : q; }
poses.Rhold = poses[name(H)]; poses.Lhold = poses[name(-H)];
const keyframes = plan.map((k) => ({ t: k.t, pose: Math.abs(k.f) === H ? (k.f > 0 ? 'Rhold' : 'Lhold') : name(k.f) }));
delete poses[name(H)]; delete poses[name(-H)];
const ex = C.moduleOf(meta, poses, keyframes, contacts);

const rep = C.scan(ex, { still: ['pelvis'] });
const Wc = L.fk(center, contacts), Wr = L.fk(poses.Rhold, contacts), Wl = L.fk(poses.Lhold, contacts), rh = poses.Rhold.ch;
// the clasp: worst gap between the two palm centres over the loop, and the hand height reached on each side
const palm = (W, sd) => V.add(W[`wrist_${sd}`].p, Q.rot(W[`wrist_${sd}`].q, [0, -5, 0]));
const tlx = R.buildTimeline(ex); let clasp = 0;
for (let i = 0; i <= 400; i++) { const W = R.evalPose(rig, tlx.pose((i / 400) * ex.timeline.duration), contacts); clasp = Math.max(clasp, V.len(V.sub(palm(W, 'r'), palm(W, 'l')))); }
const rotSum = rh.spine_l5.rot + rh.spine_t12.rot + rh.spine_t6.rot;
const handY = (W) => Math.min(W.wrist_r.p[1], W.wrist_l.p[1]);
Object.assign(rep, { pitch: center.root.rot.pitch, lean: r1(C.trunkFromVertical(Wc)), hip: center.ch.hip_r.flex, knee: r1(C.kneeOf(Wc, 'r')), feet: T.r, sit: r1(sitBottom(Wc)),
  arm: center.ch.shoulder_r, elbow: center.ch.elbow_r.flex, handsGap: r1(V.len(V.sub(Wc.wrist_r.p, Wc.wrist_l.p))), turn: { rot: r1(rotSum), l5: rh.spine_l5.rot, handY: r1(handY(Wr)), handYL: r1(handY(Wl)), handZ: r1(Wr.wrist_r.p[2]), hipZ: r1(Wr.hip_r.p[2]) }, clasp: r1(clasp), keys: keyframes.length });
if (clasp > 9) { console.error(`FAIL Russian Twist: the hands come apart (${r1(clasp)} cm between the palms)`); process.exitCode = 1; }
C.setKin(ex, 'Trunk lean', `${C.deg(C.trunkFromVertical(Wc))} back from vertical (pelvis to C7)`, 'Held through the turns');
C.setKin(ex, 'Trunk rotation', 'Facing the knees', `${C.deg(rotSum)} each way (lumbar ${C.deg(rh.spine_l5.rot)}, thoracic ${C.deg(rh.spine_t12.rot + rh.spine_t6.rot)}), head turns with the hands`);
C.setKin(ex, 'Knees and hips', `Knees ${C.deg(C.kneeOf(Wc, 'r'))}, hips ${C.deg(center.ch.hip_r.flex)}, feet flat (heels down)`, 'Feet and pelvis do not move');
C.setKin(ex, 'Hands', `Together ${Math.round(V.len(V.sub(V.scale(V.add(Wc.wrist_r.p, Wc.wrist_l.p), 0.5), Wc.spine_t6.p)))} cm in front of the upper chest, elbows ${C.deg(center.ch.elbow_r.flex)}`, `Beside the hip, ${Math.round(handY(Wr))} cm above the floor`);
C.setKin(ex, 'Tempo', 'Sit 0.8 s', 'About 1.35 s per side with a short pause, 4 turns per 7.6 s loop, hands clasped throughout');
C.finish(ex, rep, 'Russian Twist');
