// One Arm Slam (with medicine ball):
// standing with the feet a little wider than the hips (planted), a small
// medicine ball held up overhead in the right hand, the arm long. Slam it down hard in front of the right foot: the arm
// sweeps forward and down, the hips hinge back and the knees bend, the trunk turns slightly toward the throwing side; the
// ball touches the floor (it is drawn staying in the hand rather than bouncing). Squat down with it, stand up and raise
// it back overhead. The left arm swings down and back as a counterbalance. Authored with the right arm; the player
// mirrors it.
// Gear: one-hand medicine ball (src/gear/g3attach-balls.js plate shape 'ball', attach wrist_r only: the ball sits past
// the knuckles along the fingers). The right arm is solved so the ball centre follows the keyed path (gear-bars.js armTo
// with a ball-centre objective); the body is b7-16.js standBody.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, Q, r1, clone } = L;
const GB = require('./families/gear-bars');
const EQ = require('./families/equip');
const ID = 'one-arm-slam-with-medicine-ball';
const meta = G.meta({
  id: ID, name: 'One Arm Slam (with medicine ball)', url: '', refTitle: 'One Arm Slam (with medicine ball)',
  aliases: ['Single-arm medicine ball slam', 'One-hand ball slam', 'Unilateral med ball slam'], bodyPart: 'Waist (core) and shoulders', secondary: ['Lats', 'Hips', 'Triceps'], equipment: ['Small medicine ball or slam ball (about 18 cm)'],
  mechanics: 'Compound (power, one arm)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['core', 'lats_r', 'obliques_r', 'obliques_l'], synergist: ['triceps_r', 'post_deltoid_r', ...G.both('glute_max'), ...G.both('hamstrings')], stabilizer: [...G.both('quads'), ...G.both('spinal_extensors'), 'forearm_flexors_r', ...G.both('calves')], lengthened: [] },
  notes: { core: 'Flexes the trunk hard into the slam (Oliva-Lozano 2020, dynamic core work).', lats_r: 'Pulls the arm down from overhead (clinical opinion).', obliques_r: 'Turn and flex the trunk toward the throwing side (clinical opinion).', obliques_l: 'Turn and flex the trunk toward the throwing side (clinical opinion).', triceps_r: 'Keeps the elbow long through the throw (clinical opinion).', post_deltoid_r: 'Drives the arm down and back (clinical opinion).', glute_max_r: 'Hinge and stand back up (clinical opinion).', glute_max_l: 'Hinge and stand back up (clinical opinion).', hamstrings_r: 'Control the hinge (clinical opinion).', hamstrings_l: 'Control the hinge (clinical opinion).', quads_r: 'Squat down to pick the ball up (clinical opinion).', quads_l: 'Squat down to pick the ball up (clinical opinion).', spinal_extensors_r: 'Protect the back in the pick-up (clinical opinion).', spinal_extensors_l: 'Protect the back in the pick-up (clinical opinion).', forearm_flexors_r: 'Hold the ball until release (clinical opinion).', calves_r: 'Steady the stance (clinical opinion).', calves_l: 'Steady the stance (clinical opinion).' },
  breathing: { pattern: 'Inhale with the ball overhead, exhale forcefully as you slam.', cadence: 'About 0.5 s slam, 1.9 s pick-up and raise' },
  rx: { sets: '3-4', reps: '6-8 each arm', tempo: 'Explosive down, controlled up', rest: '60-90 s', progression: 'Heavier slam ball, then alternate arms' },
  phases: [
    { id: 'setup', label: 'Ball overhead', end: 0.6, cue: 'Stand a little wider than hip width, ball overhead in the right hand, arm long.', w: 0.3 },
    { id: 'slam', label: 'Slam', end: 1.2, breath: 'exhale', cue: 'Breathe out hard and slam the ball down in front of the right foot, hips back, knees bent.', w: 1 },
    { id: 'floor', label: 'At the floor', end: 1.6, cue: 'Ball on the floor, back flat, eyes ahead of the ball.', w: 0.4 },
    { id: 'raise', label: 'Pick up and raise', end: 3.5, breath: 'inhale', cue: 'Squat down, pick the ball up, stand tall and raise it back overhead.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 4.1, cue: 'Ball overhead; repeat, then switch arms.', w: 0.3 },
  ],
  mistakes: [['Slamming with the arm only', 'Hinge at the hips and bend the knees; let the trunk follow the arm.'], ['Bent elbow at the top', 'Reach long overhead before the slam.'], ['Ball bouncing back up', 'Use a dead (non-bouncing) slam ball.'], ['Picking up with straight legs', 'Squat down to the ball with a flat back.']],
  kin: [['Overhead reach', 'Arm long overhead, trunk tall (standard technique)', []], ['Hip hinge', 'Hinge and knee bend at the bottom (clinical opinion)', []], ['Trunk', 'Forceful trunk flexion with a slight turn toward the throwing arm (Oliva-Lozano 2020)', ['oliva2020']], ['Ball', 'In the right hand throughout; touches the floor in front of the right foot', []], ['Tempo', 'Explosive down, controlled pick-up (clinical opinion)', []]],
  safety: { cautions: ['Use a dead slam ball made for throwing, not a bouncing medicine ball.', 'Clear the area around you.', 'Use a ball small enough to grip with one hand.'], modify: ['Low-back pain: lighter ball, smaller hinge.'], regressions: ['Two-hand medicine ball overhead slam.'], progressions: ['Heavier ball.', 'Alternating arms.'] },
  act: { core: [0.15, 0.85], lats_r: [0.1, 0.8], obliques_r: [0.1, 0.6], obliques_l: [0.1, 0.6], triceps_r: [0.1, 0.5], post_deltoid_r: [0.1, 0.45], glute_max_r: [0.12, 0.55], glute_max_l: [0.12, 0.55], hamstrings_r: [0.1, 0.45], hamstrings_l: [0.1, 0.45], quads_r: [0.15, 0.45], quads_l: [0.15, 0.45], spinal_extensors_r: [0.15, 0.45], spinal_extensors_l: [0.15, 0.45], forearm_flexors_r: [0.2, 0.5], calves_r: [0.15, 0.3], calves_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [140, 0.6, 90] }],
  guides: [{ id: 'ballPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.2, label: 'Slam path' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL = 18, ENV = (k, d) => +(process.env[k] ?? d);
const S = B7.standBody({ half: 17, toe: 10 });
const fingers = (W) => Q.rot(W.wrist_r.q, [0, -1, 0]);
const ballC = (W) => V.add(EQ.gripPoint(W, 'r', 'handle').p, V.scale(fingers(W), BALL / 2));
// key postures: body params, ball centre C, left arm [plane, elev, elbow]
const R = ENV('R', 65.5);
const K = {
  over: { x: -2, y: 90, hinge: -2, spine: -2, neck: -6, elev: 14, twist: 0, ang: 168, la: [80, 30, 20] },
  fwd: { x: -3, y: 89, hinge: 6, spine: 4, neck: -8, elev: 10, twist: -4, ang: 115, la: [40, 25, 25] },
  mid: { x: -8, y: 82, hinge: 26, spine: 14, neck: -14, elev: 8, twist: -10, ang: 55, la: [0, 30, 25] },
  floor: { x: -16, y: 56, hinge: 56, spine: 30, neck: -28, elev: 4, twist: -12, ang: -1, la: [-30, 35, 20] },
  lift: { x: -12, y: 74, hinge: 34, spine: 12, neck: -18, elev: 4, twist: -6, ang: 12, la: [10, 30, 25] },
  stand: { x: -3, y: 89, hinge: 3, spine: 2, neck: -6, elev: 6, twist: 0, ang: 60, la: [40, 25, 25] },
};
// ball centre on a straight-arm circle about the right shoulder (ang 0 = straight down, 180 = overhead); the floor key's
// angle puts the ball on the floor
const centreFor = (W, o) => { const S0 = W.shoulder_r.p, t = o.ang * L.R.DEG; return [S0[0] + R * Math.sin(t), S0[1] - R * Math.cos(t), S0[2] + 4]; };
{ const Sf = L.fk(S.body(K.floor), S.contacts).shoulder_r.p; K.floor.ang = r1(Math.acos(Math.min(1, (Sf[1] - (BALL / 2 + 0.3)) / R)) / L.R.DEG); }
const plan = [['over', 'fwd', 0.6, 0.8, 4], ['fwd', 'mid', 0.8, 0.98, 4], ['mid', 'floor', 0.98, 1.2, 5], ['floor', 'floor', 1.2, 1.6, 0], ['floor', 'lift', 1.6, 2.3, 6], ['lift', 'stand', 2.3, 3.0, 7], ['stand', 'over', 3.0, 3.5, 6]];
const smp = B7.samples(K, 'over', 0.6, plan, 4.1);
const G0 = [[0, 175, 0, 5, 0], [40, 160, 30, 5, 0], [80, 90, 0, 5, 0], [-20, 60, 0, 5, 0], [70, 30, 0, 5, 0], [90, 60, 60, 5, 90]];
let guess = G0;
const { poses, keyframes, err } = B7.seq(smp, (o0) => {
  let o = o0;
  const p = S.body(o);
  p.ch.shoulder_l = { plane: r1(o.la[0]), elev: r1(o.la[1]), axial: 0 }; p.ch.elbow_l = { flex: r1(o.la[2]) }; p.ch.wrist_l = { pron: 0, flex: 0, dev: 0 };
  const W0 = L.fk(p, S.contacts); o = Object.assign({}, o, { C: centreFor(W0, o) }); const arm = V.norm(V.sub(o.C, W0.shoulder_r.p)), palm = V.norm(V.cross(arm, [0, 0, 1]));
  const solve = (gs) => GB.armTo(p, o.C, { wGrip: 0, palm, wDir: 0.1, wristW: 0.3, guesses: gs, contacts: S.contacts, extra: [(W) => V.sub(ballC(W), o.C).map((v) => v * 6), (W, qq) => [qq.ch.elbow_r.flex * 0.04]] });
  let q = solve(guess);
  if (V.len(V.sub(ballC(L.fk(q, S.contacts)), o.C)) > 1) q = solve([...guess, ...G0]);
  guess = [GB.guessOf(q)];
  q.__err = +V.len(V.sub(ballC(L.fk(q, S.contacts)), o.C)).toFixed(2);
  return q;
});
B7.wrapAll(poses);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const ball = { id: 'medball', kind: 'plate', size: [BALL, BALL, BALL], attach: { joint: 'wrist_r', grip: 'handle' }, params: { shape: 'ball' } };
ex.props = ex.props.concat([ball]);
const GA = require('./families/gear-attach');
let ballLow = 1e9, ballClr = 1e9, trunkMax = 0;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { const c = ballC(W); ballLow = Math.min(ballLow, c[1] - BALL / 2); ballClr = Math.min(ballClr, GA.ballClear(W, { c, r: BALL / 2, rx: BALL / 2, ry: BALL / 2 }, { skip: /^(hand|thumb|forearm)_r$/ }).d); trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wf = L.fk(poses.floor, S.contacts), Wo = L.fk(poses.over, S.contacts);
const set = H.setKin(ex);
set('Overhead reach', 'setup', `Ball centre ${Math.round(ballC(Wo)[1])} cm high, elbow ≈${Math.round(poses.over.ch.elbow_r.flex)}°`); set('Overhead reach', 'peak', `Shoulder ${Math.round(poses.over.ch.shoulder_r.elev)}° elevation`);
set('Hip hinge', 'setup', 'Standing tall'); set('Hip hinge', 'peak', `Hip ≈${Math.round(poses.floor.ch.hip_r.flex)}°, knee ≈${Math.round(H.kneeOf(Wf, 'r'))}° at the floor`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', `≈${Math.round(trunkMax)}° from vertical, turned ${Math.abs(K.floor.twist)}° toward the right at the bottom`);
set('Ball', 'setup', `${BALL} cm ball in the right hand`); set('Ball', 'peak', `Touches the floor in front of the right foot (lowest ${ballLow.toFixed(1)} cm)`);
set('Tempo', 'setup', 'Hold 0.6 s overhead'); set('Tempo', 'peak', '0.6 s slam, 1.9 s pick-up and raise');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunkMax - 3), max: Math.ceil(trunkMax + 3) };
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} ballLow ${ballLow.toFixed(2)} ballBody ${ballClr.toFixed(1)} trunk ${trunkMax.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (ballLow < -0.5) { console.error('FAIL: ball through the floor'); process.exitCode = 1; }
if (ballClr < 0) { console.error('FAIL: ball through the body'); process.exitCode = 1; }
if (err > 1.5) { console.error('FAIL: arm solve misses the ball path'); process.exitCode = 1; }
