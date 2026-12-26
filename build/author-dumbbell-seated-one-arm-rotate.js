// Dumbbell Seated One Arm Rotate.
// Seated on the end of a flat bench, feet flat, leaning forward so the right forearm lies along the top of the right
// thigh with the hand just past the knee, holding a light dumbbell upright (thumb up). The forearm stays still on the
// thigh; only the forearm rotates: turn the palm down (pronation), then all the way over to palm up (supination), and
// back to thumb up. The left forearm rests on the left thigh. Authored right. Family b6-05.js wristCurl (seated base,
// palm up as in the one-arm wrist curl) driving the forearm-rotation (pron) channel instead of wrist flexion.
const F = require('./families/b6-05');
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-seated-one-arm-rotate', name: 'Dumbbell Seated One Arm Rotate', url: '',
  aliases: ['Seated dumbbell forearm rotation', 'One-arm dumbbell pronation-supination', 'Seated forearm twist with a dumbbell'],
  bodyPart: 'Forearms (pronators and supinators)', secondary: ['Grip'], equipment: ['Dumbbell', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (forearm pronation and supination)', plane: 'Transverse',
  muscles: { target: ['forearm_flexors_r', 'forearm_extensors_r'], synergist: ['biceps_r'], stabilizer: ['core'] },
  notes: { forearm_flexors_r: 'The pronators (drawn with the forearm flexor group) turn the palm down; the flexors also grip the dumbbell.', forearm_extensors_r: 'The supinator (drawn with the forearm extensor group) turns the palm up and the extensors hold the wrist straight.', biceps_r: 'Helps turn the palm up (supination) with the elbow bent.', core: 'Holds the forward lean still.' },
  breathing: ['Breathe steadily; breathe out as you turn each way.', 'About 1 s each turn'],
  rx: ['2-3 each arm', '10-15 each way', '1-1-1 (turn down, turn over, back, seconds)', '1-2 times a week', 'Hold the dumbbell nearer one end (off-centre) to make the turn harder'],
  phases: [['setup', 'Forearm on the thigh, thumb up', 0, 0.4, 'natural', 0.2, 'Sit on the end of a bench, feet flat. Lean forward and rest the right forearm on the thigh, hand just past the knee, holding a light dumbbell upright with the thumb up. Rest the other forearm on the other thigh.'],
    ['pronate', 'Turn the palm down', 0.4, 1.4, 'exhale', 0.9, 'Turn the forearm so the palm faces down; the forearm stays on the thigh.'],
    ['supinate', 'Turn over to palm up', 1.4, 3.2, 'exhale', 1, 'Turn slowly all the way over until the palm faces up.'],
    ['return', 'Back to thumb up', 3.2, 4.2, 'inhale', 0.6, 'Turn back to thumb up with control.'],
    ['reset', 'Thumb up', 4.2, 4.6, 'natural', 0.2, 'Short pause; finish the set, then switch arms.']],
  mistakes: [['Lifting the forearm or rocking the elbow', 'Keep the forearm pressed on the thigh; only the forearm turns.'], ['Using a heavy dumbbell held off-centre', 'Start light, centred grip; move the hand toward one end only when it is easy.'], ['Turning fast and flopping at the ends', 'Turn slowly and stop at a comfortable end range.']],
  kin: [['Forearm rotation', 'From about 70-80 degrees of pronation to about 80-90 degrees of supination; normal forearm rotation is about 75-85 degrees each way (clinical opinion)'],
    ['Forearm on the thigh', 'Forearm still on the thigh, hand just past the knee (clinical opinion)'], ['Trunk lean', 'Leaning forward from the hips (clinical opinion)'],
    ['Free arm', 'The other forearm rests on its thigh (clinical opinion)'], ['Tempo', 'About 1 s per turn (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Elbow or wrist pain: lighter dumbbell, smaller turn.'], modify: ['Hold the handle in the middle to keep the load light.'], regressions: ['No weight.', 'Light dumbbell, smaller turn.'], progressions: ['Hold the handle nearer one end.', 'Slower turns with a 1 s pause at each end.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'handtip_r', from: 0.4, to: 3.2, label: 'Only the forearm turns' }],
});
// palm-up base: the pron channel turns from palm up (P0) through thumb up (P0 + 90) to palm down (P0 + 170)
const B0 = F.seatedBase({ palm: 'up', liftE: 5.3, liftW: -0.7, tW: 1.22, uaV: 12, seatOff: -3.0 });
const P0 = Math.round(B0.pose.ch.wrist_r.pron), UP = P0 + 5, MID = P0 + 90, DOWN = P0 + 165;
const k = (v) => v;
const res = F.wristCurl(meta, {
  base: 'seated', baseOpt: { palm: 'up', liftE: 5.3, liftW: -0.7, tW: 1.22, uaV: 12, seatOff: -3.0 }, channel: 'pron', sides: ['r'], held: ['r'], free: true,
  keys: [[0, MID], [0.4, MID], [1.4, DOWN], [1.55, DOWN], [2.3, MID], [3.05, UP], [3.2, UP], [4.2, MID], [4.6, MID]].map(([t, v]) => [t, k(v)]),
  wristRow: 'Forearm rotation', wristText: (lo, hi) => [`${MID}° channel value with the thumb up`, `${hi - MID}° toward palm down, ${MID - lo}° toward palm up (arc ≈${hi - lo}°)`],
  tempo: ['Thumb up 0.4 s', '1 s turn down, 1.8 s over to palm up, 1 s back, 0.4 s pause'], label: 'Dumbbell Seated One Arm Rotate',
});
console.log(`  palm-up channel P0 ${P0}`);
