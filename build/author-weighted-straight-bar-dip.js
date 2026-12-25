// Weighted Straight Bar Dip:
// supported on straight arms on top of a single straight bar (130 cm high, in front of the hips), overhand grip about
// shoulder width, a dumbbell held upright between the feet (legs together, knees bent). Lean forward over the bar as the elbows bend back and
// out a little, lowering until the upper arms are about parallel to the floor and the bar is near the lower chest, then
// press back to straight arms. Bilateral. Built by b8-55 sbDips (generalized from g3-benches.dips: each key solves the
// root for a shoulder height and trunk lean, the body kept clear of the bar).
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const S = require('./families/b8-55');

const meta = F.meta({
  id: 'weighted-straight-bar-dip', name: 'Weighted Straight Bar Dip', url: '',
  aliases: ['Straight bar dip with a dumbbell', 'Weighted single bar dip', 'Loaded bar dip'], bodyPart: 'Chest (lower pecs)', secondary: ['Upper arms (triceps)', 'Front shoulders', 'Core'],
  equipment: ['Straight bar (dip or pull-up bar at hip height)', 'Dumbbell (between the feet)'], difficulty: 'Advanced', mechanics: 'Compound (shoulder flexion from extension, elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: F.both('pec'), synergist: F.both('triceps', 'ant_deltoid'), stabilizer: [...F.both('lats', 'rhomboids_midtrap', 'forearm_flexors', 'serratus'), 'core'], lengthened: [] },
  notes: F.notes2({ pec: 'Lower fibres press the body up; the forward lean shifts the work toward the chest (McKenzie 2022).', triceps: 'Straighten the elbows (McKenzie 2022).', ant_deltoid: 'Flexes the shoulder out of the bottom (McKenzie 2022).', lats: 'Hold the shoulders down (clinical opinion).', rhomboids_midtrap: 'Keep the shoulder blades set (clinical opinion).', forearm_flexors: 'Grip the bar (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', core: 'Keeps the body still over the bar (clinical opinion).' }),
  breathing: DIP.breathing,
  rx: { sets: '3-4', reps: '6-12', tempo: '2-0-1-0', rest: '90 s', load: 'Body weight plus a dumbbell held between the feet: pick a load you can lower under control for every rep (1-3 reps in reserve)', progression: 'Add 2.5 kg once every rep reaches about parallel' },
  phases: DIP.phases('Bend the elbows and lean the chest forward over the bar as you lower.', 'Upper arms about parallel to the floor, bar near the lower chest.', 'Press back up to straight arms.', 'Support on straight arms on top of the bar, shoulders down, dumbbell squeezed between the feet.'),
  mistakes: [['Shoulders rolling forward at the bottom', 'Keep the chest proud and stop at about parallel.'], ['Dumbbell swinging', 'Squeeze it between the feet and keep the legs still.'], ['Hips swinging under the bar', 'Keep the legs still and the body tight.'], ['Staying upright', 'Lean the chest forward over the bar so it stays balanced.'], ['Shrugging', 'Push the shoulders down away from the ears.']],
  kin: DIP.kin('Forward lean growing to about 30 degrees to balance over the bar (clinical opinion)', 'Straight to about 90 degrees at the bottom (McKenzie 2022)'),
  safety: { cautions: ['Shoulder pain at the bottom: reduce the depth (clinical opinion).', 'Master bodyweight straight bar dips first (about 10 clean reps).', 'Set the dumbbell between the feet from a box; do not let it drop on the feet.'], modify: ['Shallower dip.'], regressions: ['Straight bar dip (bodyweight).', 'Band-assisted dip.'], progressions: ['Heavier dumbbell or a dip belt.', 'Muscle-up transition drills.'] },
  act: F.act2({ pec: [0.15, 0.85], triceps: [0.12, 0.7], ant_deltoid: [0.1, 0.55], lats: [0.15, 0.3], rhomboids_midtrap: [0.1, 0.25], forearm_flexors: [0.3, 0.5], serratus: [0.15, 0.3], core: [0.15, 0.3] }), cite: ['mckenzie2022'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Body lowers' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
S.sbDips(meta, { barH: 130, gap: 50, lean0: 10, lean1: 40, dx1: 10, hip: 15, knee: 50, abd: -1.5, ankle: -20, weight: true, drop: 5, forward: 6.5 });
