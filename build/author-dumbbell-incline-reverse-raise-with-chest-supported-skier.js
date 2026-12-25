// Dumbbell Incline Reverse Raise with Chest Supported, "skier":
// chest on an adjustable bench set at about 40 degrees, chin over the top, balls of the feet on the floor.
// From arms hanging straight down with the palms facing in, both nearly straight arms swing back along the body toward
// the hips, like a skier pushing on the poles, to a little past the line of the trunk; short squeeze; lower slowly.
// Bilateral. Body, bench and contacts are the chest-supported dumbbell row's (src/exercises/chest-supported-dumbbell-row.json);
// the arm keys are solved by b8-20.js proneRaise ('skier').
const B = require('./families/b8-20');
B.proneRaise({
  id: 'dumbbell-incline-reverse-raise-with-chest-supported-skier', name: 'Dumbbell Incline Reverse Raise with Chest Supported (Skier)', url: '',
  aliases: ['Skier raise', 'Chest-supported dumbbell skier', 'Incline prone shoulder extension raise', 'Chest-supported reverse raise'],
  bodyPart: 'Shoulders (rear deltoids)', secondary: ['Back (lats, teres major)', 'Upper arms (triceps long head)'], equipment: ['Dumbbell (two)', 'Adjustable bench (incline)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['post_deltoid*', 'lats*'], synergist: ['triceps*', 'rhomboids_midtrap*'], stabilizer: ['core', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Extends the shoulder, taking the arm back past the trunk (Campos 2020).', lats: 'Lat and teres major extend the shoulder from the hanging position (Lehman 2004 on lat work in pulling).',
    triceps: 'The long head assists shoulder extension and keeps the elbow straight (Kholinne 2018).', rhomboids_midtrap: 'Pull the shoulder blades back at the end (Ekstrom 2003).' },
  breathing: ['Breathe out as the arms go back, in as they return.', 'About 1.2 s back, 2 s down'],
  rx: ['3', '12-15', '1-1-2-0', '2 times a week', 'Light dumbbells; add reps, then a pause at the end.'],
  phases: [['setup', 'Chest on the pad', 0, 0.8, 'natural', 0.15, 'Chest on the incline pad, chin over the top, arms hanging straight down, palms facing in.'],
    ['raise', 'Swing back', 0.8, 2.0, 'exhale', 0.85, 'Keep the arms nearly straight and swing both dumbbells back toward the hips.'],
    ['top', 'Squeeze', 2.0, 2.4, 'hold', 0.9, 'Arms a little past the line of the body; squeeze the back of the shoulders.'],
    ['lower', 'Lower', 2.4, 4.4, 'inhale', 0.5, 'Let the arms swing back down slowly to hanging.'],
    ['reset', 'Reset', 4.4, 5.4, 'natural', 0.15, 'Arms hanging, chest on the pad.']],
  mistakes: [['Bending the elbows', 'Keep the arms nearly straight; it is a raise, not a row.'], ['Lifting the chest off the pad', 'Keep the chest down; only the arms move.'], ['Shrugging', 'Keep the shoulders down.'], ['Swinging fast', 'Control both ways.']],
  kin: [['Arm angle', 'From hanging to about the line of the trunk or a little past it (clinical opinion)', []], ['Elbow flexion', 'Nearly straight (clinical opinion)', []], ['Chest on the pad', 'Bench about 30-45 degrees (common coaching)', []], ['Tempo', 'About 1 s back, 2 s down (clinical opinion)', []]],
  sources: ['campos2020', 'lehman2004', 'kholinne2018', 'ekstrom2003'],
  safety: { cautions: ['Front-of-shoulder pain at the end range: stop at the trunk line.'], regressions: ['One arm at a time.', 'Lighter dumbbells.'], progressions: ['Pause at the end.', 'Slower lowering.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['pelvis', 'ankle_r', 'ankle_l'], measure: 'trunkFlexion',
}, { mode: 'skier' });
