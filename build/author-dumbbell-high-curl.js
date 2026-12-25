// Dumbbell High Curl: standing, feet hip width,
// both upper arms raised out to the sides to shoulder height (slightly forward of the frontal plane) and held there, palms
// up. Both forearms curl the dumbbells in toward the ears (a "double biceps" curl) with the elbows fixed at shoulder
// height, short squeeze, slow return to nearly straight arms. Bilateral. Standing base: b3-shoulders standing; the arm
// keys are joint channels (b7-19 armSet; the 90/90 "rotated up" arm of the Cuban press with the elbow opening out).
const B = require('./families/b8-20');
const { L } = B;
const { V } = L;
const Y = require('./families/b7-19');
const ARM = (flex, sc = 10) => ({ sh: { plane: 14, elev: 84, axial: -86 }, el: flex, wr: { pron: 0, flex: 0, dev: 0 }, sc: { protract: -4, elevate: sc } });
const BOT = ARM(12), TOP = ARM(118), SQ = ARM(121, 11);
const arms = { bot: BOT, c1: Y.lerpArm(BOT, TOP, 0.33), c2: Y.lerpArm(BOT, TOP, 0.66), top: TOP, sq: SQ, down: ARM(4, 6), hang: { sh: { plane: 5, elev: 14, axial: 0 }, el: 8, wr: { pron: 88 }, sc: { protract: 0, elevate: 0 } } };
arms.lift = Y.lerpArm(arms.hang, BOT, 0.5);
B.standArms({
  id: 'dumbbell-high-curl', name: 'Dumbbell High Curl', url: '',
  aliases: ['High dumbbell curl', 'Double biceps dumbbell curl', 'Arms-raised dumbbell curl', 'Overhead-position curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Shoulders (side deltoids, isometric)'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion with the shoulder held abducted)', plane: 'Frontal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*'], synergist: ['forearm_extensors*'], stabilizer: ['lat_deltoid*', 'upper_traps*', 'infraspinatus*', 'core'] },
  notes: { biceps: 'Curls with the shoulder abducted, a short position for the biceps long head (Oliveira 2009 on shoulder position).', lat_deltoid: 'Holds the upper arms at shoulder height the whole set (clinical opinion; Coratella 2020).',
    infraspinatus: 'Holds the upper arms turned out (clinical opinion).', forearm_extensors: 'Brachioradialis assists elbow flexion (Marcolin 2018).' },
  breathing: ['Breathe out as you curl, in as you straighten.', 'About 1.2 s in, 2 s out'],
  rx: ['3', '10-15', '1-1-2-0', '2 times a week', 'Light dumbbells: the shoulders tire first; add reps before load.'],
  phases: [['setup', 'Arms up and out', 0, 1.0, 'natural', 0.3, 'Stand tall, raise both arms out to the sides to shoulder height, palms up.'],
    ['lift', 'Curl in', 1.0, 2.2, 'exhale', 0.85, 'Keep the elbows at shoulder height and curl the dumbbells in toward the ears.'],
    ['top', 'Squeeze', 2.2, 2.6, 'hold', 1, 'Squeeze the biceps, elbows still high.'],
    ['lower', 'Straighten', 2.6, 4.6, 'inhale', 0.55, 'Straighten the arms slowly back out to the sides.'],
    ['reset', 'Arms down', 4.6, 6.0, 'natural', 0.2, 'Lower the arms to the sides between reps or sets.']],
  mistakes: [['Elbows dropping', 'Keep the upper arms level with the shoulders.'], ['Shrugging', 'Keep the shoulders down away from the ears.'], ['Hitting the head', 'Stop when the dumbbells are beside the ears.'], ['Leaning back', 'Stand tall, ribs down.']],
  kin: [['Shoulder abduction', 'Upper arms at about shoulder height (common coaching)', []], ['Elbow flexion', 'From nearly straight to about 115-125 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation', 'Supinated, palms up (Coratella 2023)', ['coratella2023']], ['Tempo', 'About 1 s in, 2 s out (clinical opinion)', []]],
  sources: ['oliveira2009', 'marcolin2018', 'coratella2023', 'coratella2020'],
  safety: { cautions: ['Shoulder pain holding the arms up: lower the elbows a little or use a cable high curl.'], regressions: ['One arm at a time.', 'No dumbbells.'], progressions: ['Pause at the top.', 'Slower lowering.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 8, label: 'Front' }, threeQuarter: { yaw: 45, pitch: 12, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [110, 125], label: 'Elbows about 118 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
}, {
  arms,
  seq: [[0, 'hang'], [0.5, 'lift'], [1.0, 'bot'], [1.4, 'c1'], [1.8, 'c2'], [2.2, 'top'], [2.6, 'sq'], [3.3, 'c2'], [3.95, 'c1'], [4.6, 'bot'], [5.0, 'down'], [5.5, 'lift'], [6.0, 'hang']],
  kin: (W) => ({
    'Shoulder abduction': [`Arms down`, `Upper arms ${B.dg(V.angle(V.sub(W('bot').elbow_r.p, W('bot').shoulder_r.p), [0, -1, 0]))} from vertical, held through the curl`],
    'Elbow flexion': [`${B.dg(B.C.elbowFlex(W('bot'), 'r'))} (arms out)`, `${B.dg(B.C.elbowFlex(W('sq'), 'r'))} at the top`],
    'Forearm rotation': ['Palms up', 'Palms facing the head at the top'],
    Tempo: ['Arms up 1 s', '1.2 s in, 0.4 s squeeze, 2 s out, 1.4 s arms down and up again'],
  }),
});
