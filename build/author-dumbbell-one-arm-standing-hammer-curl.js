// Dumbbell One Arm Standing Hammer Curl.
// Standing, one dumbbell in the right hand with a neutral grip (thumb up) the whole way; the arm curls with
// the elbow by the side, short squeeze, slow lower. The free arm hangs relaxed. Authored on the right.
const B = require('./families/b8-44');
const { C, M } = B;
const meta = B.meta({
  id: 'dumbbell-one-arm-standing-hammer-curl', name: 'Dumbbell One Arm Standing Hammer Curl', url: '',
  aliases: ['Single-arm hammer curl', 'One-arm neutral-grip curl', 'Unilateral standing hammer curl'],
  bodyPart: 'Upper arms (brachialis, biceps)', secondary: ['Forearms (brachioradialis)'], equipment: ['Dumbbell'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal',
  muscles: { target: ['biceps_r', 'forearm_flexors_r'], synergist: ['ant_deltoid_r'], stabilizer: ['upper_traps_r', 'core', 'obliques_l'] },
  notes: { biceps_r: 'Bends the elbow with the brachialis (drawn with the biceps).', forearm_flexors_r: 'Grip the dumbbell; the brachioradialis does a large share of a neutral-grip curl (Coratella 2023).', ant_deltoid_r: 'Holds the upper arm still at the side.', upper_traps_r: 'Keeps the shoulder level under the load.', core: 'Keeps the trunk still; no swinging.', obliques_l: 'Stop the trunk leaning away from the one-sided load.' },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1.2 s up, short squeeze, about 2.4 s down'],
  rx: ['2-3 each arm', '8-12', '2.4-0-1.2-0.3 (down-pause-up-squeeze, seconds)', '1-3 times a week', 'Add reps, then weight; slower lowering'],
  phases: [['setup', 'Arm straight, thumb forward', 0, 0.6, 'natural', 0.2, 'Stand tall, feet hip width, a dumbbell in the right hand at the side, palm facing the thigh (thumb forward); the other arm relaxed.'],
    ['lift', 'Curl up', 0.6, 1.8, 'exhale', 1, 'Breathe out and curl the dumbbell up, thumb leading, palm facing in, elbow pinned to the side.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 0.9, 'Squeeze with the dumbbell near the shoulder; wrist straight.'],
    ['lower', 'Lower slowly', 2.1, 4.5, 'inhale', 0.6, 'Breathe in and lower slowly to a straight arm, palm still facing in.'],
    ['reset', 'Straight arm', 4.5, 5.4, 'natural', 0.2, 'Arm straight, shoulder down; finish the set, then switch arms.']],
  mistakes: [['Turning the palm up as you curl', 'Keep the thumb up the whole way; that is the hammer grip.'], ['Swinging the elbow forward', 'Pin the elbow at the side.'], ['Leaning away from the dumbbell', 'Stand tall, shoulders level.']],
  kin: B.CURL_KIN('Neutral grip (thumb up) the whole way; the neutral grip shifts work toward the brachioradialis (Coratella 2023)'),
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: B.DB_ONE.cautions, modify: ['Elbow pain: lighter dumbbell, smaller range.'], regressions: ['Seated one-arm hammer curl.', 'Lighter dumbbell.'], progressions: ['Slower 3-4 s lowering.', 'Cross-body hammer curl.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Thumb leads up to the shoulder' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [30, 140], label: 'Elbow bends through a full range' }],
});
const BOT = { plane: 20, elev: 10, flex: 8, pron: 88 }, TOP = { plane: 85, elev: 16, flex: 130, pron: 88 }, SQZ = { ...TOP, flex: 132, elev: 17 };
const at = (f) => { const m = C.mixArm(BOT, TOP, f); m.flex = BOT.flex + (TOP.flex - BOT.flex) * f; return m; };
const T = M.phaseT(meta), D = meta.timeline.duration;
const up = M.easeTimes([1 / 3, 2 / 3, 1], T.lift.start, T.lift.end), dn = M.easeTimes([1 / 3, 2 / 3, 1], T.lower.start, T.lower.end);
const { ex, rep } = B.standingOneArm(meta, { arms: { bottom: BOT, u33: at(1 / 3), u66: at(2 / 3), top: TOP, squeeze: SQZ },
  keys: [[0, 'bottom'], [T.lift.start, 'bottom'], [up[0], 'u33'], [up[1], 'u66'], [up[2], 'top'], [T.top.end, 'squeeze'], [dn[0], 'u66'], [dn[1], 'u33'], [dn[2], 'bottom'], [D, 'bottom']],
  kin: ['bottom', 'squeeze', ['Arm straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom']] });
B.report(ex, rep);
