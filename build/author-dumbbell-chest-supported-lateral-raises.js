// Dumbbell Chest Supported Lateral Raises: chest on
// an adjustable bench set at about 40 degrees, chin over the top, balls of the feet on the floor behind. From arms hanging
// straight down (palms in), both arms sweep out to the sides to about shoulder height with soft elbows, the palms turning
// down, then lower slowly. The pad stops any swing. Bilateral. Body, bench and contacts are the chest-supported dumbbell
// row's (src/exercises/chest-supported-dumbbell-row.json); the arm keys are solved by b8-20.js proneRaise ('lateral').
const B = require('./families/b8-20');
B.proneRaise({
  id: 'dumbbell-chest-supported-lateral-raises', name: 'Dumbbell Chest Supported Lateral Raises', url: '',
  aliases: ['Chest-supported lateral raise', 'Incline prone lateral raise', 'Prone incline dumbbell raise to the side'],
  bodyPart: 'Shoulders (side and rear deltoids)', secondary: ['Upper back'], equipment: ['Dumbbell (two)', 'Adjustable bench (incline)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder abduction)', plane: 'Frontal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['lat_deltoid*', 'post_deltoid*'], synergist: ['upper_traps*', 'rhomboids_midtrap*', 'infraspinatus*'], stabilizer: ['core', 'forearm_flexors*'] },
  notes: { lat_deltoid: 'Lifts the arm out to the side (Coratella 2020; Campos 2020).', post_deltoid: 'Leaning forward on the pad turns part of the raise into horizontal abduction, adding rear-deltoid work (Schoenfeld 2013; Campos 2020).',
    rhomboids_midtrap: 'Set the shoulder blades as the arms reach the top (Ekstrom 2003).', core: 'Keeps the chest on the pad (clinical opinion).' },
  breathing: ['Breathe out as you raise, in as you lower.', 'About 1.2 s up, 2 s down'],
  rx: ['3', '12-15', '1-1-2-0', '2 times a week', 'Light dumbbells; add reps before load.'],
  phases: [['setup', 'Chest on the pad', 0, 0.8, 'natural', 0.15, 'Chest on the incline pad, chin over the top, arms hanging straight down, palms in.'],
    ['raise', 'Raise to the sides', 0.8, 2.0, 'exhale', 0.85, 'Sweep both arms out to the sides, elbows soft, palms turning down.'],
    ['top', 'Hold', 2.0, 2.4, 'hold', 0.9, 'Arms about level with the shoulders; chest stays on the pad.'],
    ['lower', 'Lower', 2.4, 4.4, 'inhale', 0.5, 'Lower slowly back to hanging.'],
    ['reset', 'Reset', 4.4, 5.4, 'natural', 0.15, 'Arms hanging, shoulders relaxed.']],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest down; only the arms move.'], ['Shrugging', 'Keep the shoulders away from the ears.'], ['Swinging up', 'Raise slowly; the pad removes momentum, keep it that way.'], ['Going too high', 'Stop at about shoulder height.']],
  kin: [['Arm angle', 'From hanging to about 80-90 degrees (Coratella 2020)', ['coratella2020']], ['Elbow flexion', 'Soft, about 10-20 degrees (clinical opinion)', []], ['Chest on the pad', 'Bench about 30-45 degrees (common coaching)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['coratella2020', 'campos2020', 'schoenfeld2013', 'ekstrom2003'],
  safety: { cautions: ['Shoulder pinching near the top: stop lower.'], regressions: ['One arm at a time.', 'Lighter dumbbells.'], progressions: ['Pause at the top.', 'Slower lowering.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 12, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['pelvis', 'ankle_r', 'ankle_l'], measure: 'trunkFlexion',
}, { mode: 'lateral' });
