// Dumbbell One Arm Reverse Grip Press.
// Lying on a flat bench, feet planted, one dumbbell in the right hand with an underhand (supinated) grip: palm
// toward the head, handle across the body. Elbow tucked about 20 degrees from the trunk, forearm vertical; the dumbbell
// lowers beside the lower chest and presses back up over the shoulder. The free left hand rests on the stomach. Authored
// right (the player mirrors). Family b6-04.js benchPress (single arm, supinated grip), as the reverse bench press and the
// lying one-arm press.
const { r1 } = require('./lib');
const F = require('./families/b6-04');
const H = require('./families/hips');
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-one-arm-reverse-grip-press', name: 'Dumbbell One Arm Reverse Grip Press', url: '',
  aliases: ['Single-arm reverse-grip dumbbell bench press', 'One-arm underhand dumbbell press', 'One-arm supinated dumbbell bench press'],
  bodyPart: 'Chest (upper pectoralis)', secondary: ['Triceps', 'Front deltoid'], equipment: ['Dumbbell', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder flexion and elbow extension)', plane: 'Sagittal',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'triceps_r', 'biceps_r'], stabilizer: ['forearm_flexors_r', 'serratus_r', 'core', 'obliques_l'] },
  notes: { pec_r: 'Prime mover; a supinated grip on the bench press raised upper (clavicular) pectoralis activity in the barbell bench press (Lehman 2005).', ant_deltoid_r: 'Drives the upper arm forward and up with the tucked elbow.', triceps_r: 'Straightens the elbow to finish the press.', biceps_r: 'Steadies the elbow under the supinated grip.', forearm_flexors_r: 'Grip the dumbbell and hold the wrist straight.', serratus_r: 'Keeps the shoulder blade on the rib cage.', core: 'Keeps the trunk still on the bench.', obliques_l: 'Stop the trunk rolling toward the loaded side.' },
  breathing: ['Breathe in as the dumbbell lowers, breathe out as you press.', 'About 2 s down, short pause, about 1.2 s up'],
  rx: ['2-3 each arm', '8-12', '2-0.3-1.2-0.7 (down-pause-up-pause, seconds)', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Arm straight, palm toward the head', 0, 0.8, 'natural', 0.3, 'Lie on a flat bench, feet flat on the floor. Press the dumbbell up over the right shoulder with an underhand grip, palm facing your head; rest the left hand on the stomach.'],
    ['lower', 'Lower to the lower chest', 0.8, 2.8, 'inhale', 0.6, 'Breathe in and lower the dumbbell beside the lower chest, elbow tucked close to the side, forearm vertical.'],
    ['bottom', 'Bottom', 2.8, 3.1, 'hold', 0.8, 'Short pause with the dumbbell beside the chest; shoulder blade stays back on the bench.'],
    ['press', 'Press up', 3.1, 4.3, 'exhale', 1, 'Breathe out and press the dumbbell back up over the shoulder, keeping the palm toward the head.'],
    ['reset', 'Arm straight', 4.3, 5.0, 'natural', 0.3, 'Arm straight without locking hard; finish the set, then switch arms.']],
  mistakes: [['Flaring the elbow wide', 'Keep the elbow tucked about 20-30 degrees from the side.'], ['Letting the wrist bend back', 'Stack the wrist over the elbow; use a lighter dumbbell.'], ['Twisting off the bench toward the dumbbell', 'Brace the trunk and keep both shoulder blades on the bench.']],
  kin: [['Grip', 'Underhand (supinated), palm toward the head; a reverse grip raised upper pectoralis activity (Lehman 2005)', ['lehman2005']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees at the bottom (clinical opinion)'], ['Elbow tuck', 'Upper arm about 20-30 degrees from the trunk at the bottom (clinical opinion)'], ['Free arm', 'Left hand resting on the stomach (clinical opinion)'], ['Knee flexion', 'Feet planted, about 80-90 degrees (clinical opinion)'], ['Tempo', 'About 2 s down, 1.2 s up (clinical opinion)']],
  sources: ['saeterbakken2011', 'lehman2005'],
  safety: { cautions: ['Start light: the underhand grip is unfamiliar and the wrist must stay straight.', 'Stop if the wrist or elbow hurts.'], modify: ['Wrist pain: neutral (hammer) grip instead.'], regressions: ['Dumbbell lying one-arm press (overhand).', 'Floor press with the reverse grip.'], progressions: ['Slower 3 s lowering.', 'Pause 1 s at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 3.1, to: 4.3, label: 'Press up from the lower chest' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 110], label: 'Elbow about 90-110 at the bottom' }],
});
meta.props = [{ id: 'bench', kind: 'bench', center: [20, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 }, { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }];
F.benchPress(meta, { angle: 0, flare: 22, dip: 14, topTilt: [0.03, 1, 0.1], axAt: F.AX.supinated, single: true, label: meta.exercise.name, kin: (set, m) => {
  const { W0, T } = m, d = F.d0;
  set('Grip', 'setup', 'Underhand: palm toward the head, handle across the body'); set('Grip', 'peak', `Unchanged; dumbbell centre ${r1(m.dbB.c[2])} cm out from the midline beside the lower chest`);
  set('Elbow flexion', 'setup', `${d(m.elbowTop)} (arm straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} at the bottom`);
  set('Elbow tuck', 'setup', 'Arm vertical over the shoulder'); set('Elbow tuck', 'peak', `${d(m.flare)} from the trunk at the bottom; upper arm ${d(m.dip)} below the back plane`);
  set('Free arm', 'setup', 'Left hand resting on the stomach'); set('Free arm', 'peak', 'Unchanged');
  set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * m.foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
} });
