// Inverted Wide Row: an inverted
// row under a fixed bar at about hip height with a wide overhand grip (hands well outside the shoulders). Heels on the
// floor, body straight from the heels to the head. Pull the chest up to the bar with the elbows flaring out to the sides
// (upper arms about 70 degrees from the trunk), squeezing the shoulder blades together, and lower to long arms. The wide
// grip shifts the work toward the upper back and rear shoulders. The hands stay fixed on the bar while the body turns about
// the heels (gear-g3-bars.js leanRow, style 'fixed'); the bar is a pull-up bar station set low. Bilateral, body weight.
// Family build/families/b8-29.js.
const F = require('./families/b8-29');
const B23 = require('./families/b7-23');
const m = F.g3meta({
  id: 'inverted-wide-row', name: 'Inverted Wide Row', url: '',
  aliases: ['Wide-grip inverted row', 'Wide-grip body row', 'Wide Australian pull-up'],
  bodyPart: 'Back (latissimus dorsi, rhomboids, middle trapezius) and biceps', secondary: ['Rear shoulders', 'Core'], equipment: ['Fixed bar (set at about hip height)'],
  mechanics: 'Compound (horizontal pull, body weight)', plane: 'Sagittal', laterality: 'Bilateral', difficulty: 'Intermediate',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*', 'lats*'], synergist: ['biceps*', 'infraspinatus*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'] },
  notes: { lats: 'Help pull the body up.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', biceps: 'Bend the elbows.', post_deltoid: 'Draws the upper arms back and out; the wide grip loads it more.', infraspinatus: 'Holds the upper arm turned out as the elbows flare.', forearm_flexors: 'Grip the bar.', core: 'Keeps the body straight (Fenwick 2009: inverted rows challenge the trunk muscles).', glute_max: 'Keeps the hips from sagging.', hamstrings: 'Help hold the body line from the heels.', spinal_extensors: 'Keep the spine long.' },
  breathing: ['Breathe out as you pull up, in as you lower.', 'About 1 s up, short squeeze, 2 s down'],
  rx: ['3', '6-12', 'About 1 s up, short squeeze, 2 s down', '2-3 times a week', 'Lower the bar, then feet raised on a bench'],
  phases: [['setup', 'Hang from the bar', 0, 0.5, 'natural', 0.25, 'Bar at about hip height. Lie under it and take a wide overhand grip, hands well outside the shoulders; heels down, body straight, arms long.'],
    ['pull', 'Pull', 0.5, 1.7, 'exhale', 0.8, 'Pull the chest up to the bar with the elbows flaring out to the sides.'],
    ['top', 'Squeeze', 1.7, 2.1, 'natural', 0.85, 'Squeeze the shoulder blades together, chest to the bar, body still straight.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.4, 'Lower under control to long arms.'],
    ['reset', 'Reset', 4.1, 4.6, 'natural', 0.25, 'Reset the body line, then repeat.']],
  mistakes: [['Hips sagging or piking', 'Squeeze the glutes; one straight line from the heels to the head.'], ['Pulling with the neck', 'Chest to the bar, chin tucked.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Grip so wide the range gets short', 'Hands about one and a half shoulder widths apart; chest still reaches the bar.']],
  kin: [['Body angle', 'Bar at hip height: a shallow body angle (clinical opinion; inverted rows in Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From long arms to about 90 degrees or more with the chest at the bar (clinical opinion)'], ['Grip', 'Wide overhand grip, elbows flared: more upper back and rear shoulder (common coaching)'], ['Tempo', 'About 1 s up, short squeeze, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Make sure the bar is secure and the floor is not slippery.'], modify: ['Narrower grip if the shoulders complain.', 'Smaller range.'], regressions: ['High bar inverted row.', 'Bend the knees, feet flat.'], progressions: ['Feet raised on a bench.', 'Pause at the top.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.5, to: 1.7, label: 'Chest rises to the bar' }], camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});
F.invRow({ m, id: 'inverted-wide-row', alphaT: 24, rf: 15, hu: -4, hn: 24, hz: 22, elbowZ: 24, elbowU: 8, barW: 140 });
