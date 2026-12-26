// Band Lying Hip External Rotation:
// lying face down on a mat, arms resting overhead, the right knee bent 90 degrees
// (shin vertical, foot flexed). A band looped round a rack upright on the right, at about ankle height, is cuffed round
// the right shin just above the ankle. Keeping the knee and pelvis on the mat, the hip turns out: the foot swings in
// toward the midline, over the resting left leg, to about 40 degrees, pause, and returns slowly against the band.
// Authored on the right. Prone base: gear-g3attach proneLie; builder build/families/b8-37.js proneRot.
const K = require('./families/b7-08');
const X = require('./families/b8-37');
const m = K.meta({
  id: 'band-lying-hip-external-rotation', name: 'Band Lying Hip External Rotation', url: '',
  aliases: ['Prone banded hip external rotation', 'Lying band hip ER', 'Prone hip external rotation with band'], bodyPart: 'Hips (deep rotators, glutes)', secondary: ['Thighs'],
  equipment: ['Resistance band', 'Rack upright (low band anchor)', 'Mat'], mechanics: 'Isolation (hip external rotation)', plane: 'Transverse', side: 'right', cam: 'back',
  muscles: { target: ['glute_max_r'], synergist: ['glute_med_r'], stabilizer: ['core', 'hamstrings_r', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['adductors_r'] },
  notes: { glute_max_r: 'The deep hip rotators and gluteus maximus turn the hip out; the rig has no separate deep-rotator region (Macadam 2015).', glute_med_r: 'Posterior fibres assist external rotation (Macadam 2015).', core: 'Keeps the pelvis flat on the mat (clinical opinion).', hamstrings_r: 'Hold the knee bent at 90 degrees (clinical opinion).', spinal_extensors_r: 'Steady the low back (clinical opinion).', adductors_r: 'Lengthen slightly as the hip turns out (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the foot swings in, breathe in as it returns.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or a longer hold' },
  ph: [['Lie face down, knee bent', 0.8, 'Lie face down, band cuffed round the right shin from the upright on your right, knee bent 90 degrees.'], ['Turn the hip out', 1.2, 'Breathe out and let the foot swing in over the other leg as the hip turns out; knee stays on the mat.'], ['Hold', 0.5, 'Pause at the end of the turn; pelvis flat.'], ['Return', 1.8, 'Breathe in and bring the shin back to vertical slowly against the band.'], ['Reset', 0.7, 'Keep a little band tension; repeat, then switch legs.']],
  mistakes: [['Hip lifting off the mat', 'Keep both hip bones down; turn less.'], ['Knee sliding sideways', 'The knee stays put; only the shin swings.'], ['Letting the band snap the leg back', 'Return over about 2 s.']],
  kin: [['Knee flexion', 'Held at about 90 degrees (clinical opinion)', []], ['Hip rotation', 'External rotation to about 35-45 degrees prone (clinical opinion; hip rotator training reviewed by Macadam 2015)', ['macadam2015']], ['Band', 'Elastic resistance from the side (Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Pinching at the front of the hip or pain in the knee: make the arc smaller.'], modify: ['A folded towel under the hips if the low back arches.'], regressions: ['Same movement without a band.'], progressions: ['Stronger band.', 'Seated band hip external rotation.'] },
  act: { glute_max_r: [0.1, 0.55], glute_med_r: [0.1, 0.4], core: [0.08, 0.15], hamstrings_r: [0.12, 0.18], spinal_extensors_r: [0.06, 0.12], spinal_extensors_l: [0.06, 0.12] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Foot swings in as the hip turns out' }],
  checks: { stillJoints: ['pelvis', 'knee_r'] },
});
X.proneRot(m, 'ext');
