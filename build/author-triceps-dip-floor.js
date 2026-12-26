// Triceps Dip Floor: floor dip
// with no bench. Sitting on a mat, palms flat on the floor just behind the hips, fingers forward, knees bent and feet
// flat (all planted). Press the hips a hand's width off the floor with straight arms, then bend the elbows straight back
// to lower the hips toward the floor without sitting down, and press back up. Built by b8-60 floorDip (the floor branch
// of g3-benches.handsBehindDip). Bilateral.
const { derive, floorDip } = require('./families/b8-60');
const meta = derive('bench-dip-on-floor', {
  id: 'triceps-dip-floor', name: 'Triceps Dip Floor', url: '',
  aliases: ['Floor triceps dip', 'Floor dip', 'Crab dip', 'Floor tricep dip (no bench)'],
  equipment: ['Mat', 'Body weight'], difficulty: 'Beginner',
  muscles: { target: ['triceps_r', 'triceps_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l'], stabilizer: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core', 'quads_r', 'quads_l'] },
  rx: { sets: '2-3', reps: '12-20', progression: 'Slower lowering, a pause at the bottom, then one leg raised' },
  cues: [['setup', 'Sit on the mat, palms just behind the hips with the fingers forward, knees bent and feet flat; press the hips up on straight arms.'],
    ['lower', 'Breathe in and bend the elbows straight back, lowering the hips toward the floor.'], ['bottom', 'Stop just before the buttocks touch the floor.'],
    ['press', 'Press through the palms until the arms are straight.'], ['reset', 'Shoulders down and back; repeat.']],
  mistakes: [['Sitting down between reps', 'Keep the hips hovering just off the floor at the bottom.'], ['Elbows flaring out', 'Point the elbows straight back.'], ['Shrugging the shoulders to the ears', 'Keep the shoulders down and the chest open.'], ['Pushing with the legs', 'Keep the feet light; let the arms do the work.']],
  kin: [['Elbow flexion', 'Arms straight at the top to about 60-90 degrees at the bottom; the floor limits the range (clinical opinion)'], ['Shoulder extension', 'Dips with the hands behind take the shoulder far into extension (McKenzie 2022); keep the range comfortable', ['mckenzie2022']], ['Upper arm angle to the floor', 'Upper arms angle down and back; they never pass parallel on the floor (clinical opinion)'], ['Hip travel', 'Hips move straight down and up close to the hands, a short range (clinical opinion)']],
  safety: { regressions: ['Smaller range.', 'Feet closer to the hips.'], progressions: ['Single-leg floor dip.', 'Bench dip.', 'Feet further out.'], modify: ['Turn the fingers slightly out if the wrists complain.'] },
});
module.exports = { ex: floorDip(meta, { footX: 48, hip: 80, knee: 85, seatTop: 14, minHip: 3 }).ex };
