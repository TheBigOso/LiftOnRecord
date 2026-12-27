// Machine Gravitron Assisted Dip:
// kneeling on the counterweighted knee pad of a Graviton-style assisted
// dip / chin machine (dip_station params.assist, src/gear/g3-benches-assist.js: the pad rides with the knees), hands on
// the parallel dip handles, a moderate forward lean (about 8 to 20 degrees) that shares the work between the triceps and
// the chest. Lower until the upper arms are about level with the floor, then press back to straight arms. Built by
// g3-benches.dips (hands planted on the bars, each key solves the root for a shoulder height and trunk lean). Bilateral.
const B7 = require('./families/b7-03');
const ID = 'lever-graviton-assisted-dip';
const meta = B7.meta({
  id: ID, name: 'Machine Gravitron Assisted Dip', url: B7.gv(ID, 23121), aliases: ['Graviton assisted dip', 'Machine assisted dip', 'Counterweight assisted dip (kneeling)'],
  bodyPart: 'Upper Arms (triceps)', secondary: ['Chest', 'Shoulders (front)'], equipment: ['Lever (assisted dip machine with knee pad)', 'Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (elbow extension and shoulder flexion, closed chain)',
  muscles: { target: ['triceps*'], synergist: ['pec*', 'ant_deltoid*'], stabilizer: ['lats*', 'rhomboids_midtrap*', 'forearm_flexors*', 'core'], lengthened: ['pec*', 'ant_deltoid*'] },
  notes: { triceps: 'Straighten the elbows to press the body up.', pec: 'The lower chest helps press, more with more lean.', ant_deltoid: 'Flexes the shoulder as the body rises.', lats: 'Keep the shoulders down away from the ears.', rhomboids_midtrap: 'Hold the shoulder blades set.', forearm_flexors: 'Grip the handles.', core: 'Keeps the body steady on the pad.' },
  breathing: ['Breathe in on the way down, out as you press up.', 'About 2 s down, 1.3 s up'],
  rx: ['3', '8-15', '2 s down, brief pause, 1-1.5 s up', '2 times a week', 'Less counterweight each week, then free dips'],
  phases: [['setup', 'Arms straight on the bars', 0, 0.6, 'natural', 0.3, 'Kneel on the pad, hands on the dip handles, arms straight and shoulders down.'],
    ['lower', 'Lower', 0.6, 2.6, 'inhale', 0.7, 'Bend the elbows and lower with a slight forward lean, elbows pointing back.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.9, 'Stop when the upper arms are about level with the floor.'],
    ['press', 'Press up', 2.9, 4.2, 'exhale', 1, 'Press the handles down until the arms are straight.'],
    ['reset', 'Reset at the top', 4.2, 5, 'natural', 0.3, 'Keep the shoulders down; do not lock the elbows hard.']],
  mistakes: [['Shrugging the shoulders up at the bottom', 'Keep the shoulders pressed down.'], ['Going too deep', 'Stop at upper arms about level with the floor.'], ['Elbows flaring out', 'Point the elbows back.'], ['Bouncing off the counterweight', 'Lower slowly and pause.']],
  kin: [['Elbow flexion', 'About 90 degrees at the bottom (McKenzie et al. 2022)', ['mckenzie2022']], ['Trunk lean', 'A moderate lean shares the load between the triceps and the chest (common coaching)'],
    ['Upper arm angle to the floor', 'About level at the bottom (common coaching)'], ['Body travel', 'Set by the arm length and depth'], ['Knee pad', 'The counterweight lifts part of the body weight (machine design)']],
  sources: ['mckenzie2022'],
  safety: { cautions: ['Check the counterweight pin before stepping on the pad.', 'Shoulder pain at the bottom: stop higher.'], modify: ['More counterweight.', 'Shorter range.'], regressions: ['Bench dip.', 'Band assisted dip.'], progressions: ['Less counterweight.', 'Triceps dip.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], measure: 'rootTravel',
});
module.exports = { ex: require('./families/g3-benches').dips(meta, { lean0: 8, lean1: 20, dx1: 16, hip: 3, knee: 92, ankle: -40, pole: 0.8, legsWorld: true, assist: 'kneel', assistRow: ['Knee pad', 'Shins on the counterweighted pad, hips over the knees', 'Pad rides down and up with the knees'], leanNote: 'moderate lean: triceps and chest' }) };
