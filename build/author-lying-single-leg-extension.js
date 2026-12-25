// Lying Single Leg Extension:
// lying on the back on a mat, low back flat, arms resting on the mat beside the body, the left knee bent with the foot
// flat (hook lying). The right leg starts in tabletop (thigh vertical, shin level) and straightens out to about 45
// degrees above the mat (hip and knee extending together), holds, and bends back to tabletop. No planted contacts: the
// pelvis and trunk stay still on the mat. Authored right leg working (the player mirrors). Supine base from core-b.js lie
// through build/families/b7-33.js (supineBase, legHook, legTable, legLong).
const L = require('./lib');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'lying-single-leg-extension', name: 'Lying Single Leg Extension', url: '',
  aliases: ['Supine single leg extension', 'Lying leg press-out', 'Supine leg extension'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors', 'Core'], equipment: ['Mat'], difficulty: 'Beginner',
  mechanics: 'Compound (hip and knee)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['quads_r', 'hip_flexors_r'], synergist: ['core'], stabilizer: ['obliques*', 'hip_flexors_l'] },
  notes: { quads_r: 'Straighten the knee and hold it straight with the leg off the mat (rectus femoris also flexes the hip).', hip_flexors_r: 'Hold the weight of the straight leg at 45 degrees.',
    core: 'Keeps the low back flat on the mat as the leg extends; the load rises as the leg lowers (McGill 1998).', obliques: 'Keep the pelvis from tipping.' },
  breathing: ['Exhale as you extend the leg, inhale as you bend it back.', 'About 1.2 s out, 0.4 s hold, 1.2 s back'],
  rx: ['2-3', '10-15 per leg', 'Slow and controlled', '3 times a week', 'Lower the extended leg closer to the mat, or add an ankle weight'],
  phases: [['setup', 'Right leg in tabletop', 0, 0.6, 'natural', 0.2, 'Lie on your back, left foot flat, right thigh vertical and shin level, arms on the mat.'],
    ['extend', 'Extend the leg', 0.6, 1.8, 'exhale', 0.8, 'Straighten the right leg out to about 45 degrees above the mat.'],
    ['hold', 'Hold', 1.8, 2.2, 'natural', 0.85, 'Knee straight, toes long, low back flat.'],
    ['return', 'Bend back', 2.2, 3.4, 'inhale', 0.5, 'Bend the knee and bring the thigh back to vertical.'],
    ['reset', 'Reset', 3.4, 4.0, 'natural', 0.2, 'Pause in tabletop.']],
  mistakes: [['Low back arching off the mat', 'Brace and keep the low back flat; extend the leg higher if it arches.'], ['Knee not fully straight', 'Lock the knee at the end of each rep.'],
    ['Swinging the leg', 'Move slowly with a short hold.'], ['Neck straining', 'Keep the head relaxed on the mat.']],
  kin: [['Hip flexion', 'Tabletop about 90 degrees; extended leg about 45 degrees above the mat (common coaching)', []], ['Knee flexion', 'About 90 degrees in tabletop to straight (common coaching)', []],
    ['Low back', 'Stays flat on the mat (McGill 1998)', ['mcgill1998']], ['Tempo', 'Slow (clinical opinion)', []]],
  sources: ['mcgill1998', 'escamilla2016'],
  safety: { modify: ['Low back discomfort: extend the leg higher (more upright).'], regressions: ['Heel slide along the mat.', 'Smaller range.'], progressions: ['Lower the extended leg toward the mat.', 'Alternating or double leg extensions.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [0, 10], label: 'Knee straight' }],
  planted: [], still: ['pelvis', 'neck_c7'], measure: 'hipFlexion',
});
let b = H.legHook(H.supineBase(), 'l');
const table = H.legTable(b, 'r', -12), long = H.legLong(table, 'r', 45, { knee: 2, dorsi: -25 }), longS = H.legLong(table, 'r', 43, { knee: 1, dorsi: -27 });
const poses = { table, mid: H.mixLeg(table, long, 'r', 0.5), long, longS };
const keyframes = [{ t: 0, pose: 'table' }, { t: 0.6, pose: 'table' }, { t: 1.2, pose: 'mid' }, { t: 1.8, pose: 'long' }, { t: 2.2, pose: 'longS' }, { t: 2.8, pose: 'mid' }, { t: 3.4, pose: 'table' }, { t: 4.0, pose: 'table' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wl = L.fk(long);
H.kin(ex, {
  'Hip flexion': [`${H.deg(table.ch.hip_r.flex)} in tabletop`, `${H.deg(long.ch.hip_r.flex)} with the leg extended`],
  'Knee flexion': [H.deg(table.ch.knee_r.flex), `${H.deg(long.ch.knee_r.flex)}; heel ${Math.round(Wl.ankle_r.p[1])} cm above the mat`],
  'Low back': ['Flat on the mat', 'Unchanged (pelvis still)'],
  Tempo: ['Tabletop 0.6 s', '1.2 s out, 0.4 s hold, 1.2 s back, 0.6 s pause'],
});
H.finish(ex, m, { pad: 4 });
