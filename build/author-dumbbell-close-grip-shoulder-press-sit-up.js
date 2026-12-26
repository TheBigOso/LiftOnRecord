// Dumbbell Close Grip Shoulder Press Sit-up:
// lying on the back, knees bent, feet flat and anchored, two dumbbells held together in front of the chest and
// chin (neutral grip, plates touching, elbows forward). Sit all the way up, straighten to sitting tall, press both
// dumbbells overhead together, lower them back to the chin, and roll back down to lying. Bilateral.
// Body keys: the library sit-up (src/exercises/sit-up.json); arm keys: the close-grip press (b8-20.js closePressKeys),
// carried by the trunk (b8-20.js situpPress).
const B = require('./families/b8-20');
B.situpPress({
  id: 'dumbbell-close-grip-shoulder-press-sit-up', name: 'Dumbbell Close Grip Shoulder Press Sit-up', url: '',
  aliases: ['Sit-up to close-grip press', 'Dumbbell sit-up press', 'Sit-up and overhead press (dumbbells together)'],
  bodyPart: 'Waist (abdominals)', secondary: ['Shoulders (front deltoids)', 'Upper arms (triceps)', 'Hip flexors'], equipment: ['Dumbbell (two)', 'Exercise mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk flexion plus overhead press)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['rectus_abdominis', 'ant_deltoid*'], synergist: ['hip_flexors*', 'obliques*', 'triceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'] },
  notes: { rectus_abdominis: 'Curls the trunk up from the floor (Escamilla 2006; Andersson 1997).', hip_flexors: 'Take over once the trunk passes about 30-45 degrees with the feet anchored (Andersson 1997).',
    ant_deltoid: 'Presses the dumbbells overhead from the chin with the elbows forward (Campos 2020).', triceps: 'Straighten the elbows in the press (Boehler 2011).' },
  breathing: ['Breathe out as you sit up and as you press; in as you lower and roll down.', 'About 1.6 s up, 1.7 s press, 2 s down, 2.6 s roll down'],
  rx: ['3', '8-10', 'Controlled, 2-3 s roll down', '2 times a week', 'Light dumbbells; heavier only when the roll down stays slow.'],
  phases: [['setup', 'Lie back, dumbbells at the chest', 0, 0.8, 'natural', 0.15, 'Lie on the back, knees bent, feet flat and anchored; hold two dumbbells together in front of the chest and chin.'],
    ['curl', 'Curl up', 0.8, 1.5, 'exhale', 0.7, 'Tuck the chin and curl the shoulders off the mat.'],
    ['rise', 'Sit up', 1.5, 2.8, 'exhale', 0.85, 'Keep curling all the way up, then sit tall.'],
    ['press', 'Press', 2.8, 4.45, 'exhale', 0.9, 'Press both dumbbells overhead together; hold briefly.'],
    ['lowerArms', 'Lower to the chin', 4.45, 6.0, 'inhale', 0.5, 'Lower the dumbbells back to the chin, elbows forward.'],
    ['lower', 'Roll down', 6.0, 8.6, 'inhale', 0.45, 'Roll back down slowly, one segment at a time.'],
    ['reset', 'Reset', 8.6, 9.2, 'natural', 0.15, 'Shoulders down on the mat; repeat.']],
  mistakes: [['Yanking up with the arms', 'Keep the dumbbells at the chin; the trunk does the sit-up.'], ['Pressing while still leaning forward', 'Sit tall first, then press.'], ['Dropping back down', 'Roll down slowly.'], ['Dumbbells drifting apart', 'Squeeze them together.']],
  kin: [['Trunk', 'From lying to sitting upright (Escamilla 2006)', ['escamilla2006']], ['Shoulder elevation (upper arm vs trunk)', 'About 160-170 degrees overhead (Campos 2020)', ['campos2020']], ['Elbow flexion', 'From about 100 degrees at the chin to nearly straight (clinical opinion)', []], ['Tempo', 'Controlled up, slower down (clinical opinion)', []]],
  sources: ['escamilla2006', 'andersson1997', 'campos2020', 'boehler2011'],
  safety: { cautions: ['Low back pain on the sit-up: do a half sit-up and press from there.', 'Keep the dumbbells over the chest, not the face, while lying.'], regressions: ['Sit-up with no load, then a seated close-grip press.'], progressions: ['Heavier dumbbells.', 'Slower roll down.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'], measure: 'hipFlexion',
}, { twist: false });
