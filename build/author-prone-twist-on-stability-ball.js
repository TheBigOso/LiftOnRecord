// Prone Twist On Stability Ball:
// a high plank with the hands under the shoulders (planted) and the shins on top
// of a 55 cm stability ball, body in one line. Keeping the shoulders square to the floor, rotate the hips and legs to the
// right so the ball rolls under the shins (the pelvis turning about the long axis of the body, the twist taken through
// the spine), return to the middle, then rotate to the left and back. Both sides in one loop. Base: build/families/prone.js
// plank (as author-stability-pull-in-to-wall.js); the rolling ball of src/gear/g3attach-balls.js mounted between the ankles.
// Each key solves root x / y / pitch and the thoracic twist so the support arms stay straight, the shoulder line stays
// level and the ankles stay at ball-top height.
const F8 = require('./families/b8-51');
const { L, V, R, rig, r1, clone, H33, G } = F8;
const B38 = require('./families/b7-38');
const P = B38.P;
const ID = 'prone-twist-on-stability-ball';
const m = F8.meta({
  id: ID, name: 'Prone Twist On Stability Ball', url: '',
  aliases: ['Stability ball plank hip twist', 'Swiss ball prone rotation', 'Ball plank twist'],
  bodyPart: 'Waist (obliques)', secondary: ['Waist (abdominals)', 'Shoulders'], equipment: ['Stability ball'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk rotation in a plank)', plane: 'Transverse', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['obliques*', 'rectus_abdominis'], synergist: ['core', 'serratus*', 'iliopsoas*'], stabilizer: ['ant_deltoid*', 'triceps*', 'pecs*', 'glute_med*'] },
  notes: { obliques: 'Rotate the pelvis under the still chest and control the return (clinical opinion).', rectus_abdominis: 'Holds the plank line on the ball.', serratus: 'Keeps the shoulder blades on the ribs over the hands.', ant_deltoid: 'Holds the arms in the plank.' },
  breathing: ['Exhale as you twist, inhale as you return to the middle.', 'About 1 s each way'],
  rx: ['2-3', '8-12 per side', 'Controlled', '2-3 times a week', 'Bigger rotation or a pause at each side.'],
  phases: [['setup', 'Plank on the ball', 0, 0.6, 'natural', 0.3, 'Hands under the shoulders, shins on the ball, body in one line.'],
    ['right', 'Twist right', 0.6, 1.6, 'exhale', 1, 'Rotate the hips and legs to the right, the ball rolling under the shins; shoulders stay square.'],
    ['middle', 'Back to the middle', 1.6, 2.4, 'inhale', 0.5, 'Rotate back to the plank.'],
    ['left', 'Twist left', 2.4, 3.4, 'exhale', 1, 'Rotate the hips and legs to the left.'],
    ['reset', 'Back to the middle', 3.4, 4.4, 'inhale', 0.3, 'Back to the plank; repeat.']],
  mistakes: [['Shoulders rotating with the hips', 'Keep the chest square to the floor over the hands.'], ['Hips sagging', 'Brace and keep the body long.'], ['Rolling off the ball', 'Small rotations first; keep the shins centred.'], ['Shrugging', 'Push the floor away.']],
  kin: [['Pelvis rotation', 'Hips turn under a still chest (common coaching)', []], ['Body line', 'Straight plank on the ball (clinical opinion)', ['escamilla2016']], ['Support', 'Hands under the shoulders, arms straight', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2016', 'behm2010'],
  safety: { cautions: ['Use a burst-resistant ball.', 'Wrist or shoulder pain: forearm plank version.'], modify: ['Smaller rotation.'], regressions: ['Plank with the shins on the ball, no twist.'], progressions: ['Bigger rotation with a pause.', 'Feet only on the ball.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -35, pitch: 22, label: '3/4' } }, planted: ['arm_r', 'arm_l'], still: [], measure: 'trunkFlexion',
});
const BALL_D = 55, SQ = 0.04, ELB = 8;
const pl = P.plank();
const contacts = pl.contacts;
const HT = { r: pl.pose.ik.arm_r.target, l: pl.pose.ik.arm_l.target };
const ARM_D = L.reach(ELB);
const ANK_Y = r1(BALL_D * (1 - SQ) + 3.6);
const mid = (W, a, b) => V.scale(V.add(W[a].p, W[b].p), 0.5);
let seedSpine = 0, OFF = null;
const ballC = (W) => G.toWorld(W, 'pelvis', OFF);
const hipTilt = (W) => Math.atan2(W.hip_l.p[1] - W.hip_r.p[1], W.hip_r.p[2] - W.hip_l.p[2]) / R.DEG;
function key(th) {
  const p = clone(pl.pose);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 4, abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: 6 }; p.ch[`ankle_${s}`] = { dorsi: -50 }; }
  p.root.rot = { pitch: p.root.rot.pitch, yaw: 0, roll: 0 };
  p.ch.spine_l5 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t12 = { rot: seedSpine, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: seedSpine, flex: 0, latFlex: 0 };
  P.head(p, -6); p.ch.sc_r = { protract: 6, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  const sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch', 'root.rot.yaw', 'root.rot.roll', 'ch.spine_t12.rot', 'ch.spine_t6.rot', 'ch.spine_l5.rot'], [
    (W) => [(V.len(V.sub(W.shoulder_r.p, HT.r)) - ARM_D) * 4, (V.len(V.sub(W.shoulder_l.p, HT.l)) - ARM_D) * 4, (OFF ? (ballC(W)[1] - BALL_D * (1 - SQ) / 2) : (mid(W, 'ankle_r', 'ankle_l')[1] - ANK_Y)) * 3, (W.shoulder_r.p[0] - HT.r[0]) * 2, (W.shoulder_r.p[1] - W.shoulder_l.p[1]) * 3, (mid(W, 'shoulder_r', 'shoulder_l')[2]) * 3, (hipTilt(W) - th) * 0.5, mid(W, 'ankle_r', 'ankle_l')[2] * 0.02],
    (W, q) => [(q.ch.spine_t12.rot - q.ch.spine_t6.rot) * 2, (q.ch.spine_l5.rot - q.ch.spine_t6.rot * 0.24) * 2],
  ], { iters: 600, contacts });
  let q = sol.pose; q.ik = clone(pl.pose.ik); seedSpine = q.ch.spine_t6.rot; q.root.rot = { pitch: r1(q.root.rot.pitch), yaw: r1(q.root.rot.yaw), roll: r1(q.root.rot.roll) };
  q = P.fitAll(q, contacts); q.__cost = sol.cost;
  return q;
}
const TH = 32, steps = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1];
{ const k0 = key(0), Wk = L.fk(k0, contacts); OFF = G.toLocal(Wk, 'pelvis', V.add(mid(Wk, 'ankle_r', 'ankle_l'), [-5, -(ANK_Y - BALL_D * (1 - SQ) / 2), 0])).map(r1); }
const K = {}; for (const sg of [1, -1]) { seedSpine = 0; steps.forEach((f, i) => { K[`${sg > 0 ? 'r' : 'l'}${i}`] = key(sg * TH * F8.G.ease(f)); }); }
delete K.l0;
const ball = { id: 'ball', kind: 'stability_ball', size: [BALL_D, BALL_D, BALL_D], attach: { joint: 'pelvis', offset: OFF }, params: { squash: SQ } };
const list = [[0, 'r0', K.r0], [0.6, 'r0']];
const side = (c, t0, t1, t2) => { for (let i = 1; i <= 6; i++) list.push([t0 + (t1 - t0) * i / 6, `${c}${i}`, K[`${c}${i}`]]); for (let i = 5; i >= 0; i--) list.push([t1 + (t2 - t1) * (6 - i) / 6, i ? `${c}${i}` : 'r0']); };
side('r', 0.6, 1.6, 2.4); side('l', 2.4, 3.4, 4.2); list.push([4.4, 'r0']);
const costs = Object.values(K).map((q) => q.__cost);
const { poses, keyframes } = F8.timeline(list);
H33.clampLimits(poses);
const ex = H33.assemble(m, { contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 90] }, ball] });
const SHIN = ['shank_r', 'shank_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'];
const S3 = require('./families/b3-shoulders');
const shapeById = Object.fromEntries(rig.shapes.map((s) => [s.id, s]));
const pr = { bottom: [1e9, -1e9], touch: [1e9, -1e9], body: { d: 1e9 }, sh: 0 };
const probe = (W, pose, t) => { const b = { c: ballC(W), r: BALL_D / 2 }, by = b.c[1] - b.r * (1 - SQ); pr.bottom = [Math.min(pr.bottom[0], by), Math.max(pr.bottom[1], by)];
  const leg = Math.min(...SHIN.map((id) => S3.shapeDist(W, shapeById[id], b.c) - b.r)); pr.touch = [Math.min(pr.touch[0], leg), Math.max(pr.touch[1], leg)];
  for (const id of Object.keys(shapeById)) { if (SHIN.includes(id)) continue; const d = S3.shapeDist(W, shapeById[id], b.c) - b.r; if (d < pr.body.d) pr.body = { d: r1(d), id, t: +t.toFixed(2) }; }
  pr.sh = Math.max(pr.sh, Math.abs(W.shoulder_r.p[1] - W.shoulder_l.p[1])); };
const Wt = L.fk(poses.r6, contacts);
const hipLine = (W) => Math.atan2(W.hip_r.p[1] - W.hip_l.p[1], W.hip_r.p[2] - W.hip_l.p[2]) / R.DEG;
H33.kin(ex, { 'Pelvis rotation': ['Square', `${H33.deg(Math.abs(hipLine(Wt)))} hip-line tilt each way (spine twist ${H33.deg(poses.r6.ch.spine_t12.rot + poses.r6.ch.spine_t6.rot + poses.r6.ch.spine_l5.rot)})`],
  'Body line': ['Straight on the ball', 'Unchanged'], Support: [`Hands under the shoulders, elbows ${H33.deg(poses.r0.ch.elbow_r.flex)}`, 'Unchanged'], Tempo: ['0.6 s plank', '1 s each way, 0.8 s back'] });
F8.done(ex, m, { probe, fails: () => [Math.max(...costs) > 2 && `key solve cost ${Math.max(...costs).toFixed(2)}`, (Math.abs(pr.bottom[0]) > 1.5 || Math.abs(pr.bottom[1]) > 1.5) && `ball leaves the floor ${pr.bottom.map(r1)}`, pr.touch[0] < -2.5 && `legs sink into the ball ${r1(pr.touch[0])}`, pr.touch[1] > 2.5 && `legs off the ball ${r1(pr.touch[1])}`, pr.body.d < -0.5 && `body into the ball ${JSON.stringify(pr.body)}`].filter(Boolean) });
console.log('  ', JSON.stringify({ bottom: pr.bottom.map(r1), touch: pr.touch.map(r1), body: pr.body, sh: r1(pr.sh), costs: costs.map((c) => +c.toFixed(3)), hip: r1(hipLine(Wt)), spine: [poses.r6.ch.spine_l5.rot, poses.r6.ch.spine_t12.rot, poses.r6.ch.spine_t6.rot] }));
