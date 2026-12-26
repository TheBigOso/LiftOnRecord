// Dumbbell Cuban Press, version 2: standing, feet
// hip width, light dumbbells hanging in front of the thighs with the knuckles forward. Three linked parts: (1) upright
// row: the elbows lift out to the sides to shoulder height with the forearms hanging (90/90); (2) the upper arms turn out
// until the forearms point straight up (external rotation); (3) press overhead. Then the same path back down. Bilateral.
// Arm keys: the joint channels of author-seated-cuban-press-on-a-chair.js (the library's no-equipment chair version) on
// the standing base (b3-shoulders standing), with a dumbbell in each hand (b8-20.js standArms).
const B = require('./families/b8-20');
const { L } = B;
const { r1 } = L;
const Y = require('./families/b7-19');
const DOWN = { sh: { plane: 18, elev: 16, axial: 0 }, el: 18, wr: { pron: 175 }, sc: { protract: 0, elevate: 0 } };
const ROW = { sh: { plane: 5, elev: 86, axial: 88 }, el: 90, wr: { pron: 92 }, sc: { protract: 0, elevate: 10 } };
const MID = { sh: { plane: 5, elev: 86, axial: 0 }, el: 90, wr: { pron: 92 }, sc: { protract: -4, elevate: 10 } };
const UP = { sh: { plane: 5, elev: 86, axial: -88 }, el: 90, wr: { pron: 92 }, sc: { protract: -6, elevate: 10 } };
const PRESS = { sh: { plane: 14, elev: 160, axial: -88 }, el: 14, wr: { pron: 92 }, sc: { protract: 4, elevate: 12 } };
const arms = { down: DOWN, row1: Y.lerpArm(DOWN, ROW, 0.5), row: ROW, mid: MID, up: UP, p1: Y.lerpArm(UP, PRESS, 0.5), press: PRESS, press2: { ...PRESS, sc: { ...PRESS.sc, elevate: 13 } } };
const humFromDown = (W) => L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
B.standArms({
  id: 'dumbbell-cuban-press-version-2', name: 'Dumbbell Cuban Press (version 2)', url: '',
  aliases: ['Standing dumbbell Cuban press', 'Cuban rotation press', 'Upright row, rotate and press'],
  bodyPart: 'Shoulders (deltoids, rotator cuff)', secondary: ['Upper back (trapezius)', 'Upper arms (triceps)'], equipment: ['Dumbbell (two, light)'], difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder abduction, external rotation and overhead press)', plane: 'Frontal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['lat_deltoid*', 'infraspinatus*'], synergist: ['ant_deltoid*', 'upper_traps*', 'serratus*', 'triceps*'], stabilizer: ['core', 'rhomboids_midtrap*', 'forearm_flexors*'] },
  notes: { lat_deltoid: 'Lifts the elbows in the row and drives the press (Reinold 2007; Campos 2020).', infraspinatus: 'External rotation at 90 degrees of abduction turns the forearms up (Reinold 2007).',
    upper_traps: 'Rotates the shoulder blades up in the row and press (Ekstrom 2003).', serratus: 'Upward rotation overhead (Ludewig 2004).', triceps: 'Straightens the elbows in the press (clinical opinion).' },
  breathing: ['Breathe in as you row and rotate, out as you press; in on the way back down.', 'About 1 s per part'],
  rx: ['2-3', '8-12', '1-1-1-1 per part', '2 times a week', 'Very light dumbbells (1-5 kg); slower rotations before more load.'],
  phases: [['setup', 'Arms down', 0, 0.6, 'natural', 0.15, 'Stand tall, feet hip width, light dumbbells in front of the thighs, knuckles forward.'],
    ['row', 'Upright row', 0.6, 1.6, 'inhale', 0.6, 'Lift the elbows out to the sides to shoulder height, forearms hanging, elbows bent 90 degrees.'],
    ['rotate', 'Rotate up', 1.6, 2.6, 'hold', 0.8, 'Keep the elbows high and turn the forearms up until they point at the ceiling.'],
    ['press', 'Press', 2.6, 3.6, 'exhale', 1, 'Press both dumbbells overhead.'],
    ['return', 'Reverse', 3.6, 6.2, 'inhale', 0.5, 'Lower to 90/90, turn the forearms back down, then lower the arms.'],
    ['reset', 'Arms down', 6.2, 6.8, 'natural', 0.15, 'Stand tall; repeat.']],
  mistakes: [['Elbows dropping during the rotation', 'Keep the elbows at shoulder height while the forearms turn.'], ['Too heavy', 'The rotator cuff limits the load: use light dumbbells.'], ['Arching the low back overhead', 'Brace the trunk; ribs down.'], ['Rushing the rotation', 'Turn slowly, both ways.']],
  kin: [['Shoulder abduction', 'Upper arms to about shoulder height in the row, close to vertical in the press (clinical opinion)', []], ['External rotation', 'About 180 degrees of forearm travel at 90 degrees of abduction (Reinold 2007)', ['reinold2007']], ['Elbow flexion', 'About 90 degrees in the row and rotation, nearly straight overhead (clinical opinion)', []], ['Tempo', 'About 1 s per part, slower on the way back (clinical opinion)', []]],
  sources: ['reinold2007', 'campos2020', 'ekstrom2003', 'ludewig2004'],
  safety: { cautions: ['Shoulder pain or pinching overhead: stop after the rotation and skip the press.'], modify: ['Row and rotate only.'], regressions: ['Seated Cuban press on a chair (no load).'], progressions: ['Slower rotations.', 'Slightly heavier dumbbells.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 8, label: 'Front' }, threeQuarter: { yaw: 45, pitch: 12, label: '3/4' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
}, {
  arms,
  seq: [[0, 'down'], [0.6, 'down'], [1.1, 'row1'], [1.6, 'row'], [2.1, 'mid'], [2.6, 'up'], [3.1, 'p1'], [3.6, 'press'], [3.9, 'press2'], [4.5, 'p1'], [5.0, 'up'], [5.4, 'mid'], [5.8, 'row'], [6.2, 'row1'], [6.5, 'down'], [6.8, 'down']],
  kin: (W) => ({
    'Shoulder abduction': [`Arms down (upper arm ${B.dg(humFromDown(W('down')))} from vertical)`, `${B.dg(humFromDown(W('row')))} in the row, ${B.dg(humFromDown(W('press')))} overhead`],
    'External rotation': ['Forearms hanging down at 90/90', `Forearms up: ${r1(ROW.sh.axial - UP.sh.axial)}° of rotation`],
    'Elbow flexion': [`${B.dg(B.elbowAng(W('row')))} in the row`, `${B.dg(B.elbowAng(W('press')))} overhead`],
    Tempo: ['0.6 s', '1 s row, 1 s rotate, 1 s press, 0.3 s top, 2.3 s back down'],
  }),
});
