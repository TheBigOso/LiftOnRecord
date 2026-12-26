// Standing Gluteus Medius Press against Ball:
// standing side-on to a wall on the left (outside) leg, knee soft
// (planted), hands on the hips. The right (wall-side) hip and knee are bent to about 90 degrees and the outside of the
// right knee pins a 55 cm stability ball against the wall. Keeping the pelvis level and the trunk tall, press the knee
// out into the ball (a small hip abduction) and hold, then ease off. The stance-side gluteus medius works to keep the
// pelvis level and the press-side gluteus medius drives the knee into the ball. Authored with the right knee on the ball.
// Gear: the rolling ball of src/gear/g3attach-balls.js, mounted on the right thigh (between the right hip and knee) and a
// wall. One-leg stance from build/families/b7-16.js standLegY.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, r1 } = L;
const GA = require('./families/gear-attach');
const ID = 'standing-gluteus-medius-press-against-ball';
const meta = G.meta({
  id: ID, name: 'Standing Gluteus Medius Press against Ball', url: '', refTitle: 'Standing Gluteus Medius Press against Ball',
  aliases: ['Standing wall ball hip abduction press', 'Single-leg glute med wall press with ball', 'Ball wall press, knee up'], bodyPart: 'Hips', secondary: ['Waist'], equipment: ['Stability ball', 'Wall'],
  mechanics: 'Isolation (isometric hip abduction)', plane: 'Frontal', side: 'right', cam: 'front', difficulty: 'Beginner', camPresets: { front: { yaw: 130, pitch: 16, label: 'Front' }, back: { yaw: -60, pitch: 16, label: 'Back' } },
  muscles: { target: ['glute_med_l', 'glute_med_r'], synergist: ['tfl_r', 'tfl_l', 'glute_max_r', 'glute_max_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'quads_l', 'calves_l', 'hip_flexors_r'], lengthened: [] },
  notes: { glute_med_l: 'Stance side: holds the pelvis level against the push; standing hip abduction against a wall gives high gluteus medius activation on both sides (Boren 2011; Distefano 2009).', glute_med_r: 'Press side: drives the knee out into the ball (Boren 2011).', tfl_r: 'Assists hip abduction (Selkowitz 2013).', tfl_l: 'Assists the stance-side hip (Selkowitz 2013).', glute_max_r: 'Upper fibres assist abduction (Selkowitz 2013).', glute_max_l: 'Steadies the stance hip (Selkowitz 2013).', core: 'Keeps the trunk upright (clinical opinion).', obliques_r: 'Resist the side bend (clinical opinion).', obliques_l: 'Resist the side bend (clinical opinion).', quads_l: 'Soft stance knee (clinical opinion).', calves_l: 'Balance on one foot (clinical opinion).', hip_flexors_r: 'Hold the knee up at hip height (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily through the hold; do not hold your breath.', cadence: 'About 1 s to press, 2.4 s hold, 1 s release' },
  rx: { sets: '2-3', reps: '8-10 holds each side', tempo: 'Press 1 s, hold 3-5 s', rest: '30-45 s', progression: 'Longer holds, or stand further from the wall' },
  phases: [
    { id: 'setup', label: 'Knee on the ball', end: 0.8, cue: 'Stand side-on to the wall on the outside leg, inside knee up at hip height pinning the ball.', w: 0.3 },
    { id: 'press', label: 'Press', end: 1.6, breath: 'exhale', cue: 'Press the knee out into the ball, pelvis level, trunk tall.', w: 1 },
    { id: 'hold', label: 'Hold', end: 4.0, cue: 'Hold the press; feel both hips work.', w: 1 },
    { id: 'release', label: 'Ease off', end: 4.8, breath: 'inhale', cue: 'Ease off without dropping the ball.', w: 0.35 },
    { id: 'reset', label: 'Reset', end: 5.4, cue: 'Light pressure; repeat, then switch sides.', w: 0.3 },
  ],
  mistakes: [['Leaning into the wall', 'Stand tall; the hip does the work.'], ['Hiking the hip', 'Keep the pelvis level.'], ['Stance knee locked', 'Keep a soft knee.'], ['Knee dropping', 'Keep the thigh at about hip height.']],
  kin: [['Hip abduction', 'A few degrees of press against the ball (isometric; clinical opinion)', []], ['Hip flexion', 'Lifted knee at about 90 degrees (standard technique)', []], ['Pelvis', 'Level throughout; wall-based abduction targets the gluteus medius (Boren 2011)', ['boren2011', 'distefano2009']], ['Ball', 'Pinned between the outside of the knee and the wall', []], ['Tempo', 'Press and hold (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise; a smaller soft ball also works.', 'Hold a support if your balance is unsure.'], modify: ['Lower the knee a little.'], regressions: ['Side-lying hip abduction.', 'Standing with both feet down, pressing the knee out into the ball.'], progressions: ['Longer holds.', 'Add a mini squat on the stance leg during the hold.'] },
  act: { glute_med_l: [0.3, 0.75], glute_med_r: [0.25, 0.7], tfl_r: [0.15, 0.45], tfl_l: [0.15, 0.35], glute_max_r: [0.1, 0.35], glute_max_l: [0.15, 0.35], core: [0.15, 0.3], obliques_r: [0.15, 0.3], obliques_l: [0.15, 0.3], quads_l: [0.15, 0.25], calves_l: [0.2, 0.3], hip_flexors_r: [0.3, 0.35] },
  props: [],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 1.6, label: 'Press into the ball' }],
  checks: { stillJoints: ['ankle_l'], plantedContacts: ['leg_l'] },
});
const BALL_D = 55, RB = BALL_D / 2, AB0 = 0, AB1 = 4;
const S = B7.standLegY({ toe: 4, half: 9, shiftZ: (f) => -4 - 0.6 * f, kneeL: 8, lean: (f) => -1 * f, lift: null,
  leg: (f) => ({ hip: { flex: 88, abd: AB0 + (AB1 - AB0) * f, rot: -4 }, knee: 92, ankle: -10 }),
  arms: (f, p) => { const q = H.handsOnHips(p); Object.assign(p.ch, q.ch); return p; } });
const { poses, keyframes } = G.rep(S.poseAt, { rest: 0.8, top: 1.6, hold: 4.0, back: 4.8, end: 5.4, holdF: 1.0 });
B7.wrapAll(poses);
const ex = H.module_(meta, S.contacts, poses, keyframes);
// ball: against the outside of the right knee at the press, its far side touching the wall
const Wt = L.fk(poses.top, S.contacts), Wr = L.fk(poses.rest, S.contacts);
const THR = L.rig.shapes.find((x) => x.id === 'thigh_r').r[1];
const C = V.add(Wt.knee_r.p, [-6, 0, THR + RB + 0.5]);
const ballProp = G.rollingBall(Wt, 'hip_r', 'knee_r', C, { d: BALL_D, squash: 0.02 });
const WALL = r1(C[2] + RB);
ex.props = ex.props.concat([ballProp, { id: 'wall', kind: 'wall', center: [0, 0, r1(WALL + 5)], size: [160, 220, 10] }]);
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: RB, rx: RB, ry: RB }; };
let wallGap = [1e9, -1e9], kneeGap = [1e9, -1e9], other = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { const b = ballAt(W), w = WALL - (b.c[2] + RB); wallGap = [Math.min(wallGap[0], w), Math.max(wallGap[1], w)];
  const g = Math.min(GA.shapeBallGap(W, b, 'thigh_r'), GA.shapeBallGap(W, b, 'shank_r')); kneeGap = [Math.min(kneeGap[0], g), Math.max(kneeGap[1], g)]; other = Math.min(other, GA.ballClear(W, b, { skip: /^(thigh|shank|calf|quad|knee)_r$/ }).d); } });
const set = H.setKin(ex);
set('Hip abduction', 'setup', `${AB0}°`); set('Hip abduction', 'peak', `${AB1}° (press)`);
set('Hip flexion', 'setup', `Right hip ${poses.rest.ch.hip_r.flex}°, knee ${poses.rest.ch.knee_r.flex}°`); set('Hip flexion', 'peak', 'Unchanged');
set('Pelvis', 'setup', 'Level, trunk tall'); set('Pelvis', 'peak', `Trunk ${Math.round(G.trunkLean(Wt))}° from vertical`);
set('Ball', 'setup', `${BALL_D} cm ball, centre ${Math.round(C[1])} cm high`); set('Ball', 'peak', `Touches the wall at the press (gap ${wallGap[0].toFixed(1)} to ${wallGap[1].toFixed(1)} cm)`);
set('Tempo', 'setup', '0.8 s press'); set('Tempo', 'peak', '2.4 s hold, 0.8 s release');
ex.checks.measure = B7.meas('hipFlexion', 88, 3);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} wallGap ${wallGap.map((v) => v.toFixed(2))} kneeGap ${kneeGap.map((v) => v.toFixed(2))} other ${other.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || wallGap[0] < -0.6 || wallGap[1] > 2.5 || kneeGap[0] < -1.5 || kneeGap[1] > 1.5 || other < -0.5) { console.error('FAIL'); process.exitCode = 1; }
