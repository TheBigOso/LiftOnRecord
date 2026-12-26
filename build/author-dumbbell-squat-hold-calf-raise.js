// Dumbbell Squat Hold Calf Raise:
// a dumbbell in each hand hanging at the sides (neutral grip), hold a half squat (knees about 80 degrees, hips back, trunk
// leaning forward about 25 degrees) and, keeping the hips still, rise onto the balls of both feet, pause, and lower the
// heels slowly. The pelvis is held still (stillJoints pelvis); the rigid feet roll about the ball of the foot
// (build/families/b7-19-squat.js squatHold, as author-chair-squat-calf-rock.js). Arms: b3-legs armsHang. Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const Y = require('./families/b7-19');
const S = require('./families/b7-19-squat');
const B3 = require('./families/b3-legs');
const B = require('./families/b8-45');
const E = (k, d) => +(process.env[k] ?? d);
const ID = 'dumbbell-squat-hold-calf-raise';
const meta = Y.meta({
  id: ID, name: 'Dumbbell Squat Hold Calf Raise', aliases: ['Squat hold heel raise with dumbbells', 'Half-squat calf raise', 'Bent-knee dumbbell calf raise in a squat'],
  ref: ['', '', 'Dumbbell Squat Hold Calf Raise', false],
  bodyPart: 'Calves', secondary: ['Quadriceps', 'Glutes'], equipment: ['Dumbbell'], difficulty: 'Intermediate', mechanics: 'Isolation (ankle plantarflexion) in an isometric squat', plane: 'Sagittal',
  muscles: { target: ['calves*'], synergist: ['quads*'], stabilizer: ['glute_max*', 'core', 'spinal_extensors*', 'forearm_flexors*', 'upper_traps*'], lengthened: [] },
  notes: { calves: 'Lift the heels against the load with the knees bent (the soleus works hard in bent-knee calf raises).', quads: 'Hold the squat (isometric).', glute_max: 'Holds the hips back.', core: 'Braces the leaning trunk.', spinal_extensors: 'Keep the back flat in the lean.', forearm_flexors: 'Grip the dumbbells.', upper_traps: 'Carry the dumbbells at the sides.' },
  breathing: ['Breathe out as the heels rise, in as they lower; keep breathing through the hold.', 'About 1 s up, 0.5 s pause, 1.5 s down'],
  rx: ['2-3', '10-15 raises in one hold', '1-0.5-1.5', '2-3 times a week', 'Lower squat, longer pause at the top, then heavier dumbbells'],
  phases: [
    ['setup', 'Squat hold', 0, 0.8, 'natural', 0.5, 'Dumbbells at your sides, sit into a half squat: hips back, knees bent about 80 degrees, chest up, feet flat about hip width.'],
    ['raise', 'Rise onto the toes', 0.8, 1.8, 'exhale', 0.95, 'Keep the squat and rise onto the balls of both feet, heels high.'],
    ['top', 'Pause', 1.8, 2.3, 'hold', 1, 'Pause at the top; knees and hips stay where they are.'],
    ['lower', 'Lower the heels', 2.3, 3.8, 'inhale', 0.55, 'Lower the heels slowly to the floor.'],
    ['reset', 'Squat hold', 3.8, 4.3, 'natural', 0.5, 'Stay in the squat; repeat.'],
  ],
  mistakes: [['Standing up as the heels rise', 'Keep the hips at the same height; only the ankles move.'], ['Rolling onto the outer edges of the feet', 'Press through the big toe and the ball of the foot.'], ['Bouncing', 'Pause at the top and lower slowly.'], ['Rounding the back', 'Chest up, back flat in the lean.']],
  kin: [['Knee flexion', 'About 70-90 degrees held (clinical opinion)', ['straub2024']], ['Ankle', 'Heels rise about 20-25 degrees of plantarflexion from flat (clinical opinion)'], ['Trunk lean', 'About 20-30 degrees forward (clinical opinion)'], ['Tempo', 'About 1 s up, 1.5 s down (clinical opinion)']],
  sources: ['straub2024'],
  safety: { cautions: ['Knee pain: hold the squat higher (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Higher squat', 'Bodyweight only'], regressions: ['Standing dumbbell calf raise'], progressions: ['Lower squat', 'Single-leg version'] },
  camera: 'side', still: ['pelvis'], measure: 'kneeFlexion',
});
const HIPY = E('HIPY', 68), FOOTX = E('FOOTX', 22), LEAN = E('LEAN', 26), UP = E('UP', 24);
const arms = (q) => { const p = B3.armsHang(q, { out: E('OUT', 15), fwd: 2 }); delete p.__armCost; return p; };
const h = S.squatHold({ hipY: HIPY, footX: FOOTX, stance: 13, toe: 8, lean: LEAN, spine: { l5: 2, t12: 2, t6: 2 }, arms });
const poses = { flat: h.pose(0, 0), u1: h.pose(UP * 0.5, UP * 0.5), up: h.pose(UP, UP), d1: h.pose(UP * 0.66, UP * 0.66), d2: h.pose(UP * 0.33, UP * 0.33) };
const kf = [[0, 'flat'], [0.8, 'flat'], [1.3, 'u1'], [1.8, 'up'], [2.3, 'up'], [2.8, 'd1'], [3.3, 'd2'], [3.8, 'flat'], [4.3, 'flat']];
const ex = H.module_(meta, h.contacts, poses, Y.keysFrom(kf));
ex.props = [B3.heldProp('r'), B3.heldProp('l')];
const rep = require('./families/b3-curls').loopCheck(ex, {});
const W0 = L.fk(poses.flat, h.contacts), Wu = L.fk(poses.up, h.contacts);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (feet flat)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wu, 'r'))}° with the heels up (hips still)`);
set('Ankle', 'setup', `Flat (dorsiflexion ≈${Math.round(H.dorsiOf(W0, 'r'))}°)`); set('Ankle', 'peak', `Heels up ${UP}° (ankle ≈${Math.round(H.dorsiOf(Wu, 'r'))}°)`);
set('Trunk lean', 'setup', `≈${LEAN}° forward`); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1 s up, 0.5 s pause, 1.5 s down, 0.5 s hold');
B.finish(ex, { pad: 4, extra: rep, fails: [rep.body.d < -0.3 ? 'dumbbell into the body' : null, rep.dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
