// Stability Pull In to Wall: a
// stability ball pull-in (knee tuck). High plank with the hands under the shoulders (planted) and the shins on top of a
// 55 cm ball, body in one straight line; the knees pull in toward the chest (hips and knees flex, the hips rise a little)
// while the ball rolls forward under the feet, squeeze, then the legs extend and the ball rolls back. The "to wall" part of
// the title could not be checked (page not readable), so this is the standard floor version. Gear: the rolling ball of
// src/gear/g3attach-balls.js mounted between the ankles (its centre follows the ankle midpoint, so the ankles are kept at a
// constant height and the ball rolls along the floor). Each key solves root x / y / pitch for a straight support arm,
// the shoulders over (then a little ahead of) the hands, and the ankles at the ball-top height.
const F = require('./families/b7-38');
const { L, V, R, rig, r1, clone, H, P } = F;
const G = require('./families/gear-g3attach');
const meta = require('./meta/stability-pull-in-to-wall.json');

const BALL_D = 55, SQ = 0.04, ELB = 5;
const pl = P.plank();
const contacts = pl.contacts;
const HT = { r: pl.pose.ik.arm_r.target, l: pl.pose.ik.arm_l.target };
const ARM_D = L.reach(ELB);
const ANK_Y = r1(BALL_D * (1 - SQ) + 3.6);   // ankle joint over the ball top (lower shank capsule radius plus a little)
const mid = (W, a, b) => V.scale(V.add(W[a].p, W[b].p), 0.5);
function key(f) {
  const p = clone(pl.pose);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(98 * f), abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(4 + 116 * f) }; p.ch[`ankle_${s}`] = { dorsi: r1(-50 - 15 * f) }; }
  p.ch.spine_l5 = { rot: 0, flex: r1(12 * f), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(8 * f), latFlex: 0 };
  P.head(p, -6 + 10 * f);
  p.ch.sc_r = { protract: r1(6 + 4 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  const sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
    (W) => [(V.len(V.sub(W.shoulder_r.p, HT.r)) - ARM_D) * 4, (mid(W, 'ankle_r', 'ankle_l')[1] - ANK_Y) * 3, (W.shoulder_r.p[0] - (HT.r[0] + 1 * f)) * 2],
  ], { iters: 500, contacts });
  let q = sol.pose; q.ik = clone(pl.pose.ik);
  q = P.fitAll(q, contacts);
  return q;
}
const ph = F.phaseEnds(meta);
const fs = [0, 0.2, 0.4, 0.6, 0.8, 1], K = fs.map(key);
const W0 = L.fk(K[0], contacts);
const ball = G.rollingBall(W0, 'ankle_r', 'ankle_l', V.add(mid(W0, 'ankle_r', 'ankle_l'), [-5, -(ANK_Y - BALL_D * (1 - SQ) / 2), 0]), { d: BALL_D, squash: SQ });
const list = [[0, 'k0', K[0]], [ph.setup, 'k0']];
fs.slice(1).forEach((f, i) => list.push([ph.setup + (ph.in - ph.setup) * F.ease((i + 1) / 5), `k${i + 1}`, K[i + 1]]));
list.push([ph.hold, 'k5']);
for (let i = 4; i >= 0; i--) list.push([ph.hold + (ph.out - ph.hold) * F.ease((5 - i) / 5), `k${i}`]);
list.push([ph.rest, 'k0']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 70] }, ball];
// ball checks through the loop: bottom on the floor, legs resting on (not sunk into) the ball, rest of the body clear
const SHIN = ['shank_r', 'shank_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'];
const S3 = require('./families/b3-shoulders');
const shapeById = Object.fromEntries(rig.shapes.map((s) => [s.id, s]));
const tl = R.buildTimeline(ex); let touchAt = null, bottom = [1e9, -1e9], touch = [1e9, -1e9], body = 1e9, bodyId = null, roll = [1e9, -1e9];
for (let i = 0; i <= 200; i++) {
  const W = R.evalPose(rig, tl.pose(tl.duration * i / 200), contacts), b = G.rollingBallAt(W, ball), by = b.c[1] - b.r * (1 - SQ);
  bottom = [Math.min(bottom[0], by), Math.max(bottom[1], by)]; roll = [Math.min(roll[0], b.c[0]), Math.max(roll[1], b.c[0])];
  const ds = SHIN.map((id) => S3.shapeDist(W, shapeById[id], b.c) - b.r), leg = Math.min(...ds); if (leg < touch[0]) touchAt = [SHIN[ds.indexOf(leg)], +(tl.duration * i / 200).toFixed(2)]; touch = [Math.min(touch[0], leg), Math.max(touch[1], leg)];
  for (const sh of rig.shapes) { const ids = sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]; for (const id of ids) { if (SHIN.includes(id) || !shapeById[id]) continue; const d = S3.shapeDist(W, shapeById[id], b.c) - b.r; if (d < body) { body = d; bodyId = id; } } }
}
const Wt = L.fk(poses.k5, contacts);
const line = (W) => 180 - V.angle(V.sub(mid(W, 'shoulder_r', 'shoulder_l'), mid(W, 'hip_r', 'hip_l')), V.sub(mid(W, 'ankle_r', 'ankle_l'), mid(W, 'hip_r', 'hip_l')));
const set = F.H.setKin(ex);
set('Body line', 'setup', `Shoulder-hip-ankle ${F.deg(line(W0))} off straight`); set('Body line', 'peak', `Hips ${r1(mid(Wt, 'hip_r', 'hip_l')[1] - mid(W0, 'hip_r', 'hip_l')[1])} cm higher in the tuck`);
set('Knee tuck', 'setup', 'Legs straight'); set('Knee tuck', 'peak', `Hip flexion ${F.deg(poses.k5.ch.hip_r.flex)}, knees ${F.deg(F.H.kneeOf(Wt, 'r'))}`);
set('Support', 'setup', `Hands under the shoulders, elbows ${F.deg(F.P.elbowAngle(W0, 'r'))}`); set('Support', 'peak', `Shoulders ${r1(Wt.shoulder_r.p[0] - HT.r[0])} cm ahead of the wrists`);
set('Ball', 'setup', `${BALL_D} cm ball under the lower shins`); set('Ball', 'peak', `Rolls ${r1(roll[1] - roll[0])} cm toward the hands`);
set('Tempo', 'setup', `${ph.setup} s plank`); set('Tempo', 'peak', '1.1 s in, 0.5 s squeeze, 1.4 s out');
F.finish(ex, 'stability-pull-in-to-wall', { measure: 'hipFlexion', bad: [Math.abs(bottom[0]) > 0.8 || Math.abs(bottom[1]) > 0.8 ? `ball leaves the floor ${bottom}` : null, touch[0] < -2 ? `legs sink into the ball ${touch[0].toFixed(1)}` : null, touch[1] > 2 ? `legs lift off the ball ${touch[1].toFixed(1)}` : null, body < -0.5 ? `body into the ball ${bodyId} ${body.toFixed(1)}` : null].filter(Boolean) });
console.log('  ball bottom', bottom.map((v) => v.toFixed(2)), 'leg gap', touch.map((v) => v.toFixed(2)), touchAt, 'body', body.toFixed(1), bodyId, 'roll', (roll[1] - roll[0]).toFixed(1));
