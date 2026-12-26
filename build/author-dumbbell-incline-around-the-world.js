// Dumbbell Incline Around the World.
// Lying on an incline bench (30 degrees), glutes on the seat, back and head on the pad, feet planted. A light dumbbell in each hand,
// palms up, arms long beside the hips. Both arms sweep a wide half circle with soft elbows, about level with the bench:
// out to the sides and on to overhead beside the head, then back the same way to the hips. Bilateral; the left arm
// mirrors the right. Built with the b8-44 around-the-world builder on the b3-chest bench base.
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-incline-around-the-world', name: 'Dumbbell Incline Around the World', url: '',
  aliases: ["Incline bench around the world","Incline dumbbell around the worlds","Incline lying arm circles with dumbbells"],
  laterality: 'Bilateral (both arms together)', side: 'bilateral',
  bodyPart: 'Chest; Shoulders', secondary: ['Lats', 'Serratus anterior', 'Rotator cuff'], equipment: ['Dumbbell', 'Adjustable bench (30 degrees)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder horizontal abduction and elevation)', plane: 'Multiplanar',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['lat_deltoid*', 'lats*', 'serratus*', 'infraspinatus*'], stabilizer: ['biceps*', 'forearm_flexors*', 'core'], lengthened: ['pec*', 'lats*'] },
  notes: { 'pec*': 'Controls the arms out to the sides and draws them back toward the hips; stretched with the arms wide (the incline biases the upper fibres).', 'ant_deltoid*': 'Holds the arms up against gravity through the arc.', 'lat_deltoid*': 'Carries the arms from the side to overhead.', 'lats*': 'Control the arms overhead and help pull them back down.', 'serratus*': 'Rotates the shoulder blades up as the arms pass overhead.', 'infraspinatus*': 'Rotator cuff: keeps the arms turned out (palms up).', 'biceps*': 'Hold the soft elbow bend.', 'forearm_flexors*': 'Grip the dumbbells.', core: 'Keeps the ribs down and the back from arching as the arms go overhead.' },
  breathing: ['Breathe in as the arms travel overhead, breathe out on the way back to the hips.', 'About 2.4 s each way'],
  rx: ['2-3', '8-12 (one circle there and back = 1 rep)', '2.4-0.4-2.4 (out-pause-back, seconds)', '1-2 times a week', 'Add reps, then the smallest weight step'],
  phases: [['setup', 'Arms by the hips, palms up', 0, 0.6, 'natural', 0.2, 'Lie on the bench, feet flat. Hold light dumbbells beside the hips, palms up, elbows soft.'],
    ['out', 'Sweep out and overhead', 0.6, 3.0, 'inhale', 1, 'Breathe in and sweep both arms out to the sides in a wide half circle, about level with the bench, until the dumbbells are overhead beside the head.'],
    ['top', 'Overhead', 3.0, 3.4, 'hold', 0.8, 'Short pause overhead; ribs down, low back flat.'],
    ['back', 'Sweep back to the hips', 3.4, 5.8, 'exhale', 0.9, 'Breathe out and sweep the arms back the same way to the hips.'],
    ['reset', 'Arms by the hips', 5.8, 6.4, 'natural', 0.2, 'Pause by the hips, then repeat.']],
  mistakes: [['Arching the low back as the arms pass overhead', 'Brace the core, ribs down; shorten the overhead part.'], ['Bending the elbows more and more', 'Keep the same soft bend all the way round.'], ['Using heavy dumbbells', 'Go light: the long arms load the shoulders hard at the sides and overhead.']],
  kin: [['Bench angle', 'Low incline back pad (clinical opinion)'], ['Shoulder abduction', 'From beside the hips to overhead, about 160-170 degrees (clinical opinion)'], ['Elbow flexion', 'Soft fixed bend, about 10-20 degrees (clinical opinion)'], ['Arm height', 'Arms about level with the bench, a little below the back plane at the sides (clinical opinion; Solstad 2020 measured the fly stretch range)', ['solstad2020']], ['Knee flexion', 'Feet planted (clinical opinion)'], ['Tempo', 'About 2.4 s each way (clinical opinion)']],
  sources: ['solstad2020'],
  safety: { cautions: ['Shoulder pain or instability: keep the arc smaller and the arms higher.', 'The dumbbell load is user-chosen: very light dumbbells.'], modify: ['Stop the arc at shoulder height (a T) if overhead hurts.'], regressions: ['No weight.', 'Half circle to shoulder height.'], progressions: ['Slower 3-4 s each way.', 'Pause 2 s at the sides.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 3.0, label: 'Half circle from the hips to overhead' }],
});
B.aroundWorld(meta, { angle: 30, tempo: ['Arms by the hips 0.6 s', '2.4 s out and overhead, 0.4 s pause, 2.4 s back, 0.6 s reset'] });
