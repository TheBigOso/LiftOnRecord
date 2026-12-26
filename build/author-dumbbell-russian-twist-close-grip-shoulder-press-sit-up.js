// Dumbbell Russian Twist Close Grip Shoulder Press Sit-up:
// lying on the back, knees bent, feet flat and anchored, two dumbbells held together in front of the chest and
// chin (neutral grip, plates touching). Sit up; at the top turn the trunk to the right and to the left (Russian twist,
// dumbbells riding with the chest), come back to the middle, sit tall and press both dumbbells overhead; lower them to
// the chin and roll back down. Bilateral. Body keys: the library sit-up (src/exercises/sit-up.json) with the Russian
// twist's spine rotation (src/exercises/russian-twist.json) at the top; arm keys: the close-grip press (b8-20.js
// closePressKeys), carried by the trunk (b8-20.js situpPress).
const B = require('./families/b8-20');
B.situpPress({
  id: 'dumbbell-russian-twist-close-grip-shoulder-press-sit-up', name: 'Dumbbell Russian Twist Close Grip Shoulder Press Sit-up', url: '',
  aliases: ['Sit-up, Russian twist and close-grip press', 'Dumbbell sit-up twist press', 'Sit-up twist to overhead press'],
  bodyPart: 'Waist (abdominals, obliques)', secondary: ['Shoulders (front deltoids)', 'Upper arms (triceps)', 'Hip flexors'], equipment: ['Dumbbell (two)', 'Exercise mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk flexion and rotation plus overhead press)', plane: 'Multiplanar', laterality: 'Bilateral, alternating twist', side: 'bilateral',
  muscles: { target: ['rectus_abdominis', 'obliques*', 'ant_deltoid*'], synergist: ['hip_flexors*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { rectus_abdominis: 'Curls the trunk up from the floor (Escamilla 2006).', obliques: 'Turn the trunk side to side in the twist (Escamilla 2006; Konrad 2001).',
    hip_flexors: 'Hold the sit-up top with the feet anchored (Andersson 1997).', ant_deltoid: 'Presses the dumbbells overhead (Campos 2020).', triceps: 'Straighten the elbows in the press (Boehler 2011).' },
  breathing: ['Breathe out as you sit up, turn and press; in as you lower and roll down.', 'About 1.6 s up, 3 s twists, 1.7 s press, 2 s down, 2.6 s roll down'],
  rx: ['3', '6-8', 'Controlled, 2-3 s roll down', '2 times a week', 'Light dumbbells; add a second twist each side before more load.'],
  phases: [['setup', 'Lie back, dumbbells at the chest', 0, 0.8, 'natural', 0.15, 'Lie on the back, knees bent, feet flat and anchored; hold two dumbbells together in front of the chest and chin.'],
    ['curl', 'Curl up', 0.8, 1.5, 'exhale', 0.7, 'Tuck the chin and curl the shoulders off the mat.'],
    ['rise', 'Sit up', 1.5, 2.4, 'exhale', 0.85, 'Keep curling all the way up.'],
    ['twist', 'Russian twist', 2.4, 5.4, 'exhale', 0.85, 'Turn the trunk and the dumbbells to the right, then to the left, then back to the middle.'],
    ['press', 'Sit tall and press', 5.4, 7.45, 'exhale', 0.9, 'Sit tall and press both dumbbells overhead together; hold briefly.'],
    ['lowerArms', 'Lower to the chin', 7.45, 9.0, 'inhale', 0.5, 'Lower the dumbbells back to the chin.'],
    ['lower', 'Roll down', 9.0, 11.6, 'inhale', 0.45, 'Roll back down slowly.'],
    ['reset', 'Reset', 11.6, 12.2, 'natural', 0.15, 'Shoulders down on the mat; repeat.']],
  mistakes: [['Swinging the dumbbells instead of turning the trunk', 'Turn the chest; the dumbbells stay in front of it.'], ['Pressing while still leaning forward', 'Sit tall first, then press.'], ['Dropping back down', 'Roll down slowly.'], ['Dumbbells drifting apart', 'Squeeze them together.']],
  kin: [['Trunk', 'From lying to sitting upright; rotation about 20-30 degrees each way in the twist (Escamilla 2006)', ['escamilla2006']], ['Shoulder elevation (upper arm vs trunk)', 'About 160-170 degrees overhead (Campos 2020)', ['campos2020']], ['Elbow flexion', 'From about 100 degrees at the chin to nearly straight (clinical opinion)', []], ['Tempo', 'Controlled up, slower down (clinical opinion)', []]],
  sources: ['escamilla2006', 'konrad2001', 'andersson1997', 'campos2020', 'boehler2011'],
  safety: { cautions: ['Low back pain on the twist: keep the turn small or drop the twist.', 'Keep the dumbbells over the chest, not the face, while lying.'], regressions: ['Dumbbell close-grip shoulder press sit-up (no twist).'], progressions: ['Two twists each side.', 'Slower roll down.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' }, side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'hipFlexion',
}, { twist: true });
