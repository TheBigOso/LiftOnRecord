// Lying Alternating Legs Extension:
// lying on the back on a mat, low back flat, arms resting on the mat beside the body, both legs in tabletop
// (thighs vertical, shins level). The right leg straightens out to about 45 degrees above the mat and bends back, then
// the left leg does the same; the other leg holds tabletop. No planted contacts: the pelvis and trunk stay still on the
// mat. Bilateral (alternating). Supine base from core-b.js lie through build/families/b7-33.js.
const L = require('./lib');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'lying-alternating-legs-extension', name: 'Lying Alternating Legs Extension', url: '',
  aliases: ['Supine alternating leg extension', 'Tabletop alternating leg press-out', 'Dead bug legs only'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors', 'Core'], equipment: ['Mat'], difficulty: 'Beginner',
  mechanics: 'Compound (hip and knee)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'bilateral',
  muscles: { target: ['quads*', 'hip_flexors*'], synergist: ['core'], stabilizer: ['obliques*'] },
  notes: { quads: 'Straighten the working knee and hold it straight with the leg off the mat.', hip_flexors: 'Hold the tabletop leg up and carry the weight of the extended leg.',
    core: 'Keeps the low back flat as each leg extends (McGill 1998); supine leg-lowering tasks load the abdominal wall (Escamilla 2016).', obliques: 'Keep the pelvis level as the legs alternate.' },
  breathing: ['Exhale as each leg extends, inhale as it returns.', 'About 1 s out, 0.3 s hold, 1 s back per leg'],
  rx: ['2-3', '8-12 per leg', 'Slow and controlled', '3 times a week', 'Lower the extended leg closer to the mat, or add the opposite arm (dead bug)'],
  phases: [['setup', 'Both legs in tabletop', 0, 0.5, 'natural', 0.25, 'Lie on your back, both thighs vertical and shins level, arms on the mat, low back flat.'],
    ['right', 'Right leg out and back', 0.5, 2.8, 'exhale', 0.8, 'Straighten the right leg out to about 45 degrees, hold, bend it back to tabletop.'],
    ['left', 'Left leg out and back', 2.8, 5.1, 'exhale', 0.8, 'Straighten the left leg out to about 45 degrees, hold, bend it back.'],
    ['reset', 'Reset', 5.1, 5.6, 'natural', 0.25, 'Both legs in tabletop, low back flat.']],
  mistakes: [['Low back arching off the mat', 'Brace; extend the leg higher if the back arches.'], ['Tabletop leg drifting', 'Keep the other thigh vertical and still.'],
    ['Knee not fully straight', 'Lock the knee at the end of each rep.'], ['Rushing', 'Move slowly with a short hold.']],
  kin: [['Hip flexion', 'Tabletop about 90 degrees; extended leg about 45 degrees above the mat (common coaching)', []], ['Knee flexion', 'About 90 degrees in tabletop to straight (common coaching)', []],
    ['Low back', 'Stays flat on the mat (McGill 1998)', ['mcgill1998']], ['Tempo', 'Slow (clinical opinion)', []]],
  sources: ['mcgill1998', 'escamilla2016'],
  safety: { modify: ['Low back discomfort: extend the legs higher, or keep one foot on the mat.'], regressions: ['Lying single leg extension with the other foot on the mat.'], progressions: ['Lower the legs toward the mat.', 'Dead bug (add the opposite arm).'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [0, 10], label: 'Knee straight' }],
  planted: [], still: ['pelvis', 'neck_c7'], measure: 'hipFlexion',
});
const table = H.legTable(H.legTable(H.supineBase(), 'r'), 'l');
const longR = H.legLong(table, 'r', 45, { knee: 2, dorsi: -25 }), longL = H.legLong(table, 'l', 45, { knee: 2, dorsi: -25 });
const holdR = H.legLong(table, 'r', 43, { knee: 1, dorsi: -27 }), holdL = H.legLong(table, 'l', 43, { knee: 1, dorsi: -27 });
const poses = { table, midR: H.mixLeg(table, longR, 'r', 0.5), longR, holdR, midL: H.mixLeg(table, longL, 'l', 0.5), longL, holdL };
const keyframes = [{ t: 0, pose: 'table' }, { t: 0.5, pose: 'table' }, { t: 1.0, pose: 'midR' }, { t: 1.5, pose: 'longR' }, { t: 1.8, pose: 'holdR' }, { t: 2.3, pose: 'midR' }, { t: 2.8, pose: 'table' },
  { t: 3.3, pose: 'midL' }, { t: 3.8, pose: 'longL' }, { t: 4.1, pose: 'holdL' }, { t: 4.6, pose: 'midL' }, { t: 5.1, pose: 'table' }, { t: 5.6, pose: 'table' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wl = L.fk(longR);
H.kin(ex, {
  'Hip flexion': [`${H.deg(table.ch.hip_r.flex)} in tabletop`, `${H.deg(longR.ch.hip_r.flex)} with the leg extended`],
  'Knee flexion': [H.deg(table.ch.knee_r.flex), `${H.deg(longR.ch.knee_r.flex)}; heel ${Math.round(Wl.ankle_r.p[1])} cm above the mat`],
  'Low back': ['Flat on the mat', 'Unchanged (pelvis still)'],
  Tempo: ['Tabletop 0.5 s', 'Each leg 1.0 s out, 0.3 s hold, 1.0 s back'],
});
H.finish(ex, m, { pad: 4 });
