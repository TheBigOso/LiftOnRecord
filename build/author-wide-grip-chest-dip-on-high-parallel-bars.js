// Wide Grip Chest Dip on High Parallel Bars:
// supported on straight arms on high parallel bars set wide (150 cm high, 66 cm apart, wider than the shoulders),
// knees bent and feet together behind. Lean the trunk forward (about 10 growing to 30 degrees) as the elbows bend and travel
// out to the sides over the wide bars, lowering until the upper arms are about parallel to the floor, then press back to
// straight arms. Bilateral. Built by g3-benches.dips (hands planted on the bars, each key solves the root for a shoulder
// height and trunk lean) with the bar gap widened.
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const B = require('./families/g3-benches');

const meta = F.meta({
  id: 'wide-grip-chest-dip-on-high-parallel-bars', name: 'Wide Grip Chest Dip on High Parallel Bars', url: '',
  aliases: ['Wide parallel bar chest dip', 'Wide dip (chest)', 'High bar wide-grip dip'], bodyPart: 'Chest (lower and outer pecs)', secondary: ['Upper arms (triceps)', 'Front shoulders', 'Core'],
  equipment: ['High parallel bars (wide setting)', 'Body weight'], difficulty: 'Advanced', mechanics: 'Compound (shoulder flexion and horizontal adduction, elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: F.both('pec'), synergist: F.both('ant_deltoid', 'triceps'), stabilizer: [...F.both('lats', 'rhomboids_midtrap', 'forearm_flexors', 'serratus'), 'core'], lengthened: [] },
  notes: F.notes2({ pec: 'Main mover: the wide hands and forward lean put the chest under more stretch at the bottom (McKenzie 2022; clinical opinion for the width effect).', ant_deltoid: 'Flexes the shoulder out of the bottom (McKenzie 2022).', triceps: 'Straighten the elbows (McKenzie 2022).', lats: 'Hold the shoulders down (clinical opinion).', rhomboids_midtrap: 'Keep the shoulder blades set (clinical opinion).', forearm_flexors: 'Grip the bars (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', core: 'Keeps the body still (clinical opinion).' }),
  breathing: DIP.breathing,
  rx: { sets: '3-4', reps: '6-10', tempo: '2-0-1-0', rest: '90-120 s', load: 'Bodyweight', progression: 'More reps, then a dip belt' },
  phases: DIP.phases('Lean forward and bend the elbows out over the bars as you lower.', 'Upper arms about parallel to the floor, chest forward.', 'Press back up to straight arms.', 'Support on straight arms on the wide bars, shoulders down, knees bent.'),
  mistakes: [['Going too deep with the wide hands', 'Stop at about parallel; the wide grip already stretches the front of the shoulder.'], ['Staying upright', 'Lean the chest forward to keep the work on the pecs.'], ['Shrugging', 'Push the shoulders down away from the ears.'], ['Swinging the legs', 'Keep the knees bent and the feet still.']],
  kin: DIP.kin('Forward lean growing from about 10 to 30 degrees (chest emphasis) (clinical opinion)', 'Straight to about 90 degrees at the bottom (McKenzie 2022)'),
  safety: { cautions: ['Shoulder pain at the bottom: reduce the depth or narrow the bars (clinical opinion).', 'Mount the high bars from a box or stand.', 'Build up from standard-width dips first.'], modify: ['Shallower dip.', 'Standard bar width.'], regressions: ['Chest dip (standard width).', 'Band-assisted dip.'], progressions: ['Weighted dip.', 'Slow 4 s lowering.'] },
  act: F.act2({ pec: [0.15, 0.88], ant_deltoid: [0.12, 0.6], triceps: [0.12, 0.65], lats: [0.15, 0.3], rhomboids_midtrap: [0.1, 0.25], forearm_flexors: [0.3, 0.45], serratus: [0.15, 0.3], core: [0.15, 0.3] }), cite: ['mckenzie2022'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Body lowers' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
B.dips(meta, { barH: 150, gap: 66, lean0: 10, lean1: 30, dx1: 24, hip: 20, knee: 85, pole: 0.9, leanNote: 'forward: chest emphasis' });
