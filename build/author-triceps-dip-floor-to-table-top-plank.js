// Triceps Dip Floor to Table Top Plank:
// a floor triceps dip followed by a reverse table top. Sitting on a mat, palms flat just behind the hips,
// fingers forward, knees bent and feet flat well out in front (all planted). Press up on straight arms, dip by bending
// the elbows straight back, press back up, then drive the hips up until the trunk and thighs are level (shins upright,
// arms straight), hold briefly and lower the hips back to the start. Built by b8-60 floorDip with opt.table. Bilateral.
const { derive, floorDip } = require('./families/b8-60');
const meta = derive('bench-dip-on-floor', {
  id: 'triceps-dip-floor-to-table-top-plank', name: 'Triceps Dip Floor to Table Top Plank', url: '',
  aliases: ['Floor dip to reverse table top', 'Crab dip to table top', 'Floor triceps dip with hip lift', 'Dip to tabletop bridge'],
  bodyPart: 'Hips (glutes)', secondaryBodyParts: ['Upper arms (triceps)', 'Hamstrings', 'Core'],
  equipment: ['Mat', 'Body weight'], difficulty: 'Beginner', mechanics: 'Compound (elbow extension, then hip extension)',
  muscles: { target: ['triceps_r', 'triceps_l', 'glute_max_r', 'glute_max_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l'], stabilizer: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  rx: { sets: '2-3', reps: '8-12', tempo: 'Dip 2 s down, 1 s up; hips up 1 s, 1 s hold, 1 s down', progression: 'Longer table-top hold, then single-leg table top' },
  cues: [['setup', 'Sit on the mat, palms just behind the hips with the fingers forward, knees bent, feet flat; press up on straight arms.'],
    ['lower', 'Bend the elbows straight back and lower the hips toward the floor.'], ['bottom', 'Hover just above the floor.'],
    ['press', 'Press back up to straight arms.'], ['bridge', 'Drive the hips up until the trunk and thighs are level, knees over the ankles.'],
    ['hold', 'Squeeze the glutes; chest open, chin slightly tucked.'], ['drop', 'Lower the hips back down under control.'], ['reset', 'Arms straight, hips just off the floor; repeat.']],
  mistakes: [['Hips sagging in the table top', 'Squeeze the glutes until the trunk and thighs are level.'], ['Head dropping back', 'Keep a long neck; look at the ceiling or slightly forward.'], ['Elbows flaring in the dip', 'Point the elbows straight back.'], ['Rushing the transitions', 'Finish the dip before lifting the hips.']],
  kin: [['Elbow flexion', 'Arms straight at the top to about 60-90 degrees at the bottom of the dip (clinical opinion)'], ['Shoulder extension', 'Dips with the hands behind take the shoulder far into extension (McKenzie 2022); keep the range comfortable', ['mckenzie2022']], ['Table top', 'Trunk and thighs about level, shins near vertical, knees about 90 degrees (clinical opinion)'], ['Hip travel', 'Short dip close to the hands, then the hips rise to the table top (clinical opinion)']],
  safety: { regressions: ['Do the dip and the table top as separate sets.'], progressions: ['Single-leg table top.', 'Pause in the table top.'], modify: ['Turn the fingers slightly out if the wrists complain.'] },
}, (m) => {
  const P = [['setup', 'Arms straight', 0.6], ['lower', 'Dip', 2.2, 'inhale'], ['bottom', 'Bottom', 2.5, 'hold'], ['press', 'Press up', 3.5, 'exhale'], ['bridge', 'Hips up', 4.6, 'exhale'], ['hold', 'Table top', 5.6, 'hold'], ['drop', 'Hips down', 6.7, 'inhale'], ['reset', 'Start', 7.2]];
  let t0 = 0; m.timeline.phases = P.map(([id, label, end, breath], i) => { const ph = { id, label, start: t0, end, breath: breath || 'natural', cue: `c${i + 1}` }; t0 = end; return ph; });
  m.timeline.duration = 7.2;
  const curve = (lo, hi, dipW, bridgeW) => [[0, lo], [0.6, lo + (hi - lo) * 0.3], [2.2, lo + (hi - lo) * 0.7 * dipW], [2.5, lo + (hi - lo) * 0.8 * dipW], [3.5, lo + (hi - lo) * dipW], [4.6, lo + (hi - lo) * bridgeW], [5.6, lo + (hi - lo) * bridgeW], [6.7, lo + (hi - lo) * 0.4], [7.2, lo]].map(([t, v]) => [t, +v.toFixed(2)]);
  const A = { triceps: [0.1, 0.75, 1, 0.45], ant_deltoid: [0.06, 0.45, 1, 0.4], pec: [0.06, 0.4, 1, 0.25], glute_max: [0.05, 0.75, 0.2, 1], hamstrings: [0.05, 0.55, 0.15, 1], lats: [0.03, 0.25, 1, 0.6], rhomboids_midtrap: [0.05, 0.3, 0.8, 1], forearm_flexors: [0.05, 0.25, 1, 0.8] };
  m.activation = {};
  for (const [k, [lo, hi, d, b]] of Object.entries(A)) for (const s of ['r', 'l']) m.activation[`${k}_${s}`] = curve(lo, hi, d, b);
  m.activation.core = curve(0.05, 0.4, 0.6, 1); m.activation.spinal_extensors_r = m.activation.spinal_extensors_l = curve(0.05, 0.45, 0.3, 1);
  Object.assign(m.exercise.muscleNotes, { glute_max_r: 'Drive the hips up into the table top (clinical opinion).', glute_max_l: 'Drive the hips up into the table top (clinical opinion).', hamstrings_r: 'Help extend the hips with the knees bent (clinical opinion).', hamstrings_l: 'Help extend the hips with the knees bent (clinical opinion).', spinal_extensors_r: 'Hold the trunk level in the table top (clinical opinion).', spinal_extensors_l: 'Hold the trunk level in the table top (clinical opinion).' });
  delete m.exercise.muscleNotes.glutes;
});
module.exports = { ex: floorDip(meta, { footX: 74, hip: 60, knee: 55, seatTop: 14, minHip: 3, table: true, hz: 30, tableKnee: 90, tableElev: 5 }).ex };
