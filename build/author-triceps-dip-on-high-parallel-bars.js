// Triceps Dip on High Parallel Bars:
// supported on high parallel bars (gymnastics-style, bars 150 cm high and 52 cm apart) with straight arms,
// trunk upright and the legs hanging straight down (the bars are high enough that the feet never come near the floor).
// Elbows bend straight back as the body lowers until the upper arms are about parallel to the floor, then press back to
// straight arms. Unlike the dip-station triceps dip (knees bent, feet behind) the legs stay long under the body.
// Bilateral. Built by g3-benches.dips (hands planted on the bars, each key solves the root for a shoulder height and lean).
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const B = require('./families/g3-benches');

const meta = F.meta({
  id: 'triceps-dip-on-high-parallel-bars', name: 'Triceps Dip on High Parallel Bars', url: '',
  aliases: ['High parallel bar dip', 'Straight-leg bar dip', 'Gymnastics parallel bar dip'], bodyPart: 'Upper arms (triceps)', secondary: ['Chest (lower pecs)', 'Front shoulders', 'Core'],
  equipment: ['High parallel bars', 'Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (elbow extension, shoulder flexion from extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: DIP.muscles, notes: DIP.notes, breathing: DIP.breathing,
  rx: { sets: '3-4', reps: '6-12', tempo: '2-0-1-0', rest: '90 s', load: 'Bodyweight', progression: 'More reps, then a dip belt' },
  phases: DIP.phases('Bend the elbows straight back and lower with the trunk upright, legs long.', 'Upper arms about parallel to the floor.', 'Press back up to straight arms.', 'Support on straight arms, shoulders down, legs straight under you.'),
  mistakes: [['Shoulders rolling forward at the bottom', 'Keep the chest up and stop at about parallel.'], ['Elbows flaring out', 'Elbows track straight back.'], ['Swinging the legs', 'Legs together and still under the body.'], ['Shrugging', 'Push the shoulders down away from the ears.']],
  kin: DIP.kin('Nearly upright, a few degrees forward (triceps emphasis) (clinical opinion)', 'Straight to about 90 degrees at the bottom (McKenzie 2022)'),
  safety: { cautions: ['Shoulder pain at the bottom: reduce the depth (clinical opinion).', 'Mount the high bars from a box or stand.'], modify: ['Shallower dip.'], regressions: ['Bench dip.', 'Band-assisted dip.'], progressions: ['Weighted dip.', 'Deep dip.'] },
  act: DIP.act, cite: ['mckenzie2022', 'boehler2011'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Body lowers' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
B.dips(meta, { barH: 150, gap: 52, lean0: 4, lean1: 11, dx1: 20, hip: 4, knee: 6, ankle: -30, leanNote: 'upright: triceps emphasis' });
