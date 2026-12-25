// Seated Cuban Press on a Chair:
// sitting tall near the front of a chair, feet flat (planted), arms hanging with the knuckles forward. Three linked parts:
// (1) an upright row: elbows lift out to the sides to shoulder height, forearms hanging, elbows bent 90 degrees; (2) the
// upper arms turn out until the forearms point straight up (external rotation, palms forward); (3) press overhead. Then
// the same path in reverse. Key arm channel sets interpolate in joint space (the rotation sweeps the forearms forward
// through horizontal, as in the real move). Bilateral, no load (light dumbbells progress it).
const L = require('./lib');
const { r1 } = L;
const Y = require('./families/b7-19');

const ID = 'seated-cuban-press-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Cuban Press on a Chair', aliases: ['Chair Cuban press', 'Seated Cuban rotation press', 'No-equipment Cuban press'],
  ref: ['', '', 'Seated Cuban Press on a Chair', false],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Rotator cuff', 'Upper back'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Compound (shoulder abduction, external rotation and overhead press)', plane: 'Frontal',
  muscles: { target: ['lat_deltoid*', 'infraspinatus*'], synergist: ['ant_deltoid*', 'upper_traps*', 'serratus*', 'triceps*', 'pec*'], stabilizer: ['rhomboids_midtrap*', 'post_deltoid*', 'core'], lengthened: [] },
  notes: { lat_deltoid: 'Lifts the elbows out to the sides and presses overhead.', infraspinatus: 'Turns the forearms up (external rotation).', ant_deltoid: 'Helps press overhead.', upper_traps: 'Lifts and rotates the shoulder blades upward.', serratus: 'Rotates the shoulder blades upward overhead.', triceps: 'Straightens the elbows at the top.', pec: 'Upper chest fibres help raise the arms (catalog body part: chest).', rhomboids_midtrap: 'Steadies the shoulder blades.', post_deltoid: 'Helps turn the arm out.', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe in as you row and rotate, breathe out as you press; breathe in on the way back down.', 'About 1 s per part'],
  rx: ['2-3', '8-12', '1-1-1-1 per part', '2-3 times a week', 'Light dumbbells (1-3 kg), then slower rotations'],
  phases: [
    ['setup', 'Arms down', 0, 0.6, 'natural', 0.15, 'Sit tall near the front of the chair, feet flat, arms hanging, knuckles forward.'],
    ['row', 'Upright row', 0.6, 1.6, 'inhale', 0.6, 'Lift the elbows out to the sides to shoulder height, forearms hanging, elbows bent 90 degrees.'],
    ['rotate', 'Rotate up', 1.6, 2.6, 'hold', 0.8, 'Keep the elbows high and turn the forearms up until they point at the ceiling.'],
    ['press', 'Press', 2.6, 3.6, 'exhale', 1, 'Breathe out and press both hands overhead.'],
    ['return', 'Reverse', 3.6, 6.2, 'inhale', 0.5, 'Lower to 90/90, turn the forearms back down, then lower the arms.'],
    ['reset', 'Arms down', 6.2, 6.8, 'natural', 0.15, 'Stay tall; repeat.'],
  ],
  mistakes: [['Elbows dropping during the rotation', 'Keep the elbows at shoulder height while the forearms turn.'], ['Shrugging hard', 'Let the shoulder blades rotate but keep the neck long.'], ['Arching the low back overhead', 'Brace the trunk; ribs down.'], ['Rushing the rotation', 'Turn slowly; it is the hardest part for the rotator cuff.']],
  kin: [['Shoulder abduction', 'Upper arms to about shoulder height in the row, close to vertical in the press (clinical opinion)'], ['External rotation', 'About 180 degrees of forearm travel from pointing down to pointing up at 90 degrees of abduction (clinical opinion)', ['reinold2007']], ['Elbow flexion', 'About 90 degrees in the row and rotation, nearly straight overhead (clinical opinion)'], ['Tempo', 'About 1 s per part, slower on the way back (clinical opinion)']],
  sources: ['reinold2007'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder impingement or pain overhead: stop after the rotation and skip the press (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Row and rotate only', 'Smaller rotation'], regressions: ['Seated external shoulder rotation on chair'], progressions: ['Light dumbbells', 'Standing Cuban press'] },
  camera: 'front', planted: ['leg_r', 'leg_l'],
});
const DOWN = { sh: { plane: 10, elev: 10, axial: 0 }, el: 12, wr: { pron: 175 }, sc: { protract: 0, elevate: 0 } };
const ROW = { sh: { plane: 5, elev: 86, axial: 88 }, el: 90, wr: { pron: 92 }, sc: { protract: 0, elevate: 10 } };
const MID = { sh: { plane: 5, elev: 86, axial: 0 }, el: 90, wr: { pron: 92 }, sc: { protract: -4, elevate: 10 } };
const UP = { sh: { plane: 5, elev: 86, axial: -88 }, el: 90, wr: { pron: 92 }, sc: { protract: -6, elevate: 10 } };
const PRESS = { sh: { plane: 14, elev: 160, axial: -88 }, el: 14, wr: { pron: 92 }, sc: { protract: 4, elevate: 12 } };
const arms = { down: DOWN, row1: Y.lerpArm(DOWN, ROW, 0.5), row: ROW, mid: MID, up: UP, p1: Y.lerpArm(UP, PRESS, 0.5), press: PRESS, press2: { ...PRESS, sc: { ...PRESS.sc, elevate: 13 } } };
Y.seatedArms(meta, {
  arms,
  seq: [[0, 'down'], [0.6, 'down'], [1.1, 'row1'], [1.6, 'row'], [2.1, 'mid'], [2.6, 'up'], [3.1, 'p1'], [3.6, 'press'], [3.9, 'press2'], [4.5, 'p1'], [5.0, 'up'], [5.4, 'mid'], [5.8, 'row'], [6.2, 'row1'], [6.5, 'down'], [6.8, 'down']],
  kin: (set, W) => {
    set('Shoulder abduction', 'setup', `Arms down (upper arm ${Y.deg(Y.humFromDown(W('down')))} from vertical)`); set('Shoulder abduction', 'peak', `${Y.deg(Y.humFromDown(W('row')))} in the row, ${Y.deg(Y.humFromDown(W('press')))} overhead`);
    set('External rotation', 'setup', 'Forearms hanging down at 90/90'); set('External rotation', 'peak', `Forearms up: ${r1(ROW.sh.axial - UP.sh.axial)}° of rotation`);
    set('Elbow flexion', 'setup', Y.deg(Y.elbowAng(W('row')))); set('Elbow flexion', 'peak', `${Y.deg(Y.elbowAng(W('press')))} overhead`);
    set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1 s row, 1 s rotate, 1 s press, 0.3 s top, 2.3 s back down');
  },
});
