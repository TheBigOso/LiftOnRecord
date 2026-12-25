// Dumbbell Goblet Wall Sit: back flat on a wall, feet about shoulder width and
// one thigh length out, one dumbbell held upright against the chest (goblet hold). Slide down to about 90 degrees of knee
// flexion (thighs level, shins vertical), hold 5 s, slide up. Feet planted. Bilateral. Built on
// author-bodyweight-wall-squat.js with the goblet hold of author-dumbbell-goblet-squat.js.
const L = require('./lib');
const { V, rig, r1 } = L;
const F = require('./families/squat');
const B = require('./families/b3-legs');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-goblet-wall-sit', name: 'Dumbbell Goblet Wall Sit', url: '',
  aliases: ['Goblet wall sit', 'Weighted wall sit', 'Dumbbell wall squat hold'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Dumbbell (one)', 'Wall'], difficulty: 'Beginner',
  mechanics: 'Isometric (knee and hip)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*'], synergist: ['glute_max*', 'adductors*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'ant_deltoid*', 'biceps*', 'upper_traps*'] },
  notes: { quads: 'Hold the knees at about 90 degrees against the load; quadriceps activity is high at this knee angle in isometric squats (isosquat 2016).', glute_max: 'Holds the hips with the thighs level (clinical opinion).',
    core: 'Keeps the back flat on the wall with the dumbbell in front (clinical opinion).' },
  breathing: ['Breathe in as you slide down, then keep breathing steadily through the hold; do not hold the breath.', 'About 2 s down, 5 s hold (build to 30-60 s), 1.5 s up'],
  rx: ['3', '20-45 s holds', 'Isometric', '2-3 times a week', 'Longer holds, then a heavier dumbbell. The load is user-chosen.'],
  phases: [['setup', 'Back on the wall, dumbbell at the chest', 0, 1, 'natural', 0.15, 'Back flat on the wall, feet about a thigh length out, one dumbbell upright at the chest.'],
    ['lower', 'Slide down', 1, 3, 'inhale', 0.7, 'Slide down the wall until the thighs are level with the floor.'],
    ['hold', 'Hold, keep breathing', 3, 8, 'natural', 0.85, 'Knees over the ankles, back and head on the wall, dumbbell on the sternum; breathe steadily.'],
    ['rise', 'Slide up', 8, 9.5, 'exhale', 0.6, 'Press through the heels and slide back up.'],
    ['reset', 'Reset', 9.5, 10, 'natural', 0.15, 'Stand tall against the wall and reset.']],
  mistakes: [['Feet too close, knees past the toes', 'Walk the feet out until the shins are vertical at the bottom.'], ['Dumbbell resting on the thighs', 'Hold it up on the sternum with the elbows down.'],
    ['Holding the breath', 'Keep breathing through the hold.'], ['Back peeling off the wall', 'Keep the pelvis, back and head against the wall.']],
  kin: [['Knee flexion', 'About 90 degrees, thighs level (isosquat 2016 tested 90 degrees)', ['isosquat2016']], ['Hip flexion', 'About 90 degrees against the wall (clinical opinion)', []],
    ['Feet from the wall', 'About one thigh length so the shins are vertical (common coaching)', []], ['Dumbbell', 'Upright at the sternum, elbows down (common coaching)', []], ['Tempo', 'Slide 2 s, hold, slide up 1.5 s (clinical opinion)', []]],
  sources: ['isosquat2016', 'straub2024'],
  safety: { modify: ['Knee pain: hold higher on the wall (less knee bend).'], regressions: ['Bodyweight wall sit.', 'Shallower wall sit.'], progressions: ['Longer holds.', 'Heavier dumbbell.', 'Single-leg wall sit.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 95], label: 'Knees about 90' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});

const THIGH = V.len(rig.byId.knee_r.offset);
const STANCE = 18.5, FOOT_X = r1(THIGH + 1), OFF = B.GOBLET_OFFSET;
const armsFn = (p, f) => B.gobletArms(p, { at: [23, 8 - 1 * f, 5.4], elbow: [13, -14, 17], tilt: 0.3 });
const { ex: ex0, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: 10, footX: FOOT_X, rootX: 0, kneeTop: 32, kneeBottom: 90, pitchTop: 0, pitchBottom: 0, backBottom: 0, kneeOut: 0.5,
  spine: { l5: 0, t12: 0, t6: 0 }, armsFn, lead: 1.0, settle: 0.25,
  depths: { stand: 0, s33: 0.33, s66: 0.66, bottom: 1, up50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 1.0, pose: 'stand' }, { t: 1.7, pose: 's33' }, { t: 2.35, pose: 's66' }, { t: 3.0, pose: 'bottom' },
    { t: 4.6, pose: 'bottomSettle' }, { t: 6.2, pose: 'bottom' }, { t: 7.0, pose: 'bottomSettle' }, { t: 8.0, pose: 'bottom' }, { t: 8.75, pose: 'up50' }, { t: 9.5, pose: 'stand' }, { t: 10, pose: 'stand' }],
}, m);
// wall face as in the bodyweight wall squat (rearmost back point on the clay body at x = -8.3 cm, pelvis moves straight down)
const back = -8.6;
const props = [{ id: 'wall', kind: 'wall', center: [r1(back - 5), 0, 0], size: [10, 180, 160] }, B.heldProp('r', 'goblet', OFF)];
const ex = H.assemble(m, { contacts, poses, keyframes: ex0.keyframes, props });
const db = B.dbLoop(ex, [{ side: 'r', grip: 'goblet', offset: OFF }], ['chest', 'pecs', 'abdomen', 'ribcage', 'thigh', 'quad', 'head', 'jaw']);
H.kin(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(r.Wt, 'r'))}° (leaning on the wall)`, `≈${r.knee[1]}° held for 5 s`],
  'Hip flexion': [`≈${Math.round(r.hipTop)}°`, `≈${Math.round(r.hipBottom)}° (joint channel)`],
  'Feet from the wall': [`Ankles ${r1(FOOT_X - back)} cm in front of the wall face (thigh ${THIGH} cm)`, 'Unchanged'],
  Dumbbell: ['Upright at the sternum', `Clear of the chest and thighs (≥${db.dbClear} cm on the rig shapes)`],
  Tempo: ['On the wall 1 s', '2 s down, 5 s hold, 1.5 s up'],
});
H.finish(ex, m, { pad: 5, extra: db, fails: db.dbFloor < 0 || db.dbClear < -0.5 ? ['dumbbell through the body or floor'] : [] });
