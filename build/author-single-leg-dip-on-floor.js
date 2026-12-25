// Single Leg Dip on Floor: the
// floor triceps dip with one leg held straight out. Sitting on a mat, palms flat just behind the hips, fingers forward
// (planted); the left knee bent with that foot flat (planted), the right leg straight and lifted off the floor. Press
// the hips up on straight arms, bend the elbows straight back to lower toward the floor, press back up; the raised leg
// stays up throughout. Built by b8-60 floorDip with opt.lift. Authored with the right leg raised (the player mirrors).
const { derive, floorDip } = require('./families/b8-60');
const meta = derive('bench-dip-on-floor', {
  id: 'single-leg-dip-on-floor', name: 'Single Leg Dip on floor', url: '',
  aliases: ['Single-leg floor triceps dip', 'One-leg floor dip', 'Floor dip with leg raised', 'Single-leg crab dip'],
  equipment: ['Mat', 'Body weight'], difficulty: 'Intermediate', laterality: 'Unilateral (legs); arms bilateral', authoredSide: 'right',
  muscles: { target: ['triceps_r', 'triceps_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l'], stabilizer: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core', 'obliques_r', 'obliques_l', 'hip_flexors_r', 'quads_r', 'glute_max_l'] },
  rx: { sets: '2-3', reps: '8-15 per leg', progression: 'Slower lowering, a pause at the bottom, then a bench dip with one leg raised' },
  cues: [['setup', 'Sit on the mat, palms just behind the hips with the fingers forward; bend one knee with the foot flat and lift the other leg straight. Press up on straight arms.'],
    ['lower', 'Breathe in and bend the elbows straight back, lowering the hips toward the floor.'], ['bottom', 'Hover just above the floor; keep the raised leg up.'],
    ['press', 'Press through the palms until the arms are straight, hips level.'], ['reset', 'Shoulders down; repeat, then switch legs.']],
  mistakes: [['Hips tilting toward the raised leg', 'Keep the hips level; brace the trunk.'], ['Dropping the raised leg', 'Hold it straight and still the whole set.'], ['Pushing hard through the standing foot', 'Keep the work in the arms.'], ['Elbows flaring out', 'Point the elbows straight back.']],
  kin: [['Elbow flexion', 'Arms straight at the top to about 60-90 degrees at the bottom (clinical opinion)'], ['Shoulder extension', 'Dips with the hands behind take the shoulder far into extension (McKenzie 2022); keep the range comfortable', ['mckenzie2022']], ['Raised leg', 'Straight leg held off the floor, hips level (clinical opinion)'], ['Hip travel', 'Hips move straight down and up close to the hands, a short range (clinical opinion)']],
  safety: { regressions: ['Both feet down (floor triceps dip).'], progressions: ['Bench dip with one leg raised.', 'Pause at the bottom.'], modify: ['Turn the fingers slightly out if the wrists complain.'] },
}, (m) => {
  const a = m.activation;
  for (const k of ['obliques_r', 'obliques_l', 'hip_flexors_r', 'quads_r']) a[k] = (a.core || []).map(([t, v]) => [t, +(v * (k === 'hip_flexors_r' || k === 'quads_r' ? 1.6 : 1.2)).toFixed(2)]);
  a.glute_max_l = (a.quads_l || a.core).map(([t, v]) => [t, v]);
  delete a.quads_l;
  Object.assign(m.exercise.muscleNotes, { hip_flexors_r: 'Hold the straight leg up off the floor (clinical opinion).', obliques_r: 'Keep the hips level over one foot (clinical opinion).', obliques_l: 'Keep the hips level over one foot (clinical opinion).', quads_r: 'Keep the raised knee straight (clinical opinion).', glute_max_l: 'The standing side steadies the hips (clinical opinion).' });
});
module.exports = { ex: floorDip(meta, { footX: 48, hip: 80, knee: 85, seatTop: 14, minHip: 3, lift: { up: 38 } }).ex };
