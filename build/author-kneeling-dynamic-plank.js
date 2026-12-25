// Kneeling Dynamic Plank: the
// plank up-down from the knees. From a kneeling forearm plank (forearms and knees on the mat, toes tucked, body straight
// from the knees to the head), plant the right hand under the right shoulder and press up, then the left: kneeling high
// plank. Lower to the right forearm, then the left. The second rep leads with the left arm. The knees stay on their mat
// points (the hips are kept one thigh length from them in every key) and the feet stay planted; the arms switch
// between forearm and hand spots through weight-0 keys. Kneeling frame from author-kneeling-plank.js, the up-down
// sequence and solves from author-elbow-up-and-down-dynamic-plank.js (feet reach replaced by the knee sphere).
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const CB = require('./families/core-b');
const CA = require('./families/core-a');
const B = require('./families/b6-18');
const K7 = require('./families/b7-37');
const meta = require('./meta/kneeling-dynamic-plank.json');

const F = B.forearmPlank();
const { raw, contacts, E, WT, sphere, finish } = F;
for (const s of ['r', 'l']) contacts.find((c) => c.id === `leg_${s}`).pole = [0.3, -1, 0]; // knees stay in the plane of hip and ankle, so they keep their mat point as the hips move
// Kneeling: knees on the mat, toes tucked under (balls of the feet on the mat), shoulders
// over the elbows, body straight from the shoulders to the knees. Legs are posed by FK here, then the ankles become the
// leg contact targets (world-locked feet) and the channels are refitted to the IK.
const TUCK = 15; // toes tucked under: ankle dorsiflexed, balls of the feet on the mat
const k0 = clone(raw); delete k0.ik;
Object.assign(k0.ch, { hip_r: { flex: 10, abd: 0, rot: 0 }, hip_l: { flex: 10, abd: 0, rot: 0 }, knee_r: { flex: 60 }, knee_l: { flex: 60 }, ankle_r: { dorsi: 15 }, ankle_l: { dorsi: 15 } });
k0.root.rot.pitch = -60; k0.root.pos = [0, 22, 0];
const armC = contacts.filter((c) => c.id.startsWith('arm'));
k0.ik = { arm_r: clone(raw.ik.arm_r), arm_l: clone(raw.ik.arm_l) };
const tie = (W, q) => [q.ch.hip_l.flex - q.ch.hip_r.flex, q.ch.knee_l.flex - q.ch.knee_r.flex, q.ch.ankle_l.dorsi - q.ch.ankle_r.dorsi].map((v) => v * 2);
const kSol = B.solve(k0, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.knee_r.flex', 'ch.knee_l.flex', 'ch.ankle_r.dorsi', 'ch.ankle_l.dorsi'], [
  sphere, (W) => [(W.shoulder_r.p[0] - E.r[0]) * 2, Math.min(P.bottomOf(W, 'shank_r'), P.bottomOf(W, 'quad_r') - 0.3) * 3, P.bottomOf(W, 'foot_r') * 3],
  (W, q) => [q.ch.hip_r.flex * 0.1, (q.ch.ankle_r.dorsi - TUCK) * 0.1, Math.max(0, q.ch.ankle_r.dorsi - 33) * 3], tie], armC, 600);
const kneelFK = kSol.pose, Wf = L.fk(kneelFK, armC);
const AT = { r: Wf.ankle_r.p.map(B.r3), l: Wf.ankle_l.p.map(B.r3) };
for (const s of ['r', 'l']) contacts.find((c) => c.id === `leg_${s}`).handRot = P.qArr(Wf[`ankle_${s}`].q);
kneelFK.ik = Object.assign(clone(raw.ik), { leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } });
const kneel0 = kneelFK;
const Wk = L.fk(kneel0, contacts);
const KP = { r: Wk.knee_r.p.slice(), l: Wk.knee_l.p.slice() };
const plank0 = kneel0;
const TH = V.len(V.sub(Wk.hip_r.p, KP.r));
const W0 = L.fk(plank0, contacts);
// Hand spots: under the shoulders, a few cm ahead of the elbow points
const HX = +(process.env.HX || 2);
const HT = { r: [B.r3(E.r[0] + HX), P.PALM, B.r3(E.r[2] + 1)], l: [B.r3(E.l[0] + HX), P.PALM, B.r3(E.l[2] - 1)] };
const ARM_HP = L.reach(5);
const ik = (r, l) => ({ arm_r: { target: r.slice(), weight: 1 }, arm_l: { target: l.slice(), weight: 1 }, leg_r: { target: AT.r.slice(), weight: 1 }, leg_l: { target: AT.l.slice(), weight: 1 } });
const sphereOf = (s) => (W) => [(V.len(V.sub(W[`shoulder_${s}`].p, E[s])) - P.UA) * 6];
const straightOf = (s, d = ARM_HP) => (W) => [(V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - d) * 6];
// Body solves on the root (x, y, pitch, roll): high plank, and right hand + left forearm.
function body(objs, ikT, seed, twist = false) {
  const p = clone(seed || kneel0); p.ik = ikT;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, p.ch[j]);
  const paths = ['root.pos.0', 'root.pos.1', 'root.rot.pitch'].concat(twist ? ['ch.spine_t12.rot', 'ch.spine_t6.rot', 'ch.spine_l5.rot', 'ch.spine_t12.latFlex', 'ch.spine_l5.latFlex', 'ch.spine_t6.latFlex'] : []);
  const reg = (W, q) => twist ? [(q.ch.spine_t12.rot - q.ch.spine_t6.rot) * 0.2, q.ch.spine_l5.rot * 0.1, q.ch.spine_t12.latFlex * 0.03, q.ch.spine_l5.latFlex * 0.03, q.ch.spine_t6.latFlex * 0.03, Math.max(0, Math.abs(q.ch.spine_t12.latFlex) - 14) * 3, Math.max(0, Math.abs(q.ch.spine_l5.latFlex) - 19) * 3, Math.max(0, Math.abs(q.ch.spine_t6.latFlex) - 11) * 3, Math.max(0, Math.abs(q.ch.spine_t12.rot) - 24) * 3, Math.max(0, Math.abs(q.ch.spine_t6.rot) - 24) * 3, Math.max(0, Math.abs(q.ch.spine_l5.rot) - 5.5) * 3] : [];
  const s = B.solve(p, paths, [...objs, reg], contacts, 800);
  return { pose: s.pose, cost: s.cost };
}


const MID_ELB = 25;
const LEGLEN = V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset);
const reachFeet = (W) => ['r', 'l'].map((s) => (V.len(V.sub(W[`hip_${s}`].p, KP[s])) - TH) * 6);
const HP = body([straightOf('r'), straightOf('l'), reachFeet, (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.5]], ik(HT.r, HT.l));
const avg = clone(HP.pose); { const a = plank0.root, b = HP.pose.root; avg.root.pos = a.pos.map((v, i) => B.r3((v + b.pos[i]) / 2)); avg.root.rot = { pitch: B.r3((a.rot.pitch + b.rot.pitch) / 2) }; }
const MID = body([straightOf('r', L.reach(MID_ELB)), sphereOf('l'), (W) => V.sub(W.elbow_l.p, E.l).map((v) => v * 3), reachFeet, (W) => [(W.shoulder_l.p[0] - E.l[0]) * 0.3, (W.shoulder_r.p[0] - HT.r[0]) * 0.3], (W, q) => [(q.root.rot.pitch - avg.root.rot.pitch) * 0.1, (q.root.pos[0] - avg.root.pos[0]) * 0.1]], ik(HT.r, WT.l), avg, true);
const fp = clone(plank0); fp.ik = ik(WT.r, WT.l);
// half way through the press: right elbow about 75 degrees, left elbow pinned
const avg2 = clone(MID.pose); { const a = plank0.root, b = MID.pose.root; avg2.root.pos = a.pos.map((v, i) => B.r3((v + b.pos[i]) / 2)); avg2.root.rot = { pitch: B.r3((a.rot.pitch + b.rot.pitch) / 2) }; for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) for (const c of ['rot', 'latFlex']) avg2.ch[j][c] = B.r3(MID.pose.ch[j][c] / 2); }
const PRESS = body([straightOf('r', L.reach(75)), sphereOf('l'), (W) => V.sub(W.elbow_l.p, E.l).map((v) => v * 3), reachFeet, (W, q) => [(q.root.rot.pitch - avg2.root.rot.pitch) * 0.1, (q.root.pos[0] - avg2.root.pos[0]) * 0.1]], ik(HT.r, WT.l), avg2, true);
// Arm states on a body: planted at a target (weight 1, channels fitted), or hovering (weight 0, channels fitted to a
// target lifted `up` cm).
function arm(p, s, target, w, up = 0) {
  const q = clone(p); q.ik[`arm_${s}`] = { target: V.add(target, [0, up, 0]).map(B.r3), weight: 1 };
  const f = P.fitArm(q, s, contacts, `arm_${s}`);
  if (!w) { f.ik[`arm_${s}`] = { target: target.slice(), weight: 0 }; } else f.ik[`arm_${s}`] = { target: target.slice(), weight: 1 };
  return f;
}
const fitLegs = (p) => P.fitLeg(P.fitLeg(p, 'r', contacts), 'l', contacts);
const both = (p, r, l) => fitLegs(arm(arm(p, 'r', r[0], r[1], r[2]), 'l', l[0], l[1], l[2]));
// Right-lead rep (the left-lead rep is its mirror image)
const mid = MID.pose, hp = HP.pose;
const R = {
  fp: both(fp, [WT.r, 1], [WT.l, 1]),
  rUp: both(fp, [WT.r, 0, 7], [WT.l, 1]),             // right forearm lifts
  rHH: both(fp, [HT.r, 0, 5], [WT.l, 1]),              // right hand over its spot
  rHand: both(fp, [HT.r, 1], [WT.l, 1]),              // right hand planted by the shoulder, elbow bent
  press: both(PRESS.pose, [HT.r, 1], [WT.l, 1]),
  mid: both(mid, [HT.r, 1], [WT.l, 1]),               // pressed up on the right hand, left forearm down
  lUp: both(mid, [HT.r, 1], [WT.l, 0, 7]),            // left forearm lifts
  lHH: both(mid, [HT.r, 1], [HT.l, 0, 5]),
  lHand: both(mid, [HT.r, 1], [HT.l, 1]),             // left hand planted
  hp: both(hp, [HT.r, 1], [HT.l, 1]),                 // high plank
  rLift: both(hp, [HT.r, 0, 9], [HT.l, 1]),           // right hand lifts
  rHover: both(mid, [WT.r, 0, 5], [HT.l, 1]),         // body lowers onto the left hand side... (mirror of mid)
};
// Down phase mirrors the up phase sides: right forearm + left hand. Build its body as the mirror of `mid`.
const midM = CB.mirror(mid);
Object.assign(R, {
  rHover: both(midM, [WT.r, 0, 8], [HT.l, 1]),
  rFore: both(midM, [WT.r, 1], [HT.l, 1]),            // right forearm down, left hand still planted
  lLift: both(midM, [WT.r, 1], [HT.l, 0, 9]),         // left hand lifts
  lMid: both(CB.mirror(PRESS.pose), [WT.r, 1], [HT.l, 0, 10]),
  lHover: both(fp, [WT.r, 1], [WT.l, 0, 8]),          // body back level, left forearm hovering
});
const poses = {}; for (const [n, p] of Object.entries(R)) { poses[`a_${n}`] = p; poses[`b_${n}`] = CB.mirror(p); }
delete poses.b_fp; poses.fp = poses.a_fp; delete poses.a_fp;
const seq = ['rUp', 'rHH', 'rHand', 'press', 'mid', 'lUp', 'lHH', 'lHand', 'hp'], down = ['rLift', 'rHover', 'rFore', 'lLift', 'lMid', 'lHover'];
const UPT = [0.25, 0.42, 0.55, 0.75, 0.95, 1.2, 1.37, 1.5, 1.8], DNT = [0.25, 0.6, 0.85, 1.1, 1.3, 1.5];
const keyframes = [{ t: 0, pose: 'fp' }, { t: 0.8, pose: 'fp' }];
const rep = (pre, t0, t1) => { seq.forEach((n, i) => keyframes.push({ t: +(t0 + UPT[i]).toFixed(2), pose: `${pre}_${n}` })); keyframes.push({ t: +(t0 + 2.2).toFixed(2), pose: `${pre}_hp` }); down.forEach((n, i) => keyframes.push({ t: +(t1 + DNT[i]).toFixed(2), pose: `${pre}_${n}` })); keyframes.push({ t: +(t1 + 1.8).toFixed(2), pose: 'fp' }); };
rep('a', 0.8, 3.0); keyframes.push({ t: 5.2, pose: 'fp' }); rep('b', 5.2, 7.4); keyframes.push({ t: 10, pose: 'fp' });
const ex = H.module_(meta, contacts, poses, keyframes);
const onFore = (s) => (pz) => pz.ik[`arm_${s}`].weight >= 0.999 && V.len(V.sub(pz.ik[`arm_${s}`].target, WT[s])) < 0.01;
const sw = P.sweep(ex, [...['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s], when: onFore(s) })), ...['r', 'l'].map((s) => ({ joint: `knee_${s}`, p: KP[s] }))]);
K7.finish('kneeling-dynamic-plank', ex, { lo: 2, hi: 3, extra: [sw.drift > 1.0 && `drift ${JSON.stringify(sw)}`] });
console.log('  sweep', JSON.stringify(sw), 'HP cost', HP.cost.toFixed(4), 'MID cost', MID.cost.toFixed(4), 'PRESS cost', PRESS.cost.toFixed(4));
