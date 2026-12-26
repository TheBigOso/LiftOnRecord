// Band Seated Hip Internal Rotation:
// seated tall on the end of a flat bench, hands on the bench behind the hips
// (planted), left foot flat on the floor (planted), a mini band looped round both ankles. The right foot hovers just off
// the floor with the knee bent 90 degrees. Keeping the knees in place, the hip turns in: the right foot swings out to the
// side against the band to about 35 degrees, pause, and returns slowly. Authored on the right. Seat from gear-g3attach
// seatedBase / handsOn; GA.bandLoop round the ankles; builder build/families/b8-37.js seatedRot.
const K = require('./families/b7-08');
const X = require('./families/b8-37');
const m = K.meta({
  id: 'band-seated-hip-internal-rotation', name: 'Band Seated Hip Internal Rotation', url: '',
  aliases: ['Seated banded hip internal rotation', 'Seated mini band hip IR', 'Banded seated hip rotation, in'], bodyPart: 'Hips (glute medius, minimus)', secondary: ['Thighs'],
  equipment: ['Resistance band (mini loop around the ankles)', 'Flat bench'], mechanics: 'Isolation (hip internal rotation)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['glute_med_r'], synergist: ['adductors_r', 'hip_flexors_r'], stabilizer: ['core', 'hamstrings_r', 'quads_l', 'glute_med_l'], lengthened: ['glute_max_r'] },
  notes: { glute_med_r: 'Anterior gluteus medius and minimus turn the hip in (clinical opinion).', adductors_r: 'Assist internal rotation in sitting (clinical opinion).', hip_flexors_r: 'Tensor fasciae latae assists internal rotation; the rig groups it with the hip flexors (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', hamstrings_r: 'Hold the knee bent (clinical opinion).', quads_l: 'Steady the planted leg against the band (clinical opinion).', glute_med_l: 'Holds the left leg still against the band (clinical opinion).', glute_max_r: 'The deep external rotators lengthen as the foot swings out (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the foot swings out, breathe in as it returns.', cadence: 'About 1.2 s out, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or a longer hold' },
  ph: [['Seated, band on', 0.8, 'Sit tall on the end of the bench, mini band round both ankles, right foot just off the floor.'], ['Turn the hip in', 1.2, 'Breathe out and swing the right foot out to the side; the knee stays in place.'], ['Hold', 0.5, 'Pause at the end of the turn.'], ['Return', 1.8, 'Breathe in and let the foot come back in slowly against the band.'], ['Reset', 0.7, 'Shin about vertical; repeat, then switch legs.']],
  mistakes: [['Knee drifting in or out', 'Keep the knee over the same spot; only the shin swings.'], ['Leaning away from the moving leg', 'Sit tall and level.'], ['Letting the band snap the foot back', 'Return over about 2 s.']],
  kin: [['Knee flexion', 'Held at about 90 degrees (clinical opinion)', []], ['Hip rotation', 'Internal rotation to about 30-40 degrees seated (clinical opinion)', []], ['Band', 'Mini loop round both ankles (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Pain on the inside of the knee: make the arc smaller.'], modify: ['Lighter band.'], regressions: ['Same movement without a band.'], progressions: ['Stronger band.', 'Band lying hip internal rotation.'] },
  act: { glute_med_r: [0.1, 0.48], adductors_r: [0.08, 0.28], hip_flexors_r: [0.08, 0.22], core: [0.08, 0.14], hamstrings_r: [0.1, 0.15], quads_l: [0.08, 0.14], glute_med_l: [0.06, 0.15] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Foot swings out as the hip turns in' }],
  checks: { stillJoints: ['pelvis', 'knee_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});
X.seatedRot(m, 'int');
