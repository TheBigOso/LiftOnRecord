// Chair Squat Calf Rock: a chair
// squat hold, hips back hovering just above the seat of a chair behind, trunk leaning forward, arms reaching forward for
// balance. Holding the squat, both feet rock forward onto the balls of the feet (heels up), back to flat, then back onto
// the heels (toes up), and back to flat. The pelvis is held still (stillJoints pelvis); the rigid feet roll on the floor
// about the ball of the foot or the back of the heel (b7-19-squat.js). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const B = require('./families/b5-cablepull');
const Y = require('./families/b7-19');
const S = require('./families/b7-19-squat');

const ID = 'chair-squat-calf-rock';
const meta = Y.meta({
  id: ID, name: 'Chair Squat Calf Rock', aliases: ['Squat hold heel-toe rock', 'Chair squat rocker', 'Hover squat calf and shin rock'],
  ref: ['', '', 'Chair Squat Calf Rock', false],
  bodyPart: 'Calves', secondary: ['Shins (tibialis anterior)', 'Quadriceps', 'Glutes'], equipment: ['Chair'], difficulty: 'Intermediate', mechanics: 'Isolation (ankle plantarflexion / dorsiflexion) in an isometric squat', plane: 'Sagittal',
  muscles: { target: ['calves*', 'quads*'], synergist: ['glute_max*'], stabilizer: ['core', 'spinal_extensors*', 'hamstrings*', 'ant_deltoid*'], lengthened: [] },
  notes: { calves: 'Lift the heels as the feet rock forward (tibialis anterior, not drawn, lifts the toes on the rock back).', quads: 'Hold the squat (isometric).', glute_max: 'Holds the hips back over the chair.', core: 'Braces the leaning trunk.', spinal_extensors: 'Keep the back flat in the lean.', hamstrings: 'Help hold the hips back.', ant_deltoid: 'Hold the arms forward for balance.' },
  breathing: ['Breathe steadily through the hold.', 'About 0.8 s each way'],
  rx: ['2-3', '8-12 rocks (one hold)', 'Controlled, 0.8 s each way', '2-3 times a week', 'Lower squat, slower rocks, then pause at each end'],
  phases: [
    ['setup', 'Squat hold', 0, 0.8, 'natural', 0.5, 'Sit back as if to a chair and hover just above the seat, trunk leaning forward, arms reaching forward, feet flat.'],
    ['toes', 'Rock onto the toes', 0.8, 1.6, 'exhale', 0.9, 'Hold the squat and rock forward onto the balls of both feet, heels up.'],
    ['flat1', 'Back to flat', 1.6, 2.4, 'inhale', 0.55, 'Lower the heels to the floor.'],
    ['heels', 'Rock onto the heels', 2.4, 3.2, 'exhale', 0.7, 'Rock back onto the heels, lifting the toes; the hips stay still.'],
    ['flat2', 'Back to flat', 3.2, 4.0, 'inhale', 0.55, 'Lower the toes; keep rocking.'],
    ['reset', 'Squat hold', 4.0, 4.4, 'natural', 0.5, 'Hold the squat; repeat.'],
  ],
  mistakes: [['Sitting down on the chair', 'Hover just above it; the chair is only a depth guide.'], ['Hips bobbing with the rock', 'Keep the hips still; only the feet rock.'], ['Rounding the back', 'Keep the chest up and the back flat in the lean.'], ['Losing balance backward on the heels', 'Reach the arms forward and keep the rock small.']],
  kin: [['Knee flexion', 'About 80-90 degrees held (clinical opinion)', ['straub2024']], ['Ankle', 'From about 20 degrees heel-up (plantarflexion) to about 15 degrees toes-up (clinical opinion)'], ['Trunk lean', 'About 30-40 degrees forward (clinical opinion)'], ['Tempo', 'About 0.8 s each way (clinical opinion)']],
  sources: ['straub2024'],
  safety: { cautions: ['Use a stable chair behind you that cannot slide, so you can sit if you lose balance.', 'Knee pain: hold the squat higher (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Higher squat', 'Smaller rocks', 'Hands on the thighs'], regressions: ['Standing heel-toe rocks holding a chair back'], progressions: ['Lower squat', 'Longer holds at each end'] },
  camera: 'side', still: ['pelvis'], measure: 'kneeFlexion',
});
const HIPY = 62, FOOTX = 30, LEAN = 30, UP = 20, BACK = -15;
const arms = (q) => Y.armSet(q, { sh: { plane: 88, elev: 90 + LEAN - 6, axial: 0 }, el: 8, wr: { pron: 90 }, sc: { protract: 8, elevate: 2 } });
const h = S.squatHold({ hipY: HIPY, footX: FOOTX, stance: 15, toe: 8, lean: LEAN, spine: { l5: 2, t12: 2, t6: 2 }, arms });
const poses = { flat: h.pose(0, 0), u1: h.pose(UP / 2, UP / 2), up: h.pose(UP, UP), b1: h.pose(BACK / 2, BACK / 2), back: h.pose(BACK, BACK) };
const kf = [[0, 'flat'], [0.8, 'flat'], [1.2, 'u1'], [1.6, 'up'], [2.0, 'u1'], [2.4, 'flat'], [2.8, 'b1'], [3.2, 'back'], [3.6, 'b1'], [4.0, 'flat'], [4.4, 'flat']];
const ex = H.module_(meta, h.contacts, poses, Y.keysFrom(kf));
const W0 = L.fk(poses.flat, h.contacts), Wu = L.fk(poses.up, h.contacts), Wb = L.fk(poses.back, h.contacts);
// chair behind: 46 cm seat, its front edge under the front of the thighs' rear half, hovering clear of the buttocks
const SEAT = 46, front = r1(H.lowPoint(W0, 'buttock_r')[0] + 10);
const base = { seat: { id: 'seat', kind: 'box', center: [r1(front - 21), 0, 0], size: [42, SEAT, 42] } };
ex.props = Y.chairProps(base, { extra: 0 });
let knee = [999, -999], footLow = [1e9, -1e9], hover = 1e9;
const rep = Y.armScan(ex, { planted: [], sides: ['r', 'l'], gap: false, probe: (W) => {
  for (const s of ['r', 'l']) { const k = H.kneeOf(W, s); knee = [Math.min(knee[0], k), Math.max(knee[1], k)]; const f = H.bottomOf(W, `foot_${s}`); footLow = [Math.min(footLow[0], f), Math.max(footLow[1], f)]; }
  hover = Math.min(hover, Math.min(H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'buttock_l')) - SEAT, B.thighOnSeat(W, ex.props[0]));
} });
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(knee[1] - 3), max: Math.ceil(knee[1] + 3) };
const trunk = (W) => L.V.angle(L.V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (squat hold)`); set('Knee flexion', 'peak', `${Math.round(knee[0])}-${Math.round(knee[1])}° through the rock`);
set('Ankle', 'setup', `≈${Math.round(H.dorsiOf(W0, 'r'))}° dorsiflexion, feet flat`); set('Ankle', 'peak', `≈${Math.round(-H.dorsiOf(Wu, 'r'))}° plantarflexion heels-up (${UP}° foot pitch), ≈${Math.round(H.dorsiOf(Wb, 'r'))}° dorsiflexion toes-up (${-BACK}°)`);
set('Trunk lean', 'setup', `≈${Math.round(trunk(W0))}° forward`); set('Trunk lean', 'peak', 'Unchanged (hips still)');
set('Tempo', 'setup', '0.8 s hold'); set('Tempo', 'peak', '0.8 s each way: heels up, flat, toes up, flat');
console.log(`Chair Squat Calf Rock: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, clear: rep.clear, dorsiR: rep.dorsiR, knee: knee.map(r1), footLow: footLow.map(r1), hover: r1(hover), front })}`);
Y.fail(ID, [rep.floor < -0.5 && 'below the floor', rep.clear.d < -0.5 && `arm into the body ${JSON.stringify(rep.clear)}`, footLow[1] > 0.8 && 'a foot floats off the floor', hover < 1 && `body on / into the chair ${r1(hover)}`, rep.dorsiR[1] > 35 && 'ankle past its limit', ...Y.limits(poses)]);
