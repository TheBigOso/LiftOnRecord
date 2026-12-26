// Dumbbell Single Arm Curl with Isometric Hold.
// Standing, one dumbbell in the right hand, palm forward; curl to about 90 degrees and hold still there
// for about 2 s, finish the curl to the top, then lower slowly to a straight arm. Authored on the right.
const B = require('./families/b8-44');
const { C, M } = B;
const meta = B.meta({
  id: 'dumbbell-single-arm-curl-with-isometric-hold', name: 'Dumbbell Single Arm Curl with Isometric Hold', url: '',
  aliases: ['One-arm curl with a midway pause', 'Single-arm iso-hold curl', 'Paused one-arm dumbbell curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms (brachioradialis)'], equipment: ['Dumbbell'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion with an isometric hold)', plane: 'Sagittal',
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r', 'ant_deltoid_r'], stabilizer: ['upper_traps_r', 'core', 'obliques_l'] },
  notes: { biceps_r: 'Prime mover: bends the elbow, then holds the forearm level against the dumbbell in the isometric hold, where the elbow torque is highest.', forearm_flexors_r: 'Grip the dumbbell; the brachioradialis helps the curl.', ant_deltoid_r: 'Holds the upper arm still at the side.', upper_traps_r: 'Keeps the shoulder level under the load.', core: 'Keeps the trunk still; no swinging.', obliques_l: 'Stop the trunk leaning away from the one-sided load.' },
  breathing: ['Breathe out as you curl to 90 degrees, breathe steadily through the hold (do not hold the breath), breathe in as you lower.', 'About 0.8 s up, 2 s hold, 0.6 s to the top, about 2.4 s down'],
  rx: ['2-3 each arm', '6-10', '2.4-0-0.8-2-0.6 (down-pause-up-hold-up, seconds)', '1-3 times a week', 'Longer holds (3-5 s), then more weight'],
  phases: [['setup', 'Arm straight, palm forward', 0, 0.6, 'natural', 0.2, 'Stand tall, feet hip width, a dumbbell in the right hand, arm straight, palm forward; the other arm relaxed.'],
    ['lift', 'Curl to 90 degrees', 0.6, 1.4, 'exhale', 0.9, 'Breathe out and curl until the forearm is level with the floor, elbow pinned to the side.'],
    ['hold', 'Isometric hold', 1.4, 3.4, 'natural', 1, 'Hold the forearm still and level for about 2 s; keep breathing and keep the shoulder down.'],
    ['finish', 'Finish the curl', 3.4, 4.0, 'exhale', 0.9, 'Curl the rest of the way up and squeeze with the dumbbell near the shoulder.'],
    ['lower', 'Lower slowly', 4.0, 6.4, 'inhale', 0.6, 'Breathe in and lower slowly, 2-3 s, to a straight arm.'],
    ['reset', 'Straight arm', 6.4, 7.0, 'natural', 0.2, 'Arm straight; finish the set, then switch arms.']],
  mistakes: [['Holding the breath in the hold', 'Breathe slowly and steadily while the forearm stays still.'], ['Letting the forearm drift during the hold', 'Keep it level; pick a lighter dumbbell.'], ['Swinging the elbow forward or leaning back', 'Pin the elbow at the side.']],
  kin: [...B.CURL_KIN('Palm forward (supinated) the whole way; the supinated grip gave the highest biceps activity (Coratella 2023)').slice(0, 3), ['Isometric hold', 'Elbow at about 90 degrees for about 2 s (clinical opinion)'], ['Tempo', 'About 0.8 s up, 2 s hold, 0.6 s to the top, 2.4 s down (clinical opinion)']],
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Blood pressure: breathe through the hold; do not strain with a held breath.', ...B.DB_ONE.cautions], modify: ['Elbow pain: lighter dumbbell, shorter hold.'], regressions: ['Plain one-arm curl.', 'Shorter 1 s hold.'], progressions: ['Longer 3-5 s hold.', 'Two holds per rep (90 degrees on the way up and on the way down).'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 4.0, label: 'Up, hold at 90, then to the shoulder' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 100], label: 'Hold the elbow at about 90' }],
});
const BOT = { plane: 25, elev: 12, flex: 8, pron: 6 }, TOP = { plane: 85, elev: 16, flex: 135, pron: 0 }, SQZ = { ...TOP, flex: 137, elev: 17 };
const at = (f) => { const m = C.mixArm(BOT, TOP, f); m.flex = BOT.flex + (TOP.flex - BOT.flex) * f; return m; };
const MID = at(0.67), MID2 = { ...MID, flex: MID.flex + 1.5 };
const T = M.phaseT(meta), D = meta.timeline.duration;
const up = M.easeTimes([0.5, 1], T.lift.start, T.lift.end), dn = M.easeTimes([1 / 3, 2 / 3, 1], T.lower.start, T.lower.end);
const { ex, rep } = B.standingOneArm(meta, { arms: { bottom: BOT, u33: at(1 / 3), mid: MID, mid2: MID2, top: TOP, squeeze: SQZ },
  keys: [[0, 'bottom'], [T.lift.start, 'bottom'], [up[0], 'u33'], [up[1], 'mid'], [T.hold.end, 'mid2'], [T.finish.end - 0.15, 'top'], [T.finish.end, 'squeeze'], [dn[0], 'mid'], [dn[1], 'u33'], [dn[2], 'bottom'], [D, 'bottom']],
  kin: ['bottom', 'squeeze', ['Arm straight 0.6 s', '0.8 s up, 2 s hold at 90 degrees, 0.6 s up, 2.4 s down']] });
const Wm = B.L.fk(ex.poses.mid, ex.contacts);
C.setKin(ex, 'Isometric hold', 'setup', 'Arm straight'); C.setKin(ex, 'Isometric hold', 'peak', `≈${Math.round(C.elbowFlex(Wm, 'r'))}° held for 2 s`);
B.report(ex, rep);
