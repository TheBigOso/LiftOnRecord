// Seated Twist (Straight Arm):
// seated on the mat, knees bent, feet flat (planted), trunk leaned back about 40 degrees with a long spine, both arms
// straight out in front of the chest with the palms together. Turn the trunk and the straight arms to the right about 45
// degrees, back through the middle and to the left; the arms stay straight and travel with the chest, the hands at
// shoulder height. Pelvis and feet still; two turns each way per loop. Bilateral. Seated base from family b7-35
// seatedLean (author-russian-twist.js set-up); arms solved onto a clasp point in the upper-chest frame.
const L = require('./lib');
const { V } = L;
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/seated-twist-straight-arm.json');

const S = F.seatedLean({ lean: 40, knee: 95 });
const D = 44;
let G = null;
const mid0 = S.clasp(S.base, { d: D, a: 0, h: -4, flex: 6 });
G = { r: F.armOf(mid0, 'r'), l: F.armOf(mid0, 'l') };
const elb = (q) => { const W = L.fk(q, S.contacts); return Math.max(...['r', 'l'].map((s) => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p)))); };
// clasp distance per key: as far as the near arm stays within about 20 degrees of straight
function at(theta, k = {}) {
  const tp = S.turn(S.base, theta, { lat: k.lat || 0 }), mk = (d) => S.clasp(tp, { d, a: k.extra || 0, h: -4, flex: 6, guess: G });
  let lo = 36, hi = 50;
  for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (elb(mk(m)) > 12) lo = m; else hi = m; }
  return mk(hi);
}
const mid = at(0);
const poses = { mid, R1: at(22, { extra: 2 }), R: at(44, { extra: 3, lat: 4 }), Rh: at(46, { extra: 3, lat: 4.5 }), L1: at(-22, { extra: -2 }), L: at(-44, { extra: -3, lat: -4 }), Lh: at(-46, { extra: -3, lat: -4.5 }) };
const keyframes = [[0, 'mid'], [0.8, 'mid']];
let t = 0.8;
for (let i = 0; i < 2; i++) {
  keyframes.push([t + 0.45, 'R1'], [t + 0.9, 'R'], [t + 1.15, 'Rh'], [t + 1.6, 'R1'], [t + 2.0, 'mid'], [t + 2.45, 'L1'], [t + 2.9, 'L'], [t + 3.15, 'Lh'], [t + 3.6, 'L1'], [t + 4.0, 'mid']);
  t += 4.0;
}
keyframes.push([9.4, 'mid']);
const ex = F.mod(meta, poses, F.kf(keyframes), S.contacts);
F.setMeasure(ex, 'trunkFlexion', 2, 2);
const rep = CA.scan(ex, { handsGap: (W) => V.len(V.sub(W.wrist_r.p, W.wrist_l.p)), elbowR: (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)) });
const Wm = L.fk(mid, S.contacts), ph = poses.Rh, rot = ph.ch.spine_l5.rot + ph.ch.spine_t12.rot + ph.ch.spine_t6.rot;
F.setKin(ex, 'Trunk lean', `${F.deg(V.angle(V.sub(Wm.neck_c7.p, Wm.pelvis.p), [0, 1, 0]))} back from vertical`, 'Held through the turns');
F.setKin(ex, 'Trunk rotation', 'Facing the knees', `${F.deg(rot)} each way, the arms turning about ${F.deg(rot + 3)} with the chest`);
F.setKin(ex, 'Arms', `Straight (elbows ${F.deg(rep.elbowR[0])}-${F.deg(rep.elbowR[1])}), palms together at shoulder height`, 'Unchanged; the hands stay in front of the breastbone line');
F.setKin(ex, 'Tempo', 'Sit 0.8 s', 'About 1 s to each side with a short pause, two turns each way');
F.report('seated-twist-straight-arm', ex, rep, [rep.handsGap[1] > 9 && 'hands come apart']);
if (process.env.DBG) for (const [n, q] of Object.entries(poses)) { const W = L.fk(q, S.contacts); console.log(n, V.len(V.sub(W.wrist_r.p, W.wrist_l.p)).toFixed(1), elb(q).toFixed(0)); }
