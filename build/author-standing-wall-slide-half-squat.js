// Standing Wall Slide Half Squat:
// back flat against a wall, feet hip width and about 34 cm out from it, hands on the hips. Slide down the wall to a half
// squat (knees about 60 degrees), pause briefly, slide back up; repeat. Both feet planted, pelvis moving straight down the
// wall. Bilateral. Built on the squat family through build/families/b7-33-wall.js (as author-bodyweight-wall-squat.js).
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const H = require('./families/b7-33');
const Wl = require('./families/b7-33-wall');

const m = H.meta({
  id: 'standing-wall-slide-half-squat', name: 'Standing Wall Slide Half Squat', url: '',
  aliases: ['Wall slide squat', 'Half wall squat', 'Wall slides'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)'], equipment: ['Wall'], difficulty: 'Beginner',
  mechanics: 'Compound (hip and knee)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*'], synergist: ['glute_max*', 'adductors*'], stabilizer: ['core', 'calves*', 'hamstrings*'] },
  notes: { quads: 'Lower and raise the body against the wall through a shallow knee range; wall squats load the quadriceps with little demand on the trunk (Lee 2022).', glute_max: 'Extends the hips as you slide up.',
    core: 'Keeps the back flat against the wall.' },
  breathing: ['Inhale as you slide down, exhale as you slide up.', 'About 1.5 s down, 0.4 s pause, 1.2 s up'],
  rx: ['2-3', '10-15', 'Controlled, short pause at the bottom', '2-4 times a week', 'Go deeper (wall squat to 90 degrees), then hold'],
  phases: [['setup', 'Back on the wall', 0, 0.8, 'natural', 0.12, 'Back and head against the wall, feet hip width about a forearm and hand length out, hands on the hips.'],
    ['lower', 'Slide down', 0.8, 2.3, 'inhale', 0.6, 'Slide down the wall until the knees are bent about 60 degrees.'],
    ['pause', 'Pause', 2.3, 2.7, 'natural', 0.65, 'Knees over the ankles, back flat on the wall.'],
    ['rise', 'Slide up', 2.7, 3.9, 'exhale', 0.5, 'Press through the heels and slide back up.'],
    ['reset', 'Reset', 3.9, 4.5, 'natural', 0.12, 'Stand tall against the wall.']],
  mistakes: [['Feet too close to the wall', 'Walk the feet out so the knees stay over the ankles.'], ['Back peeling off the wall', 'Keep the pelvis, back and head on the wall.'],
    ['Knees caving inward', 'Keep the knees in line with the feet.'], ['Pushing up onto the toes', 'Keep the heels down and press through them.']],
  kin: [['Knee flexion', 'About 60 degrees at the bottom of a half wall squat (Goldring 2014 set wall squat intensity by knee angle)', ['goldring2014']], ['Hip flexion', 'About 60 degrees against the wall (clinical opinion)', []],
    ['Feet from the wall', 'Knees stay over the ankles (common coaching)', []], ['Tempo', 'Controlled slide (clinical opinion)', []]],
  sources: ['goldring2014', 'lee2022', 'isosquat2016'],
  safety: { modify: ['Knee pain: slide down less.'], regressions: ['Smaller range.'], progressions: ['Wall squat to 90 degrees.', 'Wall slide half squat hold.', 'Hold a dumbbell.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [55, 70], label: 'Knees about 60' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const { ex, r, FOOT_X, back, STANCE } = Wl.wallHalfSquat(m, {
  depths: { stand: 0, s33: 0.33, s66: 0.66, bottom: 1, up50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 's33' }, { t: 1.8, pose: 's66' }, { t: 2.3, pose: 'bottom' }, { t: 2.5, pose: 'bottomSettle' }, { t: 2.7, pose: 'bottom' },
    { t: 3.3, pose: 'up50' }, { t: 3.9, pose: 'stand' }, { t: 4.5, pose: 'stand' }],
});
H.kin(ex, {
  'Knee flexion': [`${H.deg(F.kneeOf(r.Wt, 'r'))} leaning on the wall`, `${H.deg(r.knee[1])} at the bottom`],
  'Hip flexion': [H.deg(r.hipTop), `${H.deg(r.hipBottom)} (joint channel)`],
  'Feet from the wall': [`Ankles ${r1(FOOT_X - back)} cm in front of the wall face, ${2 * STANCE} cm apart`, 'Unchanged'],
  Tempo: ['On the wall 0.8 s', '1.5 s down, 0.4 s pause, 1.2 s up, 0.6 s reset'],
});
H.finish(ex, m, { pad: 5 });
