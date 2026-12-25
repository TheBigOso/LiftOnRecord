// Band Seated Hip External Rotation:
// seated tall on the end of a flat bench, hands on the bench behind the hips
// (planted), left foot flat on the floor (planted), feet a little wider than the hips. A band looped round a rack upright
// on the right, at ankle height, is cuffed round the right shin just above the ankle; the right foot hovers just off the
// floor with the knee bent 90 degrees. Keeping the thigh still on the bench, the hip turns out: the foot swings in toward
// the midline to about 35 degrees, pause, and returns slowly against the band. Authored on the right. Seat from
// gear-g3attach seatedBase / handsOn; builder build/families/b8-37.js seatedRot.
const K = require('./families/b7-08');
const X = require('./families/b8-37');
const m = K.meta({
  id: 'band-seated-hip-external-rotation', name: 'Band Seated Hip External Rotation', url: '',
  aliases: ['Seated banded hip external rotation', 'Seated band hip ER', 'Banded seated hip rotation, out'], bodyPart: 'Hips (deep rotators, glutes)', secondary: ['Thighs'],
  equipment: ['Resistance band', 'Rack upright (low band anchor)', 'Flat bench'], mechanics: 'Isolation (hip external rotation)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['glute_max_r'], synergist: ['glute_med_r'], stabilizer: ['core', 'hamstrings_r', 'quads_l'], lengthened: ['adductors_r'] },
  notes: { glute_max_r: 'The deep hip rotators and gluteus maximus turn the hip out; the rig has no separate deep-rotator region (Macadam 2015).', glute_med_r: 'Posterior fibres assist external rotation (Macadam 2015).', core: 'Keeps the trunk tall and still (clinical opinion).', hamstrings_r: 'Hold the knee bent (clinical opinion).', quads_l: 'Steady the planted leg (clinical opinion).', adductors_r: 'Lengthen slightly as the hip turns out (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the foot swings in, breathe in as it returns.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or move the bench farther from the upright' },
  ph: [['Seated, band on', 0.8, 'Sit tall on the end of the bench, band cuffed round the right shin from the upright on your right, foot just off the floor.'], ['Turn the hip out', 1.2, 'Breathe out and swing the foot in toward the midline; the thigh stays still on the bench.'], ['Hold', 0.5, 'Pause at the end of the turn.'], ['Return', 1.8, 'Breathe in and let the band draw the foot back out slowly.'], ['Reset', 0.7, 'Shin about vertical; repeat, then switch legs.']],
  mistakes: [['Leaning the trunk to help', 'Sit tall; only the shin swings.'], ['Thigh lifting or sliding', 'Keep the thigh on the bench and the knee in place.'], ['Letting the band snap the foot back', 'Return over about 2 s.']],
  kin: [['Knee flexion', 'Held at about 90 degrees (clinical opinion)', []], ['Hip rotation', 'External rotation to about 30-40 degrees seated (clinical opinion; Macadam 2015)', ['macadam2015']], ['Band', 'Elastic resistance from the side (Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Pain in the knee or a pinch in the hip: make the arc smaller.'], modify: ['Lighter band.'], regressions: ['Same movement without a band.'], progressions: ['Stronger band.', 'A 2 s hold at the end.'] },
  act: { glute_max_r: [0.1, 0.5], glute_med_r: [0.1, 0.38], core: [0.08, 0.15], hamstrings_r: [0.1, 0.15], quads_l: [0.08, 0.12] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Foot swings in as the hip turns out' }],
  checks: { stillJoints: ['pelvis', 'knee_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});
X.seatedRot(m, 'ext');
