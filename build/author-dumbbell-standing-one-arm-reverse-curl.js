// Dumbbell Standing One Arm Reverse Curl.
// Standing, one dumbbell in the right hand with an overhand grip (palm facing back, then down as it rises);
// the arm curls with the elbow by the side, knuckles leading, and lowers slowly. Brachioradialis focus. Authored on the right.
const B = require('./families/b8-44');
const { C, M } = B;
const meta = B.meta({
  id: 'dumbbell-standing-one-arm-reverse-curl', name: 'Dumbbell Standing One Arm Reverse Curl', url: '',
  aliases: ['Single-arm reverse curl', 'One-arm overhand dumbbell curl', 'Unilateral pronated curl'],
  bodyPart: 'Forearms (brachioradialis)', secondary: ['Upper arms (brachialis, biceps)'], equipment: ['Dumbbell'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal',
  muscles: { target: ['forearm_extensors_r', 'biceps_r'], synergist: ['forearm_flexors_r', 'ant_deltoid_r'], stabilizer: ['upper_traps_r', 'core', 'obliques_l'] },
  notes: { forearm_extensors_r: 'The brachioradialis (drawn with the forearm extensor group) lifts the dumbbell in the palm-down curl, and the wrist extensors hold the wrist straight; an overhand grip shifts work from the biceps to the brachioradialis (Marcolin 2018; Coratella 2023).', biceps_r: 'Helps bend the elbow with the brachialis.', forearm_flexors_r: 'Grip the dumbbell.', ant_deltoid_r: 'Holds the upper arm still at the side.', upper_traps_r: 'Keeps the shoulder level under the load.', core: 'Keeps the trunk still; no swinging.', obliques_l: 'Stop the trunk leaning away from the one-sided load.' },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1.2 s up, short pause, about 2.4 s down'],
  rx: ['2-3 each arm', '10-15', '2.4-0-1.2-0.3 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then 1 kg; slower lowering'],
  phases: [['setup', 'Arm straight, palm back', 0, 0.6, 'natural', 0.2, 'Stand tall, feet hip width, a dumbbell in the right hand, arm straight, palm facing back (overhand grip); the other arm relaxed.'],
    ['lift', 'Curl up, palm down', 0.6, 1.8, 'exhale', 1, 'Breathe out and curl the dumbbell up with the palm down, knuckles leading, elbow pinned to the side.'],
    ['top', 'Top', 1.8, 2.1, 'hold', 0.9, 'Pause with the dumbbell near the shoulder, knuckles in line with the forearm.'],
    ['lower', 'Lower slowly', 2.1, 4.5, 'inhale', 0.6, 'Breathe in and lower slowly to a straight arm, palm still facing down and back.'],
    ['reset', 'Straight arm', 4.5, 5.4, 'natural', 0.2, 'Arm straight, shoulder down; finish the set, then switch arms.']],
  mistakes: [['Letting the wrist bend back', 'Keep the knuckles in line with the forearm.'], ['Swinging the elbow forward', 'Pin the elbow at the side; lighter dumbbell.'], ['Leaning away from the dumbbell', 'Stand tall, shoulders level.']],
  kin: B.CURL_KIN('Overhand (pronated) the whole way; an overhand grip shifts work to the brachioradialis (Coratella 2023)'),
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Pain on the outside of the elbow: lighten the load or switch to a hammer curl.', ...B.DB_ONE.cautions], modify: ['Lighter dumbbell; the overhand curl is weaker than a regular curl.'], regressions: ['One-arm hammer curl.', 'Lighter dumbbell.'], progressions: ['Slower 3-4 s lowering.', 'Pause halfway up.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Knuckles lead up' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [30, 135], label: 'Elbow bends through a full range' }],
});
const PD = 170;
const BOT = { plane: 25, elev: 13, flex: 8, pron: PD }, TOP = { plane: 85, elev: 16, flex: 128, pron: PD }, SQZ = { ...TOP, flex: 130, elev: 17 };
const at = (f) => { const m = C.mixArm(BOT, TOP, f); m.flex = BOT.flex + (TOP.flex - BOT.flex) * f; return m; };
const T = M.phaseT(meta), D = meta.timeline.duration;
const up = M.easeTimes([1 / 3, 2 / 3, 1], T.lift.start, T.lift.end), dn = M.easeTimes([1 / 3, 2 / 3, 1], T.lower.start, T.lower.end);
const { ex, rep } = B.standingOneArm(meta, { arms: { bottom: BOT, u33: at(1 / 3), u66: at(2 / 3), top: TOP, squeeze: SQZ },
  keys: [[0, 'bottom'], [T.lift.start, 'bottom'], [up[0], 'u33'], [up[1], 'u66'], [up[2], 'top'], [T.top.end, 'squeeze'], [dn[0], 'u66'], [dn[1], 'u33'], [dn[2], 'bottom'], [D, 'bottom']] });
const Wb = B.L.fk(ex.poses.bottom, ex.contacts), Wt = B.L.fk(ex.poses.squeeze, ex.contacts);
C.setKin(ex, 'Elbow flexion', 'setup', `≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arm straight)`); C.setKin(ex, 'Elbow flexion', 'peak', `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`);
C.setKin(ex, 'Forearm rotation', 'setup', `${PD}° (palm back / down)`); C.setKin(ex, 'Forearm rotation', 'peak', `${PD}° (palm down)`);
C.setKin(ex, 'Upper arm', 'setup', `≈${Math.round(C.upperArmFromTrunk(Wb, 'r'))}°`); C.setKin(ex, 'Upper arm', 'peak', `≈${Math.round(C.upperArmFromTrunk(Wt, 'r'))}°`);
C.setKin(ex, 'Tempo', 'setup', 'Arm straight 0.6 s'); C.setKin(ex, 'Tempo', 'peak', '1.2 s up, 0.3 s pause, 2.4 s down');
B.report(ex, rep);
