// High Bar Inverted Row: an
// inverted row under a bar set high (about chest height when standing), so the body hangs at a steep angle and the row is
// easier than at hip height. Heels on the floor, body straight from the heels to the head, overhand grip a little wider
// than the shoulders. Pull the chest up to the bar with the elbows about 45 degrees from the body, squeeze the shoulder
// blades, and lower to long arms. The hands stay fixed on the bar while the body turns about the heels (gear-g3-bars.js
// leanRow, style 'fixed'); the bar is a pull-up bar station set low. Bilateral, body weight. Family build/families/b8-29.js.
const F = require('./families/b8-29');
const B23 = require('./families/b7-23');
const m = F.g3meta({
  id: 'high-bar-inverted-row', name: 'High Bar Inverted Row', url: '',
  aliases: ['Incline inverted row', 'High-bar body row', 'Steep-angle inverted row'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius) and biceps', secondary: ['Rear shoulders', 'Core'], equipment: ['Fixed bar (set at about chest height)'],
  mechanics: 'Compound (horizontal pull, body weight)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Pull the elbows down and back to bring the chest to the bar.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows.', post_deltoid: 'Draws the upper arms back.', forearm_flexors: 'Grip the bar.', core: 'Keeps the body straight (Fenwick 2009: inverted rows challenge the trunk muscles).', glute_max: 'Keeps the hips from sagging.', hamstrings: 'Help hold the body line from the heels.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '8-15', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Walk the feet further under the bar, then lower the bar'],
  phases: [['setup', 'Hang from the bar', 0, 0.5, 'natural', 0.25, 'Bar at about chest height. Hold it overhand a little wider than the shoulders, walk the feet forward under it and lean back on the heels until the arms are long and the body is straight.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.8, 'Pull the chest up to the bar, elbows about 45 degrees from the body.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.85, 'Squeeze the shoulder blades together, chest to the bar, body still straight.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.4, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.25, 'Reset the body line, then repeat.']],
  mistakes: [['Hips sagging or piking', 'Squeeze the glutes; one straight line from the heels to the head.'], ['Pulling with the neck', 'Chest to the bar, chin tucked.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Half reps', 'Long arms at the bottom, chest to the bar at the top.']],
  kin: [['Body angle', 'Steep body angle with a high bar makes the row easier (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 90 degrees or more with the chest at the bar (clinical opinion)'], ['Grip', 'Overhand, a little wider than the shoulders (clinical opinion)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bar is secure and the floor is not slippery.'], modify: ['Bend the knees, feet flat.', 'Smaller range.'], regressions: ['Band seated row.', 'Higher bar (more upright body).'], progressions: ['Lower the bar.', 'Feet raised on a bench.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the bar' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
F.invRow({ m, id: 'high-bar-inverted-row', alphaT: 52, rf: 15, hu: -6, hn: 24, hz: 9, elbowZ: 10 });
