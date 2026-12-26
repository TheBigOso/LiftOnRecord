// Lying Legs Extension Toes Flexion:
// lying on the back on a mat, low back flat, arms resting on the mat, both legs in tabletop (thighs vertical,
// shins level). Straighten both legs together to about 60 degrees above the mat and, holding them there, point the toes
// away and then pull them back toward the shins twice (ankle plantar and dorsiflexion), then bend back to tabletop. No
// planted contacts: the pelvis and trunk stay still on the mat. Bilateral. Supine base from core-b.js lie through
// build/families/b7-33.js.
const L = require('./lib');
const { clone } = L;
const H = require('./families/b7-33');

const m = H.meta({
  id: 'lying-legs-extension-toes-flexion', name: 'Lying Legs Extension Toes Flexion', url: '',
  aliases: ['Supine double leg extension with ankle pumps', 'Lying leg extension point and flex', 'Tabletop leg press-out with toe pumps'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hip flexors', 'Calves and shins', 'Core'], equipment: ['Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'hip_flexors*'], synergist: ['core', 'calves*'], stabilizer: ['obliques*'] },
  notes: { quads: 'Straighten both knees and hold them straight with the legs off the mat.', hip_flexors: 'Hold both straight legs at about 60 degrees.',
    core: 'Keeps the low back flat with both legs extended (McGill 1998, Escamilla 2016).', calves: 'Point the toes (plantar flexion) against no load; the shins pull them back.' },
  breathing: ['Exhale as the legs extend, breathe steadily through the toe pumps, inhale as the legs bend back.', 'About 1.2 s out, two point-and-flex cycles of about 1.2 s, 1.2 s back'],
  rx: ['2-3', '8-12', 'Slow; full ankle range', '3 times a week', 'Lower the legs closer to the mat during the toe pumps'],
  phases: [['setup', 'Both legs in tabletop', 0, 0.6, 'natural', 0.25, 'Lie on your back, both thighs vertical and shins level, arms on the mat, low back flat.'],
    ['extend', 'Extend both legs', 0.6, 1.8, 'exhale', 0.8, 'Straighten both legs out to about 60 degrees above the mat.'],
    ['toes', 'Point and flex x2', 1.8, 4.2, 'natural', 0.85, 'Point the toes away, then pull them back toward the shins; twice.'],
    ['return', 'Bend back', 4.2, 5.4, 'inhale', 0.5, 'Bend the knees back to tabletop.'],
    ['reset', 'Reset', 5.4, 6.0, 'natural', 0.25, 'Pause in tabletop.']],
  mistakes: [['Low back arching off the mat', 'Extend the legs higher or bend the knees slightly.'], ['Knees bending during the toe pumps', 'Keep the knees straight.'],
    ['Small ankle movement', 'Point and flex through the full range.'], ['Holding the breath', 'Breathe steadily through the pumps.']],
  kin: [['Hip flexion', 'Tabletop about 90 degrees; extended legs about 60 degrees above the mat (common coaching)', []], ['Knee flexion', 'About 90 degrees to straight (common coaching)', []],
    ['Ankle', 'Full point and flex (common coaching)', []], ['Low back', 'Stays flat on the mat (McGill 1998)', ['mcgill1998']], ['Tempo', 'Slow (clinical opinion)', []]],
  sources: ['mcgill1998', 'escamilla2016'],
  safety: { modify: ['Low back discomfort: extend the legs higher, toward vertical.'], regressions: ['Lying single leg extension.', 'Toe pumps in tabletop.'], progressions: ['Lower the legs toward the mat.', 'Longer holds.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'ankle', kind: 'jointAngle', joint: 'ankle_r', normBand: [-45, 15], label: 'Point and flex' }],
  planted: [], still: ['pelvis', 'neck_c7'], measure: 'hipFlexion',
});
const table = H.legTable(H.legTable(H.supineBase(), 'r'), 'l');
const longAt = (dorsi) => { let p = H.legLong(table, 'r', 60, { knee: 2, dorsi }); p = H.legLong(p, 'l', 60, { knee: 2, dorsi }); return p; };
const poses = { table, long: longAt(-15), point: longAt(-45), flex: longAt(15) };
poses.mid = clone(table); for (const s of ['r', 'l']) poses.mid = H.mixLeg(poses.mid, poses.long, s, 0.5);
const keyframes = [{ t: 0, pose: 'table' }, { t: 0.6, pose: 'table' }, { t: 1.2, pose: 'mid' }, { t: 1.8, pose: 'long' }, { t: 2.4, pose: 'point' }, { t: 3.0, pose: 'flex' }, { t: 3.6, pose: 'point' }, { t: 4.2, pose: 'flex' },
  { t: 4.5, pose: 'long' }, { t: 4.95, pose: 'mid' }, { t: 5.4, pose: 'table' }, { t: 6.0, pose: 'table' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
H.kin(ex, {
  'Hip flexion': [`${H.deg(table.ch.hip_r.flex)} in tabletop`, `${H.deg(poses.long.ch.hip_r.flex)} with the legs extended`],
  'Knee flexion': [H.deg(table.ch.knee_r.flex), `${H.deg(poses.long.ch.knee_r.flex)}`],
  Ankle: ['Relaxed', `${H.deg(poses.point.ch.ankle_r.dorsi)} pointed to ${H.deg(poses.flex.ch.ankle_r.dorsi)} flexed (joint channel)`],
  'Low back': ['Flat on the mat', 'Unchanged (pelvis still)'],
  Tempo: ['Tabletop 0.6 s', '1.2 s out, two 1.2 s point-and-flex cycles, 1.2 s back, 0.6 s pause'],
});
H.finish(ex, m, { pad: 4 });
