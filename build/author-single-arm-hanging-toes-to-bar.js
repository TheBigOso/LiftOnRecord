// Single Arm Hanging Toes to Bar:
// hang from the pull-up bar with the right hand only (overhand, shoulder engaged), left arm by the side; raise the straight
// legs, curling the pelvis and flexing the spine, until the toes come up toward the bar; lower under control; two reps.
// Pull-up bar, right-hand grip and hang from author-hanging-straight-leg-raise.js (left hand released). Each key is
// re-seated (root position, pitch and roll) so the right arm stays at hanging length under the hand and the body's centre
// of mass stays under the hand (b5-barkb com).
const B = require('./families/b8-53');
const { r1, clone, dg, L, V } = B;
const KB = require('./families/b5-barkb');
const meta = B.meta('single-arm-hanging-toes-to-bar');
const S = B.src('hanging-straight-leg-raise'), C = [S.contacts[0]], hang0 = S.poses.set;
const HAND = hang0.ik.arm_r.target, LMAX = L.UA + L.FA;
const BAR_Y = HAND[1] + 2.5, PT = 48;
function key(f) {
  const p = clone(hang0); delete p.ik.arm_l;
  const hip = 5 + 132 * f, sp = [12 * f, 12 * f, 8 * f];
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hip), abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(5 - 2 * f) }; p.ch[`ankle_${s}`] = { dorsi: r1(-15 - 10 * f) }; }
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, flex: r1(sp[i]), latFlex: 0 }; });
  p.ch.neck_c7 = { rot: 0, flex: r1(8 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(6 * f) };
  p.ch.shoulder_l = { plane: -15, elev: r1(30 + 10 * f), axial: 0 }; p.ch.elbow_l = { flex: 15 }; p.ch.wrist_l = { pron: 0, flex: 0, dev: 0 }; p.ch.sc_l = { protract: 2, elevate: 2 };
  p.root.rot = { pitch: r1(PT * f), yaw: 0, roll: 0 }; p.root.pos[2] = 18;
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch', 'root.rot.roll'], [
    (W) => [(V.len(V.sub(W.shoulder_r.p, HAND)) - 0.975 * LMAX) * 5],
    (W) => { const c = KB.com(W); return [(c[0] - HAND[0]) * 1.5, (c[2] - HAND[2]) * 1.5]; },
    L.obj.reg('root.rot.roll', 0, 0.05), L.obj.reg('root.rot.pitch', PT * f, 0.02)], { contacts: C }).pose;
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 0.92, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = key(f); });
poses.hold = key(1);
const up = (ph) => FS.slice(1).map((f, i) => [`k${i + 1}`, ph, (i + 1) / (FS.length - 1)]);
const dn = (ph) => [5, 4, 3, 2, 1, 0].map((i, j) => [`k${i}`, ph, (j + 1) / 6]);
const list = [['k0', 'setup', 0], ['k0', 'setup', 1], ...up('up1'), ...dn('down1'), ...up('up2'), ...dn('down2'), ['k0', 'reset', 1], ['k0', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const Wt = L.fk(poses.k6, C), W0 = L.fk(poses.k0, C);
const toeBar = r1(Math.hypot(Wt.toe_r.p[0] - HAND[0], Wt.toe_r.p[1] - BAR_Y));
const AG = require('./families/b6-20');
const gap = Math.min(AG.shapeGap(Wt, ['hand_l', 'forearm_l', 'upperarm_l'], ['thigh_l', 'quad_l', 'shank_l', 'calf_l', 'foot_l']).d, AG.shapeGap(Wt, ['shank_r', 'foot_r', 'shank_l', 'foot_l'], ['upperarm_r', 'forearm_r', 'head']).d);
const comErr = r1(Math.hypot(KB.com(Wt)[0] - HAND[0], KB.com(Wt)[2] - HAND[2]));
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(poses.k0.ch.hip_r.flex)}° hanging`, `≈${Math.round(poses.k6.ch.hip_r.flex)}° with spine flexion ${dg(12 + 12 + 8)} and the pelvis tipped back ${dg(poses.k6.root.rot.pitch)}; toes ${toeBar} cm from the bar`],
  'Grip arm': [`Hanging, centre of mass under the right hand`, `Arm at ${r1(V.len(V.sub(Wt.shoulder_r.p, HAND)))} cm shoulder to wrist (straight); centre of mass within ${comErr} cm of the hand line`],
  Tempo: ['Hang 0.8 s', '1.5 s up, 1.5 s down, two reps'],
}, extra: [[gap > -0.5, `limbs collide (${gap})`], [toeBar < 30, `toes far from the bar (${toeBar})`]] });
console.log('  toe-bar', toeBar, 'gap', gap, 'com', comErr, 'pitch', poses.k6.root.rot.pitch, 'roll', poses.k6.root.rot.roll);
