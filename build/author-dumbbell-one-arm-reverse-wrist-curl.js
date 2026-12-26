// Dumbbell One Arm Reverse Wrist Curl.
// Seated on the end of a flat bench, feet flat, trunk leaning forward so the forearms lie along the tops of
// the thighs, palms DOWN, wrists just past the knees. One light dumbbell in the right hand; the left forearm rests on the
// left thigh (mirrored, no dumbbell). Only the right wrist moves: from flexion (hand hanging down) to extension (knuckles
// lifted), pause, slow lower. Authored right. Family b6-05.js wristCurl (seated base, palm down as in the batch 4 seated
// reverse wrist curl). movement reference (Dumbbell One arm Revers Wrist Curl) is the same movement and is not built twice.
const F = require('./families/b6-05');
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-one-arm-reverse-wrist-curl', name: 'Dumbbell One arm Reverse Wrist Curl', url: '',
  aliases: ['Single-arm reverse wrist curl', 'One-arm palms-down wrist curl', 'One-arm dumbbell wrist extension', 'Dumbbell One Arm Revers Wrist Curl'],
  bodyPart: 'Forearms (wrist extensors)', secondary: [], equipment: ['Dumbbell', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (wrist extension)', plane: 'Sagittal',
  muscles: { target: ['forearm_extensors_r'], synergist: [], stabilizer: ['forearm_flexors_r', 'core'] },
  notes: { forearm_extensors_r: 'Prime movers: the wrist extensors lift the back of the hand against the dumbbell.', forearm_flexors_r: 'Grip the dumbbell and control the lowering.', core: 'Holds the forward lean still.' },
  breathing: ['Breathe out as the knuckles lift, breathe in as the hand lowers.', 'About 1 s up, short pause, about 1.7 s down'],
  rx: ['2-3 each arm', '12-20', '1.7-0.4-1-0.4 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then the smallest weight step'],
  phases: [['setup', 'Forearm on the thigh, palm down', 0, 0.5, 'natural', 0.2, 'Sit on the end of a bench, feet flat. Lean forward and rest the right forearm on the thigh, palm down, wrist just past the knee, a light dumbbell in the hand, hand hanging down. Rest the other forearm on the other thigh.'],
    ['curl', 'Lift the knuckles', 0.5, 1.5, 'exhale', 1, 'Breathe out and lift the back of the hand as high as it goes; only the wrist moves.'],
    ['top', 'Pause', 1.5, 1.9, 'hold', 0.9, 'Pause with the knuckles up; the forearm stays on the thigh.'],
    ['lower', 'Lower slowly', 1.9, 3.6, 'inhale', 0.5, 'Breathe in and lower the hand slowly until it hangs down.'],
    ['reset', 'Hand down', 3.6, 4.0, 'natural', 0.2, 'Short pause at the bottom; finish the set, then switch arms.']],
  mistakes: [['Lifting the forearm off the thigh', 'Keep the forearm pressed on the thigh; only the wrist moves.'], ['Using too heavy a dumbbell', 'The wrist extensors are small: go light and use the full range.'], ['Dropping the hand quickly', 'Lower in about 2 s.']],
  kin: [['Wrist extension/flexion', 'From about 40-50 degrees of flexion to about 45-50 degrees of extension (clinical opinion; normal wrist extension is about 60-70 degrees)'],
    ['Forearm on the thigh', 'Forearm still on the thigh, wrist just past the knee (clinical opinion)'], ['Trunk lean', 'Leaning forward from the hips (clinical opinion)'],
    ['Free arm', 'The other forearm rests on its thigh (clinical opinion)'], ['Tempo', 'About 1 s up, 1.7 s down (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Pain on the outside of the elbow (tennis elbow): use a very light dumbbell or skip it.'], modify: ['Wrist pain: smaller range.'], regressions: ['No weight.', 'Lighter dumbbell.'], progressions: ['Slower 3 s lowering.', 'Pause 2 s at the top.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'handtip_r', from: 0.5, to: 1.5, label: 'Only the hand moves' }, { id: 'wristAngle', kind: 'jointAngle', joint: 'wrist_r', normBand: [-50, -40], label: 'Wrist extends to about 45' }],
});
const LOW = 45, HIGH = -48, mid = (f) => Math.round(LOW + (HIGH - LOW) * f);
F.wristCurl(meta, {
  base: 'seated', baseOpt: { palm: 'down', liftE: 5.3, liftW: -0.7, tW: 1.22, uaV: 12, seatOff: -3.0 }, channel: 'flex', sides: ['r'], held: ['r'], free: true,
  keys: [[0, LOW], [0.5, LOW], [1.0, mid(0.5)], [1.5, HIGH], [1.9, HIGH - 3], [2.75, mid(0.5)], [3.6, LOW], [4.0, LOW]],
  wristRow: 'Wrist extension/flexion', wristText: (lo, hi) => [`${hi}° flexion (hand hanging)`, `${-lo}° extension (arc ≈${Math.round(hi - lo)}°)`],
  tempo: ['Bottom 0.5 s', '1 s up, 0.4 s pause, 1.7 s down, 0.4 s at the bottom'], label: 'Dumbbell One arm Reverse Wrist Curl',
});
