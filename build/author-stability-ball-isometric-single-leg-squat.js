// Stability Ball Isometric Single Leg Squat:
// standing on the left leg with a stability ball pinned between the
// low back and a wall behind, the right foot lifted just in front, arms reaching forward for balance. Roll down the wall
// into a single-leg squat (stance knee to about 65-75 degrees, the ball rolling up the back), hold the position
// isometrically, then press back up. Authored on the left stance leg with the right leg free (authoredSide right: the
// player mirrors). Gear: a rolling stability ball (src/gear/g3attach-balls.js, two-joint mount on the pelvis and T12, so
// it rides on the low back) and a wall. One-leg stance from build/families/gear-g3attach.js standLeg.
const F8 = require('./families/b8-51');
const { L, V, r1, clone, H33, B7, G, H } = F8;
const GA = require('./families/gear-attach');
const ID = 'stability-ball-isometric-single-leg-squat';
const m = F8.meta({
  id: ID, name: 'Stability Ball Isometric Single Leg Squat', url: '',
  aliases: ['Single-leg ball wall squat hold', 'Stability ball wall sit on one leg', 'Isometric single-leg wall ball squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Stability ball', 'Wall'], difficulty: 'Intermediate',
  mechanics: 'Compound (isometric knee and hip flexion)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['glute_med*', 'core', 'iliopsoas*', 'ant_deltoid*'] },
  notes: { quads: 'Hold the stance knee bent against the body weight (isometric).', glute_max: 'Holds the hip in the squat.', glute_med: 'Keeps the pelvis level on one leg.', iliopsoas: 'Holds the free leg up in front.', core: 'Keeps the back pressed into the ball.' },
  breathing: ['Breathe steadily through the hold; do not hold the breath.', 'About 1.2 s down, 3.2 s hold, 1.2 s up'],
  rx: ['2-4', '3-5 holds of 10-30 s per leg', 'Slow down, hold, slow up', '2-3 times a week', 'Longer holds or a deeper squat.'],
  phases: [['setup', 'Ball behind the low back', 0, 0.6, 'natural', 0.2, 'Stand on the left leg with the ball between the low back and the wall, right foot just off the floor, arms forward.'],
    ['lower', 'Roll down', 0.6, 1.8, 'inhale', 0.7, 'Bend the stance knee and roll the ball up the back until the knee is about 70 degrees.'],
    ['hold', 'Hold', 1.8, 5.0, 'natural', 1, 'Hold still: knee over the foot, back against the ball.'],
    ['rise', 'Press up', 5.0, 6.2, 'exhale', 0.6, 'Press through the whole foot back up to standing.'],
    ['reset', 'Reset', 6.2, 6.8, 'natural', 0.2, 'Stand tall; switch legs after the set.']],
  mistakes: [['Knee caving inward', 'Keep the knee over the second toe.'], ['Feet too close to the wall', 'Set the foot far enough forward that the shin stays near vertical.'], ['Free foot touching down', 'Keep it hovering just off the floor.'], ['Holding the breath', 'Breathe steadily through the hold.']],
  kin: [['Stance knee', 'About 70-80 degrees in the hold (clinical opinion)', ['isosquat2016']], ['Trunk', 'Upright, back against the ball', []], ['Free leg', 'Foot just off the floor in front', []], ['Hold', 'Isometric (clinical opinion)', []]],
  sources: ['isosquat2016', 'anderson2005'],
  safety: { cautions: ['Knee pain: smaller knee bend.', 'Use a burst-resistant ball.'], modify: ['Both feet down (ball wall squat).'], regressions: ['Two-leg ball wall squat hold.'], progressions: ['Deeper hold.', 'Longer holds.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 55, pitch: 14, label: '3/4' } }, planted: ['leg_l'], still: ['ankle_l'], measure: 'kneeFlexion',
});
const BD = 55, RB = BD / 2;
const S = B7.standLegY({ x: 10, half: 9, hinge: (f) => 4 + 3 * f, kneeL: (f) => 5 + 64 * f, dx: (f) => -1 * f, lift: 2, spineFlex: 0,
  leg: (f) => ({ hip: { flex: 50 + 25 * f, abd: 2 }, knee: 25 + 20 * f, ankle: 0 }), arms: (f, q) => B7.armsForward(q, 80, { elbow: 6, out: 4 }) });
const poseAt = (f) => S.poseAt(f);
// ball centre: behind the low back, touching it at rest; fixed in rig space relative to the pelvis-T12 midpoint
const W0 = L.fk(poseAt(0), S.contacts);
const mid0 = V.add(V.scale(V.add(W0.pelvis.p, W0.spine_t12.p), 0.5), [0, 7, 0]);
const back = ['abdomen', 'pelvis', 'buttock_r', 'buttock_l', 'ribcage'];
let cx = mid0[0] - 40;
{ let a = mid0[0] - 60, b = mid0[0] - 5; for (let i = 0; i < 40; i++) { const x = (a + b) / 2, ballS = { c: [x, mid0[1], 0], r: RB, rx: RB, ry: RB }; if (Math.min(...back.map((id) => GA.shapeBallGap(W0, ballS, id))) > -0.6) a = x; else b = x; } cx = (a + b) / 2; }
const WALL = r1(cx - RB + 0.5);
const prop = G.rollingBall(W0, 'pelvis', 'spine_t12', [cx, mid0[1], 0], { d: BD, squash: 0.02 });
const { poses, keyframes } = G.repDense(poseAt, { rest: 0.6, top: 1.8, hold: 5.0, back: 6.2, end: 6.8 }, 6);
poses.hold2 = poseAt(1.01); keyframes.splice(keyframes.findIndex((k) => k.t === 5.0), 0, { t: 3.4, pose: 'hold2' });
H33.clampLimits(poses);
const ex = H33.assemble(m, { contacts: S.contacts, poses, keyframes, props: [{ id: 'wall', kind: 'wall', center: [r1(WALL - 5), 0, 0], size: [10, 220, 160] }, prop] });
const pr = { wall: [1e9, -1e9], back: [1e9, -1e9], other: { d: 1e9 }, foot: 1e9 };
const probe = (W, pose, t) => { const b = G.rollingBallAt(W, prop); pr.wall = [Math.min(pr.wall[0], b.c[0] - RB - WALL), Math.max(pr.wall[1], b.c[0] - RB - WALL)]; const ballS = { c: b.c, r: RB, rx: RB, ry: RB }; const g = Math.min(...back.map((id) => GA.shapeBallGap(W, ballS, id))); pr.back = [Math.min(pr.back[0], g), Math.max(pr.back[1], g)];
  const o = GA.ballClear(W, ballS, { skip: /^(abdomen|pelvis|buttock_[rl]|ribcage|chest|spine.*|traps_[rl]|lats_[rl])$/ }); if (o.d < pr.other.d) pr.other = { d: r1(o.d), id: o.id, t: +t.toFixed(2) }; pr.foot = Math.min(pr.foot, H.bottomOf(W, 'foot_r')); };
const Wh = L.fk(poses.top, S.contacts);
H33.kin(ex, { 'Stance knee': [H33.deg(H.kneeOf(W0, 'l')), `${H33.deg(H.kneeOf(Wh, 'l'))} in the hold`], Trunk: [H33.deg(G.trunkLean(W0)), `${H33.deg(G.trunkLean(Wh))}, back against the ball`],
  'Free leg': [`Foot ${r1(H.bottomOf(W0, 'foot_r'))} cm off the floor`, `Foot ${r1(H.bottomOf(Wh, 'foot_r'))} cm off the floor`], Hold: ['Standing 0.6 s', '1.2 s down, 3.2 s hold, 1.2 s up'] });
F8.done(ex, m, { probe, fails: () => [(pr.wall[0] < -3 || pr.wall[1] > 3) && `ball leaves the wall ${pr.wall.map(r1)}`, pr.other.d < -1 && `body into the ball ${JSON.stringify(pr.other)}`, pr.foot < 0.5 && 'free foot drags'].filter(Boolean) });
console.log('  ball', JSON.stringify({ wall: pr.wall.map(r1), back: pr.back.map(r1), other: pr.other, foot: r1(pr.foot), WALL }));
