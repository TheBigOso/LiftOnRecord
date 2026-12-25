// Underhand Grip Inverted Back Row: lying under a
// fixed bar set at about hip height (Smith machine, rack or low bar; drawn as a low bar station), hands underhand
// (palms toward the head, thumbs out) about shoulder width, legs straight with the heels on the floor and the body straight
// from the heels to the head. Pull the chest up to the bar with the elbows close to the sides, squeeze the shoulder blades,
// and lower to long arms. The hands stay fixed on the bar while the body turns about the heels (gear-g3-bars.js leanRow,
// style 'fixed'). Bilateral, body weight.
// Family b8-01.js barRow.
const X = require('./families/b8-01');
const m = X.gmeta({
  id: 'underhand-grip-inverted-back-row', name: 'Underhand Grip Inverted Back Row', aliases: ['Underhand inverted row', 'Supinated grip inverted row', 'Reverse-grip body row', 'Chin-up grip inverted row'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius) and biceps', secondary: ['Rear shoulders', 'Core'], equipment: ['Fixed bar (Smith machine, rack or low bar)'], difficulty: 'Beginner',
  mechanics: 'Compound (horizontal pull, body weight)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'biceps*'], synergist: ['post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the elbows down and back past the ribs; the underhand grip keeps them tucked.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows; the underhand grip puts the biceps in a strong line of pull.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the bar.', core: 'Keeps the body straight (Fenwick 2009: inverted rows load the trunk).', glute_max: 'Keeps the hips up in line with the shoulders.', hamstrings: 'Hold the straight legs and the heels down.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '8-12', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Lower bar or feet raised'],
  phases: [['setup', 'Hang under the bar', 0, 0.5, 'natural', 0.3, 'Lie under the bar, hands underhand about shoulder width, legs straight, heels down, body straight.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.9, 'Pull the chest to the bar, elbows close to the sides.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.95, 'Squeeze the shoulder blades together, hips up.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.5, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.3, 'Reset the body line, then repeat.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes; hips in line with the shoulders and heels.'], ['Pulling with the chin', 'Pull the chest, not the chin, to the bar.'], ['Short, jerky reps', 'Lower all the way to long arms under control.'], ['Wrists bent back', 'Keep the wrists straight with the bar across the palms.']],
  kin: [['Body angle', 'Bar about hip height: the body starts about 25-35 degrees above level (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 100 degrees or more with the chest at the bar (clinical opinion)'], ['Grip', 'Underhand, about shoulder width (clinical opinion)'], ['Legs', 'Straight, heels on the floor (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bar is locked and cannot move.', 'Elbow or wrist discomfort with the underhand grip: use an overhand grip.'], modify: ['Bend the knees (easier).', 'Higher bar (more upright body).'], regressions: ['Inverted row bent knees.', 'Band seated row.'], progressions: ['Feet raised on a bench.', 'Pause at the top, then a weight vest.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the bar' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
}, '');
X.barRow(m, { grip: 'under', HZ: 20, alphaT: 42, elbowZ: 3 });
