// Dumbbell Isometric Wrist Flexion over Bench:
// kneeling at the side of a flat bench, both forearms lying across the pad palms up with the wrists
// just past the far edge, a light dumbbell in each hand. Curl the hands up into wrist flexion, then HOLD that position
// still for about 5 s (isometric), lower slowly and rest. Bilateral. Kneeling base and checks from b6-05.js wristCurl.
const fs = require('fs');
const F = require('./families/b6-05');
const X = require('./families/b8-19');
const id = 'dumbbell-isometric-wrist-flexion-over-bench';
const m = X.meta({
  id, name: 'Dumbbell Isometric Wrist Flexion over Bench', url: '',
  aliases: ['Isometric dumbbell wrist curl hold', 'Over-bench wrist flexion hold', 'Static wrist curl over a bench'],
  bodyPart: 'Forearms (wrist flexors)', secondary: ['Grip'], equipment: ['Dumbbell (two, light)', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (wrist), isometric', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['forearm_flexors*'], synergist: [], stabilizer: ['forearm_extensors*', 'biceps*', 'core'] },
  notes: { forearm_flexors: 'Wrist and finger flexors hold the curled-up wrist against the dumbbell (Ryu 1991 describes their role; clinical opinion).', forearm_extensors: 'Co-contract to steady the wrist in the hold.', biceps: 'Keeps the forearm resting still on the pad.', core: 'Holds the kneeling lean steady.' },
  breathing: ['Breathe steadily through the hold; do not hold the breath.', 'About 1 s up, 5 s hold, 1.5 s down'],
  rx: ['2-3', '4-6 holds of 5-10 s', 'Curl up 1 s, hold 5-10 s, lower 1.5 s', '2-3 times a week', 'Longer holds first, then a slightly heavier dumbbell.'],
  phases: [['setup', 'Forearms on the bench, wrists relaxed', 0, 0.5, 'natural', 0.15, 'Kneel at the side of a flat bench, forearms across the pad palms up, wrists just past the edge, a light dumbbell in each hand.'],
    ['curl', 'Curl the hands up', 0.5, 1.5, 'exhale', 0.7, 'Curl both hands up toward the forearms until the wrists are flexed.'],
    ['hold', 'Hold the flexed wrist', 1.5, 6.5, 'natural', 0.9, 'Hold the hands still in the curled position, about 5 s. Forearms stay flat on the pad; keep breathing.'],
    ['lower', 'Lower slowly', 6.5, 8.0, 'inhale', 0.4, 'Lower the hands slowly back past the edge.'],
    ['reset', 'Rest', 8.0, 8.6, 'natural', 0.15, 'Let the wrists relax for a moment, then curl up and hold again.']],
  mistakes: [['Lifting the forearms off the pad to help hold', 'Keep the forearms heavy on the bench; only the hands are curled.'], ['Holding the breath through the hold', 'Breathe steadily; the effort is in the forearms.'], ['Letting the hands sink during the hold', 'Use a lighter dumbbell or a shorter hold.'], ['Gripping so hard the shoulders hunch', 'Shoulders down and relaxed.']],
  kin: [['Wrist flexion/extension', 'Wrist flexion is roughly 0-80 degrees; the hold sits in mid-to-upper flexion (Ryu 1991 normal wrist range)', ['ryu1991']], ['Forearm on the bench', 'Forearm supported and still so the wrist is isolated (clinical opinion)', []], ['Kneeling lean', 'Trunk leaning forward over the bench (clinical opinion)', []], ['Tempo', 'Isometric holds of 5-10 s (clinical opinion)', []]],
  sources: ['ryu1991', 'szymanski2004'],
  safety: { cautions: ['Wrist or elbow pain: lighten the load and shorten the hold.'], modify: ['Hold with the forearms on your thighs if kneeling is uncomfortable.'], regressions: ['No weight, squeeze a ball in the same position.', 'Shorter holds (3-5 s).'], progressions: ['Dumbbell over bench wrist curl (dynamic).', 'Longer holds (10-20 s).'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' }, side: { yaw: 0, pitch: 10, label: 'Side' } },
  guides: [{ id: 'wristAngle', kind: 'jointAngle', joint: 'wrist_r', label: 'Wrist held flexed' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'trunkFlexion',
});
fs.writeFileSync(`${__dirname}/meta/${id}.json`, JSON.stringify(require('./clean-meta')(m), null, 1));
const LOW = -40, HIGH = 40;
F.wristCurl(m, {
  base: 'kneel', baseOpt: { lean: 44.5, uaFwd: 12, palm: 'up', over: 2.5, dz: -4 }, channel: 'flex',
  keys: [[0, LOW], [0.5, LOW], [1.0, 0], [1.5, HIGH], [4.0, HIGH + 1], [6.5, HIGH], [7.25, 0], [8.0, LOW], [8.6, LOW]],
  wristRow: 'Wrist flexion/extension', wristText: (lo, hi) => [F.degTxt.flex(lo), `${F.degTxt.flex(hi)}, held about 5 s`],
  tempo: ['Relaxed 0.5 s', '1 s up, 5 s hold, 1.5 s down, 0.6 s rest'], label: 'Dumbbell Isometric Wrist Flexion over Bench',
});
