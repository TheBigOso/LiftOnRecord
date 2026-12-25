// Dumbbell One Arm Hammer Press on Exercise Ball.
// Upper back and head-neck supported on a stability ball, hips lifted level with the knees (table top),
// feet flat and hip width. One dumbbell in the right hand beside the chest with a neutral grip (palm in), forearm vertical,
// elbow about 35 degrees from the trunk; the left hand rests on the stomach. Press straight up until the arm is straight
// over the shoulder, then lower under control while the hips stay up. Family build/families/b8-43-ball.js. Authored on the
// right.
const L = require('./lib');
const B = require('./families/b8-43');
const BB = require('./families/b8-43-ball');
const { S } = B;
const meta = B.meta({
  id: 'dumbbell-one-arm-hammer-press-on-exercise-ball', name: 'Dumbbell One Arm Hammer Press on Exercise Ball', url: '',
  aliases: ['Single-arm neutral-grip press on a stability ball', 'One-arm Swiss ball hammer press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest (pectoralis major)', 'Shoulders (front deltoid)', 'Core (obliques)', 'Hips (glutes)'], equipment: ['Dumbbell (one)', 'Stability ball'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder flexion and elbow extension)', plane: 'Sagittal', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['triceps_r', 'pec_r'], synergist: ['ant_deltoid_r'], stabilizer: ['obliques*', 'core', 'glute_max*', 'hamstrings*', 'serratus_r'] },
  notes: { triceps_r: 'Straightens the elbow; the tucked, neutral-grip press shifts work toward the triceps (clinical opinion).', pec_r: 'Presses the arm up from beside the chest (Saeterbakken 2011 ball chest press).', ant_deltoid_r: 'Flexes the shoulder in the press.',
    'obliques*': 'Resist the trunk rolling under the one-arm load on the ball (clinical opinion).', core: 'Braces the trunk on the unstable ball (Saeterbakken 2011).', 'glute_max*': 'Hold the hips up level with the knees.', 'hamstrings*': 'Help hold the bridge.', serratus_r: 'Protracts the shoulder blade at the top.' },
  breathing: ['Breathe in as the dumbbell lowers, breathe out as you press.', 'About 2 s down, 1.2 s up'],
  rx: ['3', '8-12 each arm', 'Controlled, about 2 s down and 1 s up', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Arm straight up', 0, 0.6, 'inhale', 0.3, 'Upper back on the ball, hips up level with the knees, feet flat. Dumbbell straight up over the right shoulder, palm in; left hand on your stomach.'],
    ['lower', 'Lower beside the chest', 0.6, 2.6, 'inhale', 0.7, 'Lower the dumbbell beside the chest, elbow close to the body, forearm vertical.'],
    ['hold', 'Bottom', 2.6, 2.8, 'hold', 0.8, 'Brief pause; hips stay up and level.'],
    ['raise', 'Press', 2.8, 4.0, 'exhale', 1, 'Press straight up until the arm is straight over the shoulder.'],
    ['reset', 'Reset', 4.0, 4.6, 'hold', 0.3, 'Brief pause and repeat; switch arms after the set.']],
  mistakes: [['Hips sagging', 'Squeeze the glutes and keep the hips level with the knees.'], ['Elbow flaring out wide', 'Keep the elbow about 30-45 degrees from the body.'], ['Trunk rolling toward the dumbbell', 'Brace; use a lighter dumbbell.']],
  kin: [['Elbow flexion', 'From about 90-100 degrees beside the chest to straight (clinical opinion)'], ['Elbow position', 'About 30-45 degrees from the trunk (clinical opinion)'], ['Hip bridge', 'Hips level with the knees on the ball (clinical opinion)']],
  sources: ['saeterbakken2011', 'welsch2005'],
  safety: { cautions: ['Set the ball under the upper back before lifting the hips; roll off to the side if you lose balance.'], modify: ['Do it on a flat bench.'], regressions: ['One-arm hammer press on a flat bench.', 'Two-arm hammer press on the ball.'], progressions: ['Feet closer together.', 'Alternate arms without resting.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 60, pitch: 24, label: '3/4' } }, planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 2.8, to: 4.0, label: 'Press' }],
});
BB.build(meta, 'press', { kin: (set, Wt, Wb) => {
  set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wt))}° at the top`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wb))}° beside the chest`);
  set('Elbow position', 'setup', 'over the shoulder'); set('Elbow position', 'peak', `≈${Math.round(S.humElev(Wb))}° from the trunk axis`);
  set('Hip bridge', 'setup', `hip joints ${Math.round(Wt.hip_r.p[1])} cm, knees ${Math.round(Wt.knee_r.p[1])} cm high`); set('Hip bridge', 'peak', 'unchanged');
} });
void L;
