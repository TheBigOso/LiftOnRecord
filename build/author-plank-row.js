// Plank Row:
// high plank, palms flat under the shoulders, feet wider than the hips on the balls of the feet,
// body in one line. The right hand lifts off the floor and rows to the lower ribs (elbow close, shoulder blade back) with
// no weight, returns to the floor; then the left. The plank (root, legs, trunk) is held still; the support palm stays
// planted, the rowing hand's contact is released (weight 0) while it is off the floor. Plank solve from push.js; row path
// from b3-back rowArm (as author-dumbbell-renegade-row.js), mirrored to the left arm.
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const B = require('./families/b3-back');
const H = require('./families/b4-hinges');
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/plank-row.json');

const HZ = 18, AZ = 19;
const X = require('./families/b6-14');
const PP = makePush({ handY: 0, handZ: HZ, ankleZ: AZ, footTilt: -8, flarePole: [-1, 0.2, 0.5] });
let handX = r1(L.fk(PP.base).wrist_r.p[0]), plank;
for (let i = 0; i < 6; i++) { plank = PP.key(handX, { armD: L.reach(6), u: 0 }).pose; const e = L.fk(plank, PP.contacts).shoulder_r.p[0] - handX - 2; if (Math.abs(e) < 0.2) break; handX = r1(handX + e); }
const contacts = PP.contacts;
// fingers turned out 25 degrees (keeps the fitted wrist deviation inside the rig range)
contacts[0].handRot = X.handYaw('r', -25); contacts[1].handRot = X.handYaw('l', -25);
let base = H.fitArm(plank, 'r', contacts, 'arm_r'); console.log('  fit', JSON.stringify(base.__fit)); base = H.fitArm(base, 'l', contacts, 'arm_l'); F.strip(base);
// the fitted palm-flat wrist sits about 3 degrees past the extension limit: clamp (the planted hand is drawn from the contact
// orientation; the clamp only shows as a 3 degree settle when the palm peels off)
for (const sd of ['r', 'l']) base.ch[`wrist_${sd}`].flex = Math.max(-89.5, base.ch[`wrist_${sd}`].flex);
// row: elbow back along the ribs to the top, hand in a loose neutral fist position
const ROW = { top: { du: -24, dz: 6, wx: 4, wz: 1, tilt: 8 }, sc: [{ protract: 6, elevate: 0 }, { protract: -16, elevate: -1 }], hang: [0, 0], bend: 4 };
const state = {};
const row = (f) => B.wrapPose(B.rowArm(base, f, ROW, state));
const top = row(1);
const Wb = L.fk(base, contacts), Wtop = L.fk(top);
const P0 = Wb.wrist_r.p, P1 = Wtop.wrist_r.p, EL1 = Wtop.elbow_r.p, wr0 = base.ch.wrist_r, wr1 = top.ch.wrist_r;
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], N = FS.length - 1;
const ARMJ = ['sc', 'shoulder', 'elbow', 'wrist'];
const poses = { R0: base };
let guess = { plane: base.ch.shoulder_r.plane, elev: base.ch.shoulder_r.elev, axial: base.ch.shoulder_r.axial, flex: base.ch.elbow_r.flex };
FS.forEach((f, i) => {
  if (i === 0) return;
  let q;
  if (i === N) q = top;
  else {
    // wrist rises early (hand stays flat-ish near the floor), then travels back to the ribs; wrist relaxes toward neutral
    const lift = Math.min(1, f / 0.4), tgt = [P0[0] + (P1[0] - P0[0]) * F.ease(f), P0[1] + (P1[1] - P0[1]) * Math.max(F.ease(f), 0.55 * lift), P0[2] + (P1[2] - P0[2]) * f];
    const pre = clone(base);
    pre.ch.sc_r = { protract: r1(6 - 22 * f), elevate: r1(-f) };
    const w = { pron: r1(wr0.pron + (wr1.pron - wr0.pron) * f), flex: r1(wr0.flex + (wr1.flex - wr0.flex) * f), dev: r1((wr0.dev || 0) + ((wr1.dev || 0) - (wr0.dev || 0)) * f) };
    q = F.armTo(pre, 'r', tgt, { guess, wrist: w, extra: (W) => [(W.elbow_r.p[2] - (W.shoulder_r.p[2] + 4)) * 0.4] });
    guess = F.armOf(q, 'r'); F.strip(q);
  }
  const pr = clone(base), pl = clone(base);
  for (const j of ARMJ) { pr.ch[`${j}_r`] = clone(q.ch[`${j}_r`]); pl.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); }
  pr.ik.arm_r.weight = 0; pl.ik.arm_l.weight = 0;
  poses[`R${i}`] = pr; poses[`L${i}`] = pl;
});
// release keys: same channels as the plank (fitted to the planted palm), contact weight 0
const offR = clone(base); offR.ik.arm_r.weight = 0; const offL = clone(base); offL.ik.arm_l.weight = 0;
poses.offR = offR; poses.offL = offL;
const keyframes = [[0, 'R0'], [0.8, 'R0']];
for (const [s, a] of [['R', 0.8], ['L', 2.8]]) {
  keyframes.push([a + 0.08, 'R0']);
  for (let i = 1; i <= N; i++) keyframes.push([a + 0.08 + (0.72 * F.ease(i / N)), `${s}${i}`]);
  keyframes.push([a + 1.0, `${s}${N}`]);
  for (let i = N - 1; i >= 1; i--) keyframes.push([a + 1.0 + 0.85 * (1 - F.ease(i / N)), `${s}${i}`]);
  keyframes.push([a + 2.0, 'R0']);
}
keyframes.push([5.4, 'R0']);
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
F.setMeasure(ex, 'trunkFlexion', 1, 1);
const rep = CA.scan(ex, { handR: (W) => CA.minOf(W, ['hand_r', 'thumb_r']) });
const W0 = L.fk(base, contacts), W1 = L.fk(poses[`R${N}`], contacts), st = PP.stats(base);
const line = r1(180 - V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), V.sub(W0.ankle_l.p, W0.pelvis.p)));
F.setKin(ex, 'Body line', `Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`, 'Unchanged (plank held still)');
F.setKin(ex, 'Elbow flexion', `${F.deg(B.elbowOf(W0, 'r'))}, palm on the floor`, `${F.deg(B.elbowOf(W1, 'r'))} at the lower ribs, shoulder blade retracted`);
F.setKin(ex, 'Foot width', `Ankles ${2 * AZ} cm apart; hands ${2 * HZ} cm apart`, 'Unchanged');
F.setKin(ex, 'Tempo', 'Plank 0.8 s', 'About 0.8 s up, 0.2 s squeeze, 0.9 s down per side');
F.report('plank-row', ex, rep, [rep.handR[0] < -0.3 && 'rowing hand through the floor']);
