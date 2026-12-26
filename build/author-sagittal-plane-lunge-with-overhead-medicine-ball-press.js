// Sagittal Plane Lunge With Overhead Medicine Ball Press:
// standing tall with a medicine ball held at the chest.
// Take a long step straight forward with the right foot (heel first, the left heel rolling up onto its ball) and lower
// until the front knee is about 90 degrees and the back knee is just above the floor; at the bottom press the ball
// straight up overhead to locked elbows, bring it back to the chest, then push back off the front foot to standing.
// Built on lunge.js through build/families/b7-33.js lungeSpecs (forward lunge); both arms solved onto the ball (b7-16
// armsBall) with the ball centre fixed in the trunk frame. Gear: medicine ball (src/gear/g3attach-balls.js). Authored
// right leg stepping (the player mirrors).
const F8 = require('./families/b8-51');
const { L, V, r1, clone, H33, B7, G } = F8;
const { makeFamily } = require('./families/lunge');
const ID = 'sagittal-plane-lunge-with-overhead-medicine-ball-press';
const m = F8.meta({
  id: ID, name: 'Sagittal Plane Lunge With Overhead Medicine Ball Press', url: '',
  aliases: ['Forward lunge with medicine ball overhead press', 'Lunge and press with a med ball', 'Med ball lunge press'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders', 'Core'], equipment: ['Medicine ball'], difficulty: 'Intermediate',
  mechanics: 'Compound (lunge plus overhead press)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  load: 'Choose a ball you can press overhead with control at the bottom of the lunge; the load is user-chosen.',
  muscles: { target: ['quads*', 'glute_max*', 'ant_deltoid*'], synergist: ['hamstrings*', 'adductors*', 'calves*', 'triceps*', 'lat_deltoid*', 'upper_traps*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'serratus*'] },
  notes: { quads: 'The front knee extensors brake the step and the lowering and push back (Park 2016).', glute_max: 'Front-leg hip extensor at the bottom and on the push back.', ant_deltoid: 'Presses the ball up overhead at the bottom of the lunge.',
    core: 'Holds the trunk upright while the arms press overhead in the split stance (clinical opinion).', triceps: 'Lock the elbows overhead.' },
  breathing: ['Inhale as you step and lower, exhale as you press; inhale as the ball comes down, exhale as you push back.', 'About 1.4 s step and lower, 1.4 s press and return, 1.2 s push back'],
  rx: ['2-3', '6-10 per leg', 'Controlled step, press at the bottom, strong push back', '2-3 times a week', 'Heavier ball or walking lunges with a press. The load is user-chosen.'],
  phases: [['setup', 'Ball at the chest', 0, 0.6, 'natural', 0.2, 'Stand tall with the ball at the chest, elbows down.'],
    ['step', 'Step and lower', 0.6, 2.4, 'inhale', 0.75, 'Step the right foot forward, land heel first and lower until the front knee is about 90 degrees.'],
    ['press', 'Press overhead', 2.4, 3.1, 'exhale', 1, 'Press the ball straight up overhead to locked elbows, ribs down.'],
    ['return', 'Ball to the chest', 3.1, 3.7, 'inhale', 0.8, 'Bring the ball back to the chest, still at the bottom.'],
    ['push', 'Push back to standing', 3.7, 5.3, 'exhale', 0.9, 'Drive through the front heel and step back in.'],
    ['reset', 'Reset', 5.3, 6.0, 'natural', 0.2, 'Stand tall; alternate legs.']],
  mistakes: [['Leaning back to press', 'Brace and keep the ribs down; press straight up.'], ['Back knee slamming down', 'Lower under control until it is just above the floor.'],
    ['Front knee caving inward', 'Keep the front knee over the 2nd-3rd toe.'], ['Short step', 'Step long enough that the front shin stays near vertical.']],
  kin: [['Step length', 'About one leg length (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Press', 'Ball straight overhead, elbows locked (common coaching)', []],
    ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016', 'song2023', 'farrokhi2008'],
  safety: { cautions: ['Shoulder pain overhead: keep the ball at the chest.'], modify: ['Balance concerns: shorten the step or do a static split squat.', 'Knee pain: reverse lunge instead.'], regressions: ['Bodyweight forward lunge.', 'Split squat with the press.'], progressions: ['Heavier ball.', 'Walking lunges with a press.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'ball_l'], still: [], measure: 'kneeFlexion',
});
const BALL = 24, WIDTH = BALL + 3;
const F = makeFamily({ toe: 6, half: 9 });
const { S } = H33.lungeSpecs(F);
const POS = { chest: [26, -16], p1: [30, -4], p2: [29, 10], p3: [25, 24], p4: [18, 38], p5: [11, 48], over: [6, 54] };
let gR = { plane: 40, elev: 40, axial: 0, elbow: 100, pron: 0, flex: 0, dev: 0 }, worst = 0;
function arms(p0, where) {
  const p = clone(p0); const elev = { chest: 4, p1: 5, p2: 6, p3: 8, p4: 10, p5: 12, over: 14 }[where]; p.ch.sc_r = { protract: 6, elevate: elev }; p.ch.sc_l = clone(p.ch.sc_r);
  const T = H33.trunkFrame(L.fk(p, F.contacts)), C = H33.at(T, POS[where][0], POS[where][1], 0);
  const q = B7.armsBall(p, C, WIDTH, { side: T.right, gR }); worst = Math.max(worst, q.__err || 0); delete q.__err; gR = B7.gOf(q, 'r'); return q;
}
const poses = {};
for (const n of ['stand', 'lift', 'reach', 'up16', 'up32', 'up48', 'heel', 'ftop', 'f33', 'f66', 'fbottom', 'f50', 'unload', 'dn48', 'dn32', 'dn16', 'rollDown', 'swingBack', 'preLand']) poses[n] = arms(F.pose(clone(S[n])), 'chest');
const bot = F.pose(clone(S.fbottom)), settle = F.pose(clone(S.fsettle));
const UP = ['p1', 'p2', 'p3', 'p4', 'p5']; UP.forEach((w) => { poses[`u_${w}`] = arms(bot, w); }); poses.bOver = arms(bot, 'over'); poses.bOver2 = poses.bOver;
[...UP].reverse().forEach((w) => { poses[`d_${w}`] = arms(bot, w); });
const kf = [['stand', 0], ['stand', 0.6], ['lift', 0.8], ['reach', 1.0], ['up16', 1.065], ['up32', 1.13], ['up48', 1.195], ['heel', 1.26], ['ftop', 1.4], ['f33', 1.75], ['f66', 2.1], ['fbottom', 2.4],
  ...UP.map((w, i) => [`u_${w}`, +(2.4 + 0.7 * (i + 1) / 6).toFixed(3)]), ['bOver', 3.1], ['bOver2', 3.25], ...[...UP].reverse().map((w, i) => [`d_${w}`, +(3.25 + 0.45 * (i + 1) / 6).toFixed(3)]), ['fbottom', 3.7], ['f50', 4.1], ['ftop', 4.45], ['unload', 4.6], ['dn48', 4.65], ['dn32', 4.7], ['dn16', 4.75], ['rollDown', 4.8], ['swingBack', 4.95], ['preLand', 5.2], ['stand', 5.35], ['stand', 6.0]];
const keyframes = kf.map(([pose, t]) => ({ t, pose }));
H33.clampLimits(poses);
const ball = G.medBall({ d: BALL });
const ex = H33.assemble(m, { contacts: F.contacts, poses, keyframes, props: [ball] });
const bp = B7.ballProbe(ball, BALL); bp.worst = { d: 1e9 };
const probe = (W, pose, t) => { bp.probe(W); const c = G.medBallClear(W, ball); if (c.d < bp.worst.d) bp.worst = { d: r1(c.d), id: c.id, t: +t.toFixed(2) }; };
const Wf = F.fk(poses.fbottom), Ws = F.fk(poses.stand), Wo = F.fk(poses.bOver);
H33.kin(ex, {
  'Step length': ['Feet hip width', '80 cm forward between ankle centres'],
  'Front knee': [`${H33.deg(F.kneeOf(Ws, 'r'))} standing`, `${H33.deg(F.kneeOf(Wf, 'r'))} at the bottom`],
  Press: ['Ball at the chest', `Overhead, shoulders ${H33.deg(poses.bOver.ch.shoulder_r.elev)}, elbows ${H33.deg(poses.bOver.ch.elbow_r.flex)}; ball centre ${Math.round(G.medBallAt(Wo, ball).c[1])} cm high`],
  'Trunk inclination': [H33.deg(F.trunkLean(Ws)), `${H33.deg(F.trunkLean(Wf))} at the bottom`],
  Tempo: ['Stand 0.6 s', 'Step and lower 1.8 s, press 0.7 s, return 0.6 s, push back 1.6 s'],
});
F8.done(ex, m, { probe, fails: () => F8.ballFails(bp, worst) });
console.log('  ', bp.str(), JSON.stringify(bp.worst), 'err', worst.toFixed(2), 'rep', JSON.stringify(F.report(ex)));
