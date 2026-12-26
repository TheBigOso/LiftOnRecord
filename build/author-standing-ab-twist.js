// Standing Ab Twist: standing
// tall, feet hip width and planted, knees soft, fingertips lightly behind the head with the elbows wide. Turn the
// shoulders to the right about 40 degrees, back through the middle and to the left, under control, while the pelvis
// keeps facing forward (rotation shared by L5, T12 and T6 within the rig limits; the head turns a little with the
// trunk). Two turns each way per loop. Bilateral. Standing base and cradle from family b7-35 stander (lunge family feet,
// core-b cradle solved per side).
const L = require('./lib');
const { V } = L;
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/standing-ab-twist.json');

const S = F.stander();
const ROT = 42;
const poses = { mid: S.key({ arms: 'cradle' }) };
for (const [n, r] of [['r1', 0.5], ['r2', 1], ['r3', 1.04]]) poses[n] = S.key({ rot: ROT * r, arms: 'cradle', neck: 0.18 });
for (const [n, r] of [['l1', 0.5], ['l2', 1], ['l3', 1.04]]) poses[n] = S.key({ rot: -ROT * r, arms: 'cradle', neck: 0.18 });
const keyframes = [[0, 'mid'], [0.6, 'mid']];
let t = 0.6;
for (let i = 0; i < 2; i++) {
  keyframes.push([t + 0.45, 'r1'], [t + 0.9, 'r2'], [t + 1.15, 'r3'], [t + 1.6, 'r1'], [t + 2.0, 'mid'], [t + 2.45, 'l1'], [t + 2.9, 'l2'], [t + 3.15, 'l3'], [t + 3.6, 'l1'], [t + 4.0, 'mid']);
  t += 4.0;
}
keyframes.push([9.0, 'mid']);
const ex = F.mod(meta, poses, F.kf(keyframes), S.contacts);
F.setMeasure(ex, 'trunkFlexion', 2, 2);
const rep = CA.scan(ex, { elbowGap: (W) => V.len(V.sub(W.elbow_r.p, W.elbow_l.p)) });
const p3 = poses.r3, rot = p3.ch.spine_l5.rot + p3.ch.spine_t12.rot + p3.ch.spine_t6.rot;
const W0 = L.fk(poses.mid, S.contacts);
F.setKin(ex, 'Trunk rotation', 'Facing forward', `${F.deg(rot)} each way (lumbar ${F.deg(p3.ch.spine_l5.rot)}, thoracic ${F.deg(p3.ch.spine_t12.rot + p3.ch.spine_t6.rot)})`);
F.setKin(ex, 'Pelvis and feet', 'Square, feet hip width and planted', 'Unchanged (the hips do not turn)');
F.setKin(ex, 'Arms', `Fingertips behind the head, elbows ${Math.round(V.len(V.sub(W0.elbow_r.p, W0.elbow_l.p)))} cm apart`, 'Unchanged; the elbows turn with the chest');
F.setKin(ex, 'Tempo', 'Stand 0.6 s', 'About 1 s to each side with a short pause, two turns each way');
F.report('standing-ab-twist', ex, rep);
