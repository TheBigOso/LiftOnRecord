// Dumbbell One Arm Pullover on Exercise Ball.
// Upper back and head-neck supported on a stability ball, hips lifted level with the knees (table top), feet
// flat and hip width. One dumbbell in the right hand straight up over the chest (palm in, elbow soft); the left hand rests
// on the stomach. The arm arcs back over the head until it is about in line with the body, pauses in the stretch, and
// pulls back over the chest with the same soft elbow while the hips stay up. Family build/families/b8-43-ball.js.
// Authored on the right.
const L = require('./lib');
const B = require('./families/b8-43');
const BB = require('./families/b8-43-ball');
const { S } = B;
const meta = B.meta({
  id: 'dumbbell-one-arm-pullover-on-exercise-ball', name: 'Dumbbell One Arm Pullover on Exercise Ball', url: '',
  aliases: ['Single-arm stability ball pullover', 'One-arm Swiss ball dumbbell pullover'],
  bodyPart: 'Chest (pectoralis major)', secondary: ['Back (lats)', 'Upper arms (triceps long head)', 'Core', 'Hips (glutes)'], equipment: ['Dumbbell (one)', 'Stability ball'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder extension)', plane: 'Sagittal', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['pec_r', 'lats_r'], synergist: ['triceps_r', 'post_deltoid_r', 'serratus_r'], stabilizer: ['core', 'obliques*', 'glute_max*', 'hamstrings*'], lengthened: ['lats_r', 'pec_r'] },
  notes: { pec_r: 'The sternal fibres pull the arm back over the chest; the pullover loads the pectoralis more than the lats in EMG (Campos 2014).', lats_r: 'Shoulder extensor, stretched over the head (Campos 2014).',
    triceps_r: 'The long head assists shoulder extension and holds the elbow.', post_deltoid_r: 'Assists early in the pull.', serratus_r: 'Controls the shoulder blade overhead.', core: 'Keeps the ribs down and the trunk still on the ball as the arm goes overhead.',
    'obliques*': 'Resist the trunk rolling under the one-arm load.', 'glute_max*': 'Hold the hips up level with the knees.', 'hamstrings*': 'Help hold the bridge.' },
  breathing: ['Breathe in as the arm goes back over the head, breathe out as it pulls over the chest.', 'About 2.2 s back, short pause, about 1.8 s forward'],
  rx: ['3', '8-12 each arm', 'Slow, about 2 s each way', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Arm over the chest', 0, 0.6, 'inhale', 0.3, 'Upper back on the ball, hips up level with the knees, feet flat. Dumbbell straight up over the chest, palm in, elbow soft; left hand on your stomach.'],
    ['lower', 'Arc back over the head', 0.6, 2.8, 'inhale', 0.75, 'Keep the elbow soft and arc the dumbbell back over your head until the arm is about in line with your body.'],
    ['hold', 'Stretch', 2.8, 3.1, 'hold', 0.8, 'Pause in the stretch; ribs down, hips up.'],
    ['raise', 'Pull over the chest', 3.1, 4.9, 'exhale', 1, 'Pull the dumbbell back over the chest along the same arc.'],
    ['reset', 'Reset', 4.9, 5.5, 'hold', 0.3, 'Brief pause and repeat; switch arms after the set.']],
  mistakes: [['Arching the back and flaring the ribs', 'Keep the ribs down; stop the arm when the back starts to arch.'], ['Bending the elbow more and more', 'Keep the same soft elbow bend all the way.'], ['Hips dropping', 'Squeeze the glutes to hold the bridge.']],
  kin: [['Shoulder flexion', 'From vertical over the chest to about in line with the trunk (Campos 2014)', ['campos2014']], ['Elbow flexion', 'Soft and fixed (clinical opinion)'], ['Hip bridge', 'Hips level with the knees on the ball (clinical opinion)']],
  sources: ['campos2014', 'saeterbakken2011'],
  safety: { cautions: ['Use a light dumbbell and a firm grip: the dumbbell passes over the head.', 'Stop short of the full stretch if the shoulder pinches overhead.'], modify: ['Do it lying along a flat bench.'], regressions: ['One-arm pullover on a flat bench.', 'Two-hand dumbbell pullover on a bench.'], progressions: ['Feet closer together.', 'Slower lowering.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 10, label: 'Side' } }, planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Arc over the head' }],
});
BB.build(meta, 'pull', { kin: (set, Wt, Wb) => {
  const fromUp = (W) => Math.round(L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]));
  set('Shoulder flexion', 'setup', `arm ≈${fromUp(Wt)}° from vertical`); set('Shoulder flexion', 'peak', `arm ≈${fromUp(Wb)}° from vertical (90 = in line with the body)`);
  set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wt))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wb))}°`);
  set('Hip bridge', 'setup', `hip joints ${Math.round(Wt.hip_r.p[1])} cm, knees ${Math.round(Wt.knee_r.p[1])} cm high`); set('Hip bridge', 'peak', 'unchanged');
} });
