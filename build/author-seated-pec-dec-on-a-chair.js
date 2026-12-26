// Seated Pec Dec on a Chair: a
// no-equipment "pec deck" done sitting tall near the front of a chair, feet flat (planted). The upper arms are raised out
// to the sides at shoulder height, elbows bent 90 degrees with the forearms vertical and the palms facing forward (the
// pec-deck pad position). Squeezing the chest, both arms swing forward in the horizontal plane until the forearms and
// elbows meet in front of the face (shoulder blades protracting a little), pause, then open back out under control. Only
// the shoulder plane and the shoulder blades move; elbow angle, arm height and forearm rotation stay fixed. Bilateral.
const L = require('./lib');
const { r1 } = L;
const Y = require('./families/b7-19');

const ID = 'seated-pec-dec-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Pec Dec on a Chair', aliases: ['Chair pec deck', 'Seated elbow-up chest squeeze', 'No-equipment pec deck'],
  ref: ['', '', 'Seated Pec Dec on a Chair', false],
  bodyPart: 'Chest', secondary: ['Shoulders'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder horizontal adduction)', plane: 'Transverse',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['lat_deltoid*', 'upper_traps*', 'infraspinatus*', 'core'], lengthened: ['pec*'] },
  notes: { pec: 'Draws the upper arms together across the front of the body.', ant_deltoid: 'Helps bring the arms forward and holds them up.', serratus: 'Slides the shoulder blades forward as the elbows meet.', lat_deltoid: 'Holds the arms up at shoulder height.', upper_traps: 'Supports the raised arms.', infraspinatus: 'Holds the forearms upright (upper arm turned out).', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe out as the elbows come together, breathe in as the arms open.', 'About 1 s in, 1.5 s out'],
  rx: ['2-3', '12-20', '1-1-2-0', '3 times a week', 'Hold the squeeze longer, then add light dumbbells or a band'],
  phases: [
    ['setup', 'Arms open', 0, 0.6, 'inhale', 0.25, 'Sit tall near the front of the chair, feet flat. Raise the upper arms out to the sides at shoulder height, elbows bent 90 degrees, forearms vertical, palms forward.'],
    ['close', 'Swing in', 0.6, 1.8, 'exhale', 0.8, 'Breathe out and squeeze the chest to swing both arms forward until the forearms meet in front of the face.'],
    ['squeeze', 'Squeeze', 1.8, 2.3, 'hold', 1, 'Press the forearms and elbows together for a moment; elbows stay at shoulder height.'],
    ['open', 'Open', 2.3, 3.7, 'inhale', 0.5, 'Breathe in and open the arms back out to the sides under control.'],
    ['reset', 'Arms open', 3.7, 4.2, 'natural', 0.25, 'Chest up, shoulders down; repeat.'],
  ],
  mistakes: [['Elbows dropping as the arms close', 'Keep the elbows at shoulder height the whole time.'], ['Shrugging the shoulders up', 'Keep the shoulders down away from the ears.'], ['Slumping in the chair', 'Sit tall with the chest up.'], ['Rushing the opening', 'Open slowly; control is the work.']],
  kin: [['Shoulder horizontal adduction', 'From arms out to the sides to the forearms meeting in front, about 90-120 degrees of travel (clinical opinion)', ['welsch2005']], ['Elbow flexion', 'About 90 degrees, held (clinical opinion)'], ['Arm height', 'Upper arms at about shoulder height (clinical opinion)'], ['Tempo', 'About 1 s in, 0.5 s squeeze, 1.5 s out (clinical opinion)']],
  sources: ['welsch2005'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain with the arms raised: lower the elbows a little below shoulder height (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Lower the elbows slightly', 'Smaller range'], regressions: ['Arms lower, one arm at a time'], progressions: ['Light dumbbells', 'Band anchored behind'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});

const OPEN = { sh: { plane: 0, elev: 88, axial: -90 }, el: 90, wr: { pron: 90 }, sc: { protract: -6, elevate: 2 } };
const shut = (plane) => ({ sh: { plane, elev: 88, axial: -90 }, el: 90, wr: { pron: 90 }, sc: { protract: 14, elevate: 4 } });
// closing angle: the forearms just meet (gap between the two arms about 1 cm)
const base = Y.chairBase();
let lo = 80, hi = 140; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (Y.armGap(L.fk(Y.armSet(base.pose, shut(m)), base.contacts)) > 1) lo = m; else hi = m; }
const PLANE = r1(lo);
const arms = { open: OPEN, mid: Y.lerpArm(OPEN, shut(PLANE), 0.5), shut: shut(PLANE), shut2: shut(PLANE - 1) };
Y.seatedArms(meta, {
  arms, minGap: 0,
  seq: [[0, 'open'], [0.6, 'open'], [1.2, 'mid'], [1.8, 'shut'], [2.3, 'shut2'], [3.0, 'mid'], [3.7, 'open'], [4.2, 'open']],
  kin: (set, W) => {
    set('Shoulder horizontal', 'setup', `Upper arms straight out to the sides (shoulder plane 0°)`); set('Shoulder horizontal', 'peak', `Shoulder plane ${PLANE}°: forearms meet in front of the face (${PLANE}° of travel)`);
    set('Elbow', 'setup', Y.deg(Y.elbowAng(W('open')))); set('Elbow', 'peak', `${Y.deg(Y.elbowAng(W('shut')))} (held)`);
    set('Arm height', 'setup', `Elbows ${r1(W('open').elbow_r.p[1] - W('open').shoulder_r.p[1])} cm from shoulder height`); set('Arm height', 'peak', `Elbows ${r1(W('shut').elbow_r.p[1] - W('shut').shoulder_r.p[1])} cm from shoulder height`);
    set('Tempo', 'setup', '0.6 s open'); set('Tempo', 'peak', '1.2 s in, 0.5 s squeeze, 1.4 s out');
  },
});
