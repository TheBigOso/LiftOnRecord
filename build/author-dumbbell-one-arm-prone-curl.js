// Dumbbell One Arm Prone Curl.
// Authored chest-down on a 45-degree incline bench, the right arm hangs straight down, palm forward (supinated); the forearm curls about the elbow while the upper arm stays vertical. The free arm hangs still. Authored on the right; the player mirrors. Built with the b8-44 one-arm chest-on-pad curl builder.
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-one-arm-prone-curl', name: 'Dumbbell One Arm Prone Curl', url: '',
  aliases: ["One-arm prone incline curl","Single-arm chest-supported curl","One-arm prone dumbbell curl"],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms (brachioradialis)'], equipment: ['Dumbbell', 'Adjustable bench (45 degrees)'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal',
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['upper_traps_r', 'rhomboids_midtrap_r', 'core'] },
  notes: { biceps_r: 'Bends the elbow (with the brachialis); the hanging upper arm keeps the load on through the whole range.', forearm_flexors_r: 'Grip the dumbbell; the brachioradialis helps bend the elbow.', forearm_extensors_r: 'The brachioradialis (drawn with the forearm extensor group) lifts the dumbbell in the overhand curl and the wrist extensors hold the wrist straight (Coratella 2023).', upper_traps_r: 'Holds the shoulder blade steady.', rhomboids_midtrap_r: 'Keep the shoulder blade set so the upper arm hangs still.', core: 'Keeps the body still on the pad.' },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1.2 s up, short squeeze, about 2.3 s down'],
  rx: ['2-3 each arm', '10-12', '2.3-0-1.2-0.3 (down-pause-up-squeeze, seconds)', '1-2 times a week', 'Add reps, then weight; slower lowering'],
  phases: [['setup', 'Chest on the pad, arm hanging', 0, 0.8, 'natural', 0.2, 'Lie chest-down on the incline pad, balls of the feet on the floor behind. The right arm hangs straight down holding the dumbbell, palm facing forward; the other arm hangs relaxed.'],
    ['lift', 'Curl up', 0.8, 2.0, 'exhale', 1, 'Breathe out and curl the dumbbell up, palm turning up; the upper arm stays vertical.'],
    ['top', 'Squeeze', 2.0, 2.3, 'hold', 0.9, 'Squeeze at the top; chest stays on the pad.'],
    ['lower', 'Lower slowly', 2.3, 4.6, 'inhale', 0.5, 'Breathe in and lower slowly to a straight arm.'],
    ['reset', 'Arm hanging', 4.6, 5.6, 'natural', 0.2, 'Arm straight below the shoulder; finish the set, then switch arms.']],
  mistakes: [['Swinging the upper arm forward', 'The upper arm hangs still; only the forearm moves.'], ['Lifting the chest off the pad', 'Keep the chest on the pad; use a lighter dumbbell.'], ['Turning the trunk toward the working arm', 'Keep both shoulders square on the pad.']],
  kin: B.PAD_KIN('Palm forward (supinated); the supinated grip gave the highest biceps activity (Coratella 2023)'),
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Keep the chest and stomach on the pad; do not jerk the dumbbell.'], modify: ['Elbow pain: lighter dumbbell, smaller range.'], regressions: ['Seated one-arm curl.', 'Lighter dumbbell.'], progressions: ['Slower 3-4 s lowering.', 'Pause at the top.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Dumbbell curls up from straight below the shoulder' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [30, 135], label: 'Elbow bends through a full range' }],
});
B.chestPadCurlOne(meta, { ang: 45, along: 22, foot: [-50, 26], axisB: [0, 0, 1] });
