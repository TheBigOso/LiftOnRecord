// Shoulder grip Inverted Row: lying under a fixed
// bar set at about hip height (drawn as a low bar station), overhand grip with the hands just outside the shoulders, legs
// straight with the heels on the floor, body straight from the heels to the head. Pull the chest up to the bar, squeeze
// the shoulder blades, and lower to long arms. The hands stay fixed on the bar while the body turns about the heels
// (gear-g3-bars.js leanRow, style 'fixed'). Bilateral, body weight. Family b8-01.js barRow.
const X = require('./families/b8-01');
const m = X.gmeta({
  id: 'shoulder-grip-inverted-row', name: 'Shoulder grip Inverted Row', aliases: ['Inverted row (shoulder-width grip)', 'Bar body row', 'Australian pull-up', 'Supine bar row'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius)', secondary: ['Biceps', 'Rear shoulders', 'Core'], equipment: ['Fixed bar (Smith machine, rack or low bar)'], difficulty: 'Beginner',
  mechanics: 'Compound (horizontal pull, body weight)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the elbows down and back beside the ribs.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the bar.', core: 'Keeps the body straight (Fenwick 2009: inverted rows load the trunk).', glute_max: 'Keeps the hips up in line with the shoulders.', hamstrings: 'Hold the straight legs and the heels down.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '8-12', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Lower bar or feet raised'],
  phases: [['setup', 'Hang under the bar', 0, 0.5, 'natural', 0.3, 'Lie under the bar, hands overhand just outside the shoulders, legs straight, heels down, body straight.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.9, 'Pull the chest to the bar, elbows about 45 degrees from the body.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.95, 'Squeeze the shoulder blades together, hips up.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.5, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.3, 'Reset the body line, then repeat.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes; hips in line with the shoulders and heels.'], ['Elbows flaring straight out', 'Keep the elbows about 45 degrees from the body.'], ['Chin reaching for the bar', 'Pull the chest, not the chin, to the bar.'], ['Half reps', 'Lower all the way to long arms.']],
  kin: [['Body angle', 'Bar about hip height: the body starts about 25-35 degrees above level (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 100 degrees or more with the chest at the bar (clinical opinion)'], ['Grip', 'Overhand, hands just outside the shoulders (clinical opinion)'], ['Legs', 'Straight, heels on the floor (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bar is locked and cannot move.'], modify: ['Bend the knees (easier).', 'Higher bar (more upright body).'], regressions: ['Inverted row bent knees.', 'Inverted row under table.'], progressions: ['Feet raised on a bench.', 'Pause at the top, then a weight vest.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the bar' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
}, '');
X.barRow(m, { grip: 'over', HZ: 24, alphaT: 42, elbowZ: 8 });
