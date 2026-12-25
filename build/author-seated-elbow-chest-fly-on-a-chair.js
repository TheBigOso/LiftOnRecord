// Seated Elbow Chest Fly on a Chair:
// sitting tall near the front of a chair, feet flat (planted). Hands are loosely fisted by the front of the
// shoulders with the elbows bent fully and lifted out to the sides at about shoulder height ("chicken wings"). Squeezing the
// chest, the elbows sweep forward in the horizontal plane until they meet in front of the chest, pause, then open back out
// wide with the shoulder blades squeezing. The hands stay by the shoulders; only the shoulder plane and the shoulder blades
// move. Differs from the chair pec dec (forearms vertical, palms forward). Bilateral, no load.
const L = require('./lib');
const { r1 } = L;
const Y = require('./families/b7-19');

const ID = 'seated-elbow-chest-fly-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Elbow Chest Fly on a Chair', aliases: ['Chair elbow fly', 'Seated elbow squeeze', 'Hands-to-shoulders chest fly'],
  ref: ['', '', 'Seated Elbow Chest Fly on a Chair', false],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Upper back'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder horizontal adduction / abduction)', plane: 'Transverse',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'serratus*', 'post_deltoid*', 'rhomboids_midtrap*'], stabilizer: ['lat_deltoid*', 'upper_traps*', 'core'], lengthened: ['pec*'] },
  notes: { pec: 'Draws the elbows together across the front of the body.', ant_deltoid: 'Brings the arms forward and holds them up.', serratus: 'Slides the shoulder blades forward as the elbows meet.', post_deltoid: 'Opens the elbows back out.', rhomboids_midtrap: 'Squeezes the shoulder blades together on the way out.', lat_deltoid: 'Holds the elbows at shoulder height.', upper_traps: 'Supports the raised arms.', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe out as the elbows come together, breathe in as they open.', 'About 1 s in, 1.5 s out'],
  rx: ['2-3', '12-20', '1-1-2-0', '3 times a week', 'Hold the squeeze longer, add light wrist weights'],
  phases: [
    ['setup', 'Elbows wide', 0, 0.6, 'inhale', 0.25, 'Sit tall near the front of the chair, feet flat. Hands by the front of the shoulders, elbows lifted out to the sides at shoulder height.'],
    ['close', 'Elbows in', 0.6, 1.7, 'exhale', 0.8, 'Breathe out and squeeze the chest to bring the elbows together in front of you.'],
    ['squeeze', 'Squeeze', 1.7, 2.2, 'hold', 1, 'Elbows touch in front of the chest; hands stay by the shoulders.'],
    ['open', 'Open wide', 2.2, 3.6, 'inhale', 0.55, 'Breathe in and open the elbows wide, squeezing the shoulder blades together.'],
    ['reset', 'Elbows wide', 3.6, 4.1, 'natural', 0.25, 'Chest up, shoulders down; repeat.'],
  ],
  mistakes: [['Elbows dropping', 'Keep the elbows at about shoulder height.'], ['Hands leaving the shoulders', 'Keep the hands parked by the shoulders; the elbows do the moving.'], ['Shrugging', 'Keep the shoulders away from the ears.'], ['Slumping', 'Sit tall with the chest up.']],
  kin: [['Shoulder horizontal adduction', 'From elbows wide (slightly behind the shoulder line) to elbows meeting in front, about 110-130 degrees of travel (clinical opinion)', ['welsch2005']], ['Elbow flexion', 'Fully bent, hands at the shoulders (clinical opinion)'], ['Arm height', 'Elbows near shoulder height (clinical opinion)'], ['Tempo', 'About 1 s in, 0.5 s squeeze, 1.5 s out (clinical opinion)']],
  sources: ['welsch2005'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain with the arms raised: keep the elbows a little lower (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Elbows lower', 'Smaller range'], regressions: ['One arm at a time'], progressions: ['Seated pec dec on a chair', 'Light wrist weights'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});
const arm = (plane, f) => ({ sh: { plane, elev: 85, axial: -75 }, el: 142, wr: { pron: 20, flex: 40 }, sc: { protract: r1(-8 + 20 * f), elevate: 3 } });
const base = Y.chairBase();
let lo = 60, hi = 130; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (Y.armGap(L.fk(Y.armSet(base.pose, arm(m, 1)), base.contacts)) > 1) lo = m; else hi = m; }
const P1 = r1(lo), P0 = -10;
const arms = { wide: arm(P0, 0), k1: arm(P0 + (P1 - P0) * 0.33, 0.33), k2: arm(P0 + (P1 - P0) * 0.66, 0.66), shut: arm(P1, 1), shut2: arm(P1 - 1, 1) };
Y.seatedArms(meta, {
  arms, seq: [[0, 'wide'], [0.6, 'wide'], [1.0, 'k1'], [1.35, 'k2'], [1.7, 'shut'], [2.2, 'shut2'], [2.7, 'k2'], [3.15, 'k1'], [3.6, 'wide'], [4.1, 'wide']],
  kin: (set, W) => {
    set('Shoulder horizontal', 'setup', `Elbows wide, ${-P0}° behind the shoulder line`); set('Shoulder horizontal', 'peak', `Elbows meet in front (shoulder plane ${P1}°, ${r1(P1 - P0)}° of travel)`);
    set('Elbow', 'setup', Y.deg(Y.elbowAng(W('wide')))); set('Elbow', 'peak', `${Y.deg(Y.elbowAng(W('shut')))} (held)`);
    set('Arm height', 'setup', `Elbows ${r1(W('wide').elbow_r.p[1] - W('wide').shoulder_r.p[1])} cm from shoulder height`); set('Arm height', 'peak', `Elbows ${r1(W('shut').elbow_r.p[1] - W('shut').shoulder_r.p[1])} cm from shoulder height`);
    set('Tempo', 'setup', '0.6 s wide'); set('Tempo', 'peak', '1.1 s in, 0.5 s squeeze, 1.4 s out');
  },
});
