// Seated Open-up and Under Swing on a Chair:
// sitting tall near the front of a chair, feet flat (planted), arms long and reaching forward at shoulder
// height. The arms open wide out to the sides (palms forward, chest lifting, shoulder blades squeezing), swing back to the
// front, then swing down and in "under" until the hands meet low in front of the knees, and swing back up to the front.
// Elbows stay soft and nearly straight; key arm channel sets interpolate in joint space. Bilateral, no load (a gentle
// chest-opening and shoulder-control drill for chair programmes).
const L = require('./lib');
const { r1 } = L;
const Y = require('./families/b7-19');

const ID = 'seated-open-up-and-under-swing-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Open-up and Under Swing on a Chair', aliases: ['Chair open and under arm swing', 'Seated chest opener swing', 'Seated arm open and scoop'],
  ref: ['', '', 'Seated Open-up and Under Swing on a Chair', false],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Upper back'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder horizontal abduction / adduction and flexion / extension)', plane: 'Transverse',
  muscles: { target: ['pec*', 'post_deltoid*'], synergist: ['ant_deltoid*', 'rhomboids_midtrap*', 'lats*', 'lat_deltoid*'], stabilizer: ['serratus*', 'upper_traps*', 'core'], lengthened: ['pec*'] },
  notes: { pec: 'Brings the arms back in to the front and down across the body.', post_deltoid: 'Opens the arms out to the sides.', ant_deltoid: 'Holds the arms up in front.', rhomboids_midtrap: 'Squeezes the shoulder blades together as the arms open.', lats: 'Draws the long arms down for the under swing.', lat_deltoid: 'Holds the arms at shoulder height.', serratus: 'Moves the shoulder blades around the ribcage.', upper_traps: 'Supports the raised arms.', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe in as the arms open, breathe out as they swing down and under.', 'Smooth and continuous'],
  rx: ['2-3', '10-15 swings', 'Smooth, about 5 s per cycle', '3 times a week', 'Slower swings, then light wrist weights'],
  phases: [
    ['setup', 'Arms forward', 0, 0.5, 'natural', 0.25, 'Sit tall near the front of the chair, feet flat, arms long and reaching forward at shoulder height.'],
    ['open', 'Open up', 0.5, 1.5, 'inhale', 0.8, 'Breathe in and open the arms wide to the sides, palms forward, chest up.'],
    ['close', 'Back to front', 1.5, 2.4, 'natural', 0.55, 'Swing the arms back to the front at shoulder height.'],
    ['under', 'Swing under', 2.4, 3.4, 'exhale', 0.7, 'Breathe out and swing the arms down and in until the hands meet low in front of the knees.'],
    ['up', 'Swing up', 3.4, 4.5, 'inhale', 0.5, 'Swing the long arms back up to shoulder height in front.'],
    ['reset', 'Arms forward', 4.5, 5.0, 'natural', 0.25, 'Stay tall; repeat.'],
  ],
  mistakes: [['Arching the back as the arms open', 'Keep the ribs down; open from the shoulders.'], ['Bending the elbows a lot', 'Keep the arms long with soft elbows.'], ['Slumping on the under swing', 'Stay tall; only the arms go down.'], ['Shrugging', 'Shoulders down, neck long.']],
  kin: [['Horizontal abduction', 'From arms forward to wide at shoulder height, about 90-100 degrees (clinical opinion)'], ['Under swing', 'Arms from shoulder height down to about 45-50 degrees from vertical, hands meeting in front (clinical opinion)'], ['Elbow flexion', 'Soft, about 10-15 degrees (clinical opinion)'], ['Tempo', 'About 5 s per full cycle (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain: shorten the opening (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Smaller range', 'Slower swings'], regressions: ['Arms lower, smaller circle'], progressions: ['Light wrist weights', 'Seated pec dec on a chair'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});
const FRONT = { sh: { plane: 85, elev: 86, axial: 0 }, el: 10, wr: { pron: 0 }, sc: { protract: 6, elevate: 2 } };
const OPEN = { sh: { plane: -10, elev: 86, axial: 0 }, el: 10, wr: { pron: 0 }, sc: { protract: -10, elevate: 2 } };
const UNDER = { sh: { plane: 92, elev: 50, axial: 0 }, el: 12, wr: { pron: 40 }, sc: { protract: 10, elevate: 0 } };
const arms = { front: FRONT, o1: Y.lerpArm(FRONT, OPEN, 0.5), open: OPEN, open2: { ...OPEN, sh: { ...OPEN.sh, plane: -11 } }, u1: Y.lerpArm(FRONT, UNDER, 0.5), under: UNDER };
Y.seatedArms(meta, {
  arms,
  seq: [[0, 'front'], [0.5, 'front'], [1.0, 'o1'], [1.5, 'open'], [1.65, 'open2'], [2.05, 'o1'], [2.4, 'front'], [2.9, 'u1'], [3.4, 'under'], [3.95, 'u1'], [4.5, 'front'], [5.0, 'front']],
  kin: (set, W) => {
    set('Horizontal abduction', 'setup', `Arms forward (shoulder plane ${FRONT.sh.plane}°)`); set('Horizontal abduction', 'peak', `Wide: ${r1(FRONT.sh.plane - OPEN.sh.plane)}° of opening`);
    set('Under swing', 'setup', `Arms at shoulder height (${Y.deg(Y.humFromDown(W('front')))} from vertical)`); set('Under swing', 'peak', `${Y.deg(Y.humFromDown(W('under')))} from vertical, hands meeting in front of the knees`);
    set('Elbow flexion', 'setup', Y.deg(Y.elbowAng(W('front')))); set('Elbow flexion', 'peak', Y.deg(Y.elbowAng(W('under'))));
    set('Tempo', 'setup', '0.5 s'); set('Tempo', 'peak', '1 s open, 0.9 s back, 1 s under, 1.1 s up');
  },
});
