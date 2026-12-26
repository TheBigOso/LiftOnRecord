// Dumbbell One Arm Chest Fly on Exercise Ball.
// Upper back and head-neck supported on a stability ball, hips lifted level with the knees (table top), feet
// flat and hip width. One dumbbell held straight up over the right shoulder, palm in, elbow soft; the left hand rests on
// the stomach. The arm opens out to the side in a wide arc until it is about level with the trunk (palm up), then closes
// back over the chest while the hips stay up and level. Family build/families/b8-43-ball.js. Authored on the right.
const B = require('./families/b8-43');
const BB = require('./families/b8-43-ball');
const { S } = B;
const meta = B.meta({
  id: 'dumbbell-one-arm-chest-fly-on-exercise-ball', name: 'Dumbbell One Arm Chest Fly on Exercise Ball', url: '',
  aliases: ['Single-arm stability ball dumbbell fly', 'One-arm Swiss ball chest fly'],
  bodyPart: 'Chest (pectoralis major)', secondary: ['Shoulders (front deltoid)', 'Core (obliques)', 'Hips (glutes)'], equipment: ['Dumbbell (one)', 'Stability ball'],
  difficulty: 'Intermediate', mechanics: 'Isolation (horizontal adduction)', plane: 'Transverse', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r'], stabilizer: ['obliques*', 'core', 'glute_max*', 'hamstrings*', 'spinal_extensors*'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Brings the arm back over the chest from the stretched, open position; flyes load the pectoralis like a bench press at lower loads (Solstad 2020).', ant_deltoid_r: 'Assists the horizontal adduction.', biceps_r: 'Holds the soft elbow bend.',
    'obliques*': 'Resist the trunk rolling toward the open arm: a one-arm load off the ball raises the anti-rotation demand (clinical opinion).', core: 'Braces the trunk on the unstable ball (Saeterbakken 2011 compared stable and ball pressing).',
    'glute_max*': 'Hold the hips up level with the knees.', 'hamstrings*': 'Help hold the bridge.', 'spinal_extensors*': 'Keep the trunk long and level.' },
  breathing: ['Breathe in as the arm opens, breathe out as it closes over the chest.', 'About 2 s out, short pause, about 1.6 s back'],
  rx: ['3', '8-12 each arm', 'Slow, about 2 s out and 2 s back', '1-2 times a week', 'Add reps, then weight; keep the hips level'],
  phases: [['setup', 'Arm up over the chest', 0, 0.7, 'inhale', 0.3, 'Upper back on the ball, hips up level with the knees, feet flat. Dumbbell straight up over the right shoulder, palm in; left hand on your stomach.'],
    ['lower', 'Open the arm', 0.7, 2.7, 'inhale', 0.75, 'Open the arm out to the side in a wide arc, elbow soft, until it is about level with your body.'],
    ['hold', 'Stretch', 2.7, 3.0, 'hold', 0.8, 'Feel the stretch across the chest; hips stay up and level.'],
    ['raise', 'Close over the chest', 3.0, 4.7, 'exhale', 1, 'Squeeze the chest and bring the dumbbell back over the shoulder along the same arc.'],
    ['reset', 'Reset', 4.7, 5.3, 'hold', 0.3, 'Brief pause and repeat; switch arms after the set.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes and keep the hips level with the knees.'], ['Bending the elbow into a press', 'Keep the same soft elbow bend all the way.'], ['Rolling off the ball toward the open arm', 'Brace the trunk; use a lighter dumbbell.']],
  kin: [['Horizontal abduction', 'From over the shoulder to about level with the trunk (Solstad 2020 fly range)', ['solstad2020']], ['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)'], ['Hip bridge', 'Hips level with the knees on the ball (clinical opinion)']],
  sources: ['solstad2020', 'welsch2005', 'saeterbakken2011'],
  safety: { cautions: ['Use a light dumbbell: the open, stretched position is the hardest to control on the ball.', 'Stop short of the full stretch if the front of the shoulder hurts.'], modify: ['Do it lying on a flat bench.'], regressions: ['One-arm fly on a flat bench.', 'Dumbbell fly with both arms on a bench.'], progressions: ['Feet closer together.', 'Slower lowering.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 60, pitch: 24, label: '3/4' } }, planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 2.7, label: 'Wide arc' }],
});
const L = require('./lib');
BB.build(meta, 'fly', { kin: (set, Wt, Wb) => {
  const lvl = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]));
  const V = L.V;
  set('Horizontal abduction', 'setup', `arm ≈${Math.round(L.V.angle(L.V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, 1, 0]))}° from vertical`); set('Horizontal abduction', 'peak', `arm ≈${Math.round(L.V.angle(L.V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), [0, 1, 0]))}° from vertical (90 = level)`);
  set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wt))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wb))}°`);
  set('Hip bridge', 'setup', `hip joints ${Math.round(Wt.hip_r.p[1])} cm, knees ${Math.round(Wt.knee_r.p[1])} cm high`); set('Hip bridge', 'peak', 'unchanged'); void lvl;
} });
