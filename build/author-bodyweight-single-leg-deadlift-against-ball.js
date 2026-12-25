// Bodyweight Single Leg Deadlift against Ball:
// standing on the left leg facing a
// wall, both hands on the sides of a 55 cm stability ball pinned against the wall at about chest height for support.
// Keeping the back flat and the stance knee soft, hinge forward from the hip while the free right leg extends back in
// line with the trunk; the hands roll the ball down the wall as the chest lowers. Drive the hip forward to stand tall
// again. Authored on the right free leg (left leg works); the player mirrors.
// Gear: stability ball held between the hands (src/gear/g3attach-balls.js rolling ball, two-joint mount on the wrists)
// and a wall. One-leg stance from build/families/b7-16.js standLegY; arms onto the ball with armsBall.
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, r1, clone } = L;
const GA = require('./families/gear-attach');
const EQ = require('./families/equip');
const ID = 'bodyweight-single-leg-deadlift-against-ball';
const meta = G.meta({
  id: ID, name: 'Bodyweight Single Leg Deadlift against Ball', url: '', refTitle: 'Bodyweight Single Leg Deadlift against Ball',
  aliases: ['Ball-supported single-leg RDL', 'Wall ball single-leg deadlift', 'Assisted single-leg hip hinge'], bodyPart: 'Hips', secondary: ['Thighs', 'Back'], equipment: ['Stability ball', 'Wall'],
  mechanics: 'Compound (hip hinge)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['glute_max_l', 'hamstrings_l'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'adductors_l', 'glute_max_r'], stabilizer: ['glute_med_l', 'core', 'calves_l', 'tibialis_l', 'hamstrings_r'], lengthened: ['hamstrings_l'] },
  notes: { glute_max_l: 'Extends the stance hip to stand up (single-leg deadlift prime mover).', hamstrings_l: 'Lengthen in the hinge and extend the hip (clinical opinion).', spinal_extensors_r: 'Hold the back flat (clinical opinion).', spinal_extensors_l: 'Hold the back flat (clinical opinion).', adductors_l: 'Assist hip extension (clinical opinion).', glute_max_r: 'Lifts the free leg back in line (clinical opinion).', glute_med_l: 'Keeps the pelvis level on one leg (clinical opinion).', core: 'Keeps the trunk rigid (clinical opinion).', calves_l: 'Balance (clinical opinion).', tibialis_l: 'Balance (clinical opinion).', hamstrings_r: 'Hold the free leg back (clinical opinion).' },
  breathing: { pattern: 'Inhale as you hinge, exhale as you stand.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { reps: '8-12 each leg', tempo: '2-1-1-0', progression: 'Lighter touch on the ball, then free-standing' },
  phases: [
    { id: 'setup', label: 'Hands on the ball', end: 0.8, cue: 'Stand on one leg facing the wall, hands on the ball pinned against it.', w: 0.2 },
    { id: 'down', label: 'Hinge', end: 2.6, breath: 'inhale', cue: 'Hinge forward with a flat back, free leg reaching back, hands rolling the ball down the wall.', w: 0.9 },
    { id: 'hold', label: 'Bottom', end: 3.0, cue: 'Hips square to the floor; feel the stretch.', w: 1 },
    { id: 'up', label: 'Stand', end: 4.4, breath: 'exhale', cue: 'Drive the hip forward and stand tall, rolling the ball back up.', w: 0.35 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Balance; repeat, then switch legs.', w: 0.2 },
  ],
  mistakes: [['Rounding the back', 'Hinge only as far as the back stays flat.'], ['Hips opening to the side', 'Point the free toes at the floor; hips square.'], ['Leaning on the ball', 'Use the ball lightly for balance only.'], ['Squatting instead of hinging', 'Keep the knee soft; the hips go back.']],
  kin: [['Trunk', 'Hinge to about 45-55 degrees forward, limited by the ball and wall (standard technique)', []], ['Free leg', 'Extends back in line with the trunk (standard technique)', []], ['Knee flexion', 'Stance knee soft (standard technique)', []], ['Ball', 'Rolls down the wall under the hands, centre a constant distance from it', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm.', 'Hamstring or low-back pain: shorten the hinge.'], modify: ['Smaller hinge.'], regressions: ['Two-leg hip hinge to the ball.'], progressions: ['Free-standing single-leg deadlift.', 'Hold a dumbbell.'] },
  act: { glute_max_l: [0.1, 0.6], hamstrings_l: [0.1, 0.6], spinal_extensors_r: [0.15, 0.45], spinal_extensors_l: [0.15, 0.45], adductors_l: [0.1, 0.3], glute_max_r: [0.1, 0.3], glute_med_l: [0.2, 0.45], core: [0.15, 0.3], calves_l: [0.15, 0.3], tibialis_l: [0.15, 0.3], hamstrings_r: [0.1, 0.25] },
  props: [],
  guides: [{ id: 'headPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.6, label: 'Hinge' }],
  checks: { stillJoints: ['ankle_l'], plantedContacts: ['leg_l'] },
});
const BALL_D = 55, RB = BALL_D / 2, W_GRIP = BALL_D + 4, H0 = 12, H1 = 50, XC = 58, Y0 = 110, Y1 = 74;
const S = B7.standLegY({ toe: 4, half: 9, shiftZ: -4, kneeL: (f) => 8 + 12 * f, hinge: (f) => H0 + (H1 - H0) * f, lift: 1.5,
  leg: (f) => ({ hip: { flex: 4 - 8 * f, abd: 2, rot: 0 }, knee: 14 - 6 * f, ankle: -20 }) });
let ERR = 0, gR = { plane: 80, elev: 70, axial: 0, elbow: 20, pron: 0, flex: 0, dev: 0 };
function poseAt(f) {
  const p = S.poseAt(f); p.ch.sc_r = { protract: r1(8 + 6 * f), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  const C = [XC, Y0 + (Y1 - Y0) * G.ease(f), 0];
  const q = B7.armsBall(p, C, W_GRIP, { gR, cont: 0.04 }); gR = B7.gOf(q, 'r'); ERR = Math.max(ERR, q.__err); delete q.__err; return q;
}
const { poses, keyframes } = G.repDense(poseAt, { rest: 0.8, top: 2.6, hold: 3.0, back: 4.4, end: 5.0 }, 8);
B7.wrapAll(poses);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const WALL = r1(XC + RB);
const ballProp = { id: 'ball', kind: 'stability_ball', size: [BALL_D, BALL_D, BALL_D], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' }, params: { squash: 0.02 } };
ex.props = ex.props.concat([ballProp, { id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 240, 300] }]);
let width = [1e9, -1e9], wallGap = [1e9, -1e9], other = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { const b = EQ.barAt(W, 'handle'); width = [Math.min(width[0], b.width), Math.max(width[1], b.width)]; const w = WALL - (b.c[0] + RB); wallGap = [Math.min(wallGap[0], w), Math.max(wallGap[1], w)];
  other = Math.min(other, GA.ballClear(W, { c: b.c, r: RB, rx: RB, ry: RB }, { skip: /^(hand|thumb|forearm)_/ }).d); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), set = H.setKin(ex);
set('Trunk', 'setup', `≈${Math.round(G.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(G.trunkLean(Wt))}° forward`);
set('Free leg', 'setup', `Hip ${poses.rest.ch.hip_r.flex}°`); set('Free leg', 'peak', `Hip ${poses.top.ch.hip_r.flex}° (in line with the trunk)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'l'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`);
set('Ball', 'setup', `Centre ${Y0} cm high against the wall`); set('Ball', 'peak', `${Y1} cm (wall gap ${wallGap[0].toFixed(1)} to ${wallGap[1].toFixed(1)} cm)`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.4 s hold, 1.4 s up');
ex.checks.measure = B7.meas('trunkFlexion', G.trunkLean(Wt));
console.log(`${ID}: wrote ${L.write(ex)} err ${ERR.toFixed(2)}\n  ${JSON.stringify(rep)} width ${width.map((v) => v.toFixed(2))} wallGap ${wallGap.map((v) => v.toFixed(2))} other ${other.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || width[1] - width[0] > 1.5 || Math.abs(wallGap[0]) > 0.6 || Math.abs(wallGap[1]) > 0.6 || other < -0.5) { console.error('FAIL'); process.exitCode = 1; }
