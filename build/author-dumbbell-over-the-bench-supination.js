// Dumbbell Over the Bench Supination:
// kneeling at the side of a flat bench, the right forearm lying across the pad with the hand just past the far
// edge, holding a light dumbbell palm down. Keeping the forearm on the pad, rotate the forearm to turn the palm up
// (supination), pause, then turn it back palm down under control. The left forearm rests on the pad. Authored right
// (the player mirrors). Kneeling base and checks from b6-05.js wristCurl, channel = forearm rotation (wrist pron).
const fs = require('fs');
const F = require('./families/b6-05');
const X = require('./families/b8-19');
const id = 'dumbbell-over-the-bench-supination';
const m = X.meta({
  id, name: 'Dumbbell Over the Bench Supination', url: '',
  aliases: ['Dumbbell forearm supination over a bench', 'Kneeling dumbbell supination', 'One-arm dumbbell forearm rotation (palm down to palm up)'],
  bodyPart: 'Forearms (supinators)', secondary: ['Upper arms (biceps)', 'Grip'], equipment: ['Dumbbell (one, light)', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (forearm rotation)', plane: 'Transverse', laterality: 'Unilateral (one arm at a time)', side: 'right',
  muscles: { target: ['biceps_r', 'forearm_extensors_r'], synergist: [], stabilizer: ['forearm_flexors_r', 'core'] },
  notes: { biceps_r: 'Strong forearm supinator, most with the elbow bent (clinical opinion).', forearm_extensors_r: 'The supinator muscle and the extensor group (mapped to this region) turn the palm up.', forearm_flexors_r: 'Grip the handle and keep the wrist straight.', core: 'Holds the kneeling lean steady.' },
  breathing: ['Breathe out as you turn the palm up, in as you turn it back.', 'About 1.2 s each way'],
  rx: ['2-3', '10-15 per arm', '1-1-1.5-0', '2-3 times a week', 'Hold the dumbbell further from the centre of the handle (longer lever) before going heavier.'],
  phases: [['setup', 'Forearm on the bench, palm down', 0, 0.5, 'natural', 0.15, 'Kneel at the side of a flat bench, right forearm across the pad, hand past the edge holding a light dumbbell palm down.'],
    ['supinate', 'Turn the palm up', 0.5, 1.7, 'exhale', 0.8, 'Rotate the forearm to turn the palm up; the forearm stays on the pad and the wrist stays straight.'],
    ['top', 'Palm up', 1.7, 2.1, 'hold', 0.85, 'Pause with the palm facing the ceiling.'],
    ['return', 'Turn back palm down', 2.1, 3.6, 'inhale', 0.45, 'Turn the palm back down slowly, controlling the dumbbell.'],
    ['reset', 'Reset', 3.6, 4.0, 'natural', 0.15, 'Pause palm down, then repeat.']],
  mistakes: [['Lifting the elbow or rolling the shoulder to turn the weight', 'Keep the forearm flat on the pad; only the forearm rotates.'], ['Letting the dumbbell flop into the end position', 'Turn slowly both ways and stop before the end of the range.'], ['Bending the wrist', 'Keep the wrist straight in line with the forearm.'], ['Too heavy a dumbbell', 'Start very light; forearm rotation is a small muscle group.']],
  kin: [['Forearm rotation', 'Forearm rotation is roughly 70-85 degrees each way from thumb-up; daily tasks use about 50 each way (Ryu 1991)', ['ryu1991']], ['Forearm on the bench', 'Forearm supported and still (clinical opinion)', []], ['Kneeling lean', 'Trunk leaning forward over the bench (clinical opinion)', []], ['Free arm', 'Rests still (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s each way (clinical opinion)', []]],
  sources: ['ryu1991', 'szymanski2004'],
  safety: { cautions: ['Elbow or wrist pain: lighten the load and shorten the arc.'], modify: ['Choke up on the handle (shorter lever) to make it easier.'], regressions: ['No weight, rotate against your other hand.', 'Hammer (hold near the plate) for a shorter lever.'], progressions: ['Hold the handle at one end (longer lever).', 'Slower return (3 s).'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' }, side: { yaw: 0, pitch: 10, label: 'Side' } },
  guides: [{ id: 'wristRot', kind: 'jointAngle', joint: 'wrist_r', label: 'Forearm turns palm down to palm up' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'trunkFlexion',
});
fs.writeFileSync(`${__dirname}/meta/${id}.json`, JSON.stringify(require('./clean-meta')(m), null, 1));
const DOWN = 165, UP = 8;
F.wristCurl(m, {
  base: 'kneel', baseOpt: { lean: 44.5, uaFwd: 12, palm: 'down', over: +(process.env.OVER ?? 7), dz: -2 }, channel: 'pron', sides: ['r'], held: ['r'], free: true,
  keys: [[0, DOWN], [0.5, DOWN], [1.1, 90], [1.7, UP], [2.1, UP - 3], [2.85, 90], [3.6, DOWN], [4.0, DOWN]],
  wristRow: 'Forearm rotation', wristText: (lo, hi) => [`${Math.round(hi)}° on the pron channel (palm down)`, `${Math.round(lo)}° (palm up), arc ≈${Math.round(hi - lo)}°`],
  tempo: ['Palm down 0.5 s', '1.2 s turn up, 0.4 s pause, 1.5 s turn back, 0.4 s reset'], label: 'Dumbbell Over the Bench Supination',
});
