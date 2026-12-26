// Dumbbell One Arm Reverse Spider Curl.
// Authored chest-down high on a low (30-degree) incline pad so the shoulder sits at the top edge, the right arm hangs straight down in front of the pad with an overhand grip (palm back); the forearm curls about the elbow, knuckles leading. The free arm hangs still. Authored on the right; the player mirrors. Built with the b8-44 one-arm chest-on-pad curl builder.
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-one-arm-reverse-spider-curl', name: 'Dumbbell One Arm Reverse Spider Curl', url: '',
  aliases: ["One-arm reverse-grip spider curl","Single-arm overhand spider curl","One-arm pronated spider curl"],
  bodyPart: 'Forearms (brachioradialis)', secondary: ['Upper arms (biceps, brachialis)'], equipment: ['Dumbbell', 'Adjustable bench (30 degrees)'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal',
  muscles: { target: ['forearm_extensors_r', 'biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['upper_traps_r', 'rhomboids_midtrap_r', 'core'] },
  notes: { biceps_r: 'Bends the elbow (with the brachialis); the hanging upper arm keeps the load on through the whole range.', forearm_flexors_r: 'Grip the dumbbell.', forearm_extensors_r: 'The brachioradialis (drawn with the forearm extensor group) lifts the dumbbell in the overhand curl and the wrist extensors hold the wrist straight (Coratella 2023).', upper_traps_r: 'Holds the shoulder blade steady.', rhomboids_midtrap_r: 'Keep the shoulder blade set so the upper arm hangs still.', core: 'Keeps the body still on the pad.' },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1.2 s up, short squeeze, about 2.3 s down'],
  rx: ['2-3 each arm', '10-12', '2.3-0-1.2-0.3 (down-pause-up-squeeze, seconds)', '1-2 times a week', 'Add reps, then weight; slower lowering'],
  phases: [['setup', 'Chest on the pad, arm hanging', 0, 0.8, 'natural', 0.2, 'Lie chest-down on the incline pad, balls of the feet on the floor behind. The right arm hangs straight down holding the dumbbell, palm facing back (overhand); the other arm hangs relaxed.'],
    ['lift', 'Curl up', 0.8, 2.0, 'exhale', 1, 'Breathe out and curl the dumbbell up, knuckles leading, palm down; the upper arm stays vertical.'],
    ['top', 'Squeeze', 2.0, 2.3, 'hold', 0.9, 'Squeeze at the top; chest stays on the pad.'],
    ['lower', 'Lower slowly', 2.3, 4.6, 'inhale', 0.5, 'Breathe in and lower slowly to a straight arm.'],
    ['reset', 'Arm hanging', 4.6, 5.6, 'natural', 0.2, 'Arm straight below the shoulder; finish the set, then switch arms.']],
  mistakes: [['Swinging the upper arm forward', 'The upper arm hangs still; only the forearm moves.'], ['Lifting the chest off the pad', 'Keep the chest on the pad; use a lighter dumbbell.'], ['Letting the wrist bend back', 'Keep the knuckles in line with the forearm.']],
  kin: B.PAD_KIN('Overhand (pronated) the whole way; an overhand grip shifts work to the brachioradialis (Coratella 2023)'),
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Keep the chest and stomach on the pad; do not jerk the dumbbell.'], modify: ['Elbow pain: lighter dumbbell, smaller range.'], regressions: ['One-arm reverse curl standing.', 'Lighter dumbbell.'], progressions: ['Slower 3-4 s lowering.', 'Pause at the top.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Knuckles lead up from below the shoulder' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [30, 135], label: 'Elbow bends through a full range' }],
});
B.chestPadCurlOne(meta, { ang: 30, along: 34, foot: [-28, 24], hangOut: 2, tgt: [7, 0, 2], neck: -18, head: -18, axisB: [0, 0, -1], axisT: [0, 0, -1], keepPron: true, gripWord: 'overhand, palm back / down', flexTop: 124 });
