// Band Lying Hip Internal Rotation:
// lying face down on a mat, arms resting overhead, the right knee bent 90 degrees
// (shin vertical, foot flexed). A band looped round a rack upright on the left, at about mid-shin height, is cuffed round
// the right shin just above the ankle; the strand runs over the resting left leg. Keeping the knee and pelvis on the
// mat, the hip turns in: the foot swings out to the side to about 40 degrees, pause, and returns slowly against the band.
// Authored on the right. Prone base: gear-g3attach proneLie; builder build/families/b8-37.js proneRot.
//
const K = require('./families/b7-08');
const X = require('./families/b8-37');
const m = K.meta({
  id: 'band-lying-hip-internal-rotation', name: 'Band Lying Hip Internal Rotation', url: '',
  aliases: ['Prone banded hip internal rotation', 'Lying band hip IR', 'Prone hip internal rotation with band'], bodyPart: 'Hips (glute medius, minimus)', secondary: ['Thighs'],
  equipment: ['Resistance band', 'Rack upright (band anchor)', 'Mat'], mechanics: 'Isolation (hip internal rotation)', plane: 'Transverse', side: 'right', cam: 'back',
  muscles: { target: ['glute_med_r'], synergist: ['adductors_r', 'hip_flexors_r'], stabilizer: ['core', 'hamstrings_r', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['glute_max_r'] },
  notes: { glute_med_r: 'Anterior gluteus medius and minimus turn the hip in (clinical opinion).', adductors_r: 'Assist internal rotation from this position (clinical opinion).', hip_flexors_r: 'Tensor fasciae latae assists internal rotation; the rig groups it with the hip flexors (clinical opinion).', core: 'Keeps the pelvis flat on the mat (clinical opinion).', hamstrings_r: 'Hold the knee bent at 90 degrees (clinical opinion).', glute_max_r: 'The deep external rotators lengthen as the foot swings out (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the foot swings out, breathe in as it returns.', cadence: 'About 1.2 s out, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or a longer hold' },
  ph: [['Lie face down, knee bent', 0.8, 'Lie face down, band cuffed round the right shin from the upright on your left, knee bent 90 degrees.'], ['Turn the hip in', 1.2, 'Breathe out and let the foot swing out to the side as the hip turns in; knee stays on the mat.'], ['Hold', 0.5, 'Pause at the end of the turn; pelvis flat.'], ['Return', 1.8, 'Breathe in and bring the shin back to vertical slowly against the band.'], ['Reset', 0.7, 'Keep a little band tension; repeat, then switch legs.']],
  mistakes: [['Hip rolling up off the mat', 'Keep both hip bones down; turn less.'], ['Knee sliding sideways', 'The knee stays put; only the shin swings.'], ['Letting the band snap the leg back', 'Return over about 2 s.']],
  kin: [['Knee flexion', 'Held at about 90 degrees (clinical opinion)', []], ['Hip rotation', 'Internal rotation to about 35-45 degrees prone (clinical opinion)', []], ['Band', 'Elastic resistance from the opposite side (Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Pain on the inside of the knee: make the arc smaller.'], modify: ['A folded towel under the hips if the low back arches.'], regressions: ['Same movement without a band.'], progressions: ['Stronger band.', 'Seated band hip internal rotation.'] },
  act: { glute_med_r: [0.1, 0.5], adductors_r: [0.08, 0.3], hip_flexors_r: [0.08, 0.25], core: [0.08, 0.15], hamstrings_r: [0.12, 0.18], spinal_extensors_r: [0.06, 0.12], spinal_extensors_l: [0.06, 0.12] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Foot swings out as the hip turns in' }],
  checks: { stillJoints: ['pelvis', 'knee_r'] },
});
X.proneRot(m, 'int');
