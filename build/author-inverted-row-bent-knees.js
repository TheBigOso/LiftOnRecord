// Inverted Row Bent Knees: lying under a fixed
// bar set at about hip height (drawn as a low bar station), overhand grip about shoulder width, knees bent about 75 degrees
// with the feet flat on the floor and the body straight from the knees to the head. Pull the chest up to the bar, squeeze
// the shoulder blades, and lower to long arms. The hands stay fixed on the bar while the knee-to-head line turns about the
// planted feet (gear-g3-bars.js leanRow, style 'fixed', bent-knee body: the feet stay flat and the shins tilt). Bilateral,
// body weight. Family b8-01.js barRow.
const X = require('./families/b8-01');
const m = X.gmeta({
  id: 'inverted-row-bent-knees', name: 'Inverted Row Bent Knees', aliases: ['Bent-knee inverted row', 'Bent-knee bar body row', 'Bent-knee Australian pull-up'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius)', secondary: ['Biceps', 'Rear shoulders', 'Glutes'], equipment: ['Fixed bar (Smith machine, rack or low bar)'], difficulty: 'Beginner',
  mechanics: 'Compound (horizontal pull, body weight, knees bent)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['glute_max*', 'core', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the elbows down and back beside the ribs.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the bar.', glute_max: 'Keeps the hips up in line with the knees and shoulders.', core: 'Keeps the trunk straight (Fenwick 2009: inverted rows load the trunk).', hamstrings: 'Help hold the hips up with the feet planted.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '8-15', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Straighter legs, then feet raised'],
  phases: [['setup', 'Hang under the bar', 0, 0.5, 'natural', 0.3, 'Lie under the bar, overhand grip about shoulder width, knees bent, feet flat, hips up in line.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.9, 'Pull the chest to the bar, elbows about 45 degrees from the body.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.95, 'Squeeze the shoulder blades together, hips up.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.5, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.3, 'Reset the body line, then repeat.']],
  mistakes: [['Hips dropping toward the floor', 'Squeeze the glutes; knees, hips and shoulders in one line.'], ['Feet too far from the bar', 'Set the feet so the knees bend about 70-90 degrees.'], ['Chin reaching for the bar', 'Pull the chest, not the chin, to the bar.'], ['Half reps', 'Lower all the way to long arms.']],
  kin: [['Body angle', 'Knee-to-head line from about 25-30 degrees above level to about 45 degrees at the top (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 90 degrees or more (clinical opinion)'], ['Grip', 'Overhand, about shoulder width (clinical opinion)'], ['Legs', 'Knees bent about 70-90 degrees, feet flat (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bar is locked and cannot move.'], modify: ['Higher bar (more upright body).', 'Smaller range.'], regressions: ['Inverted row under table.', 'Band seated row.'], progressions: ['Straight legs (shoulder grip inverted row).', 'Feet raised.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the bar' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
}, '');
X.barRow(m, { grip: 'over', HZ: 22, alphaT: 45, knee: 75, elbowZ: 7 });
