// Seated Elbow Clap on a Chair:
// sitting tall near the front of a chair, feet flat (planted), hands behind the head with the elbows wide and the chest
// open. Keeping the hands behind the head, the elbows swing forward and in until they nearly touch in front of the face
// (the "clap"), pause, then open back out wide, squeezing the shoulder blades. Each key is an arm solve with the hand
// fixed behind the head and the elbow on an arc at shoulder-to-elbow distance (gear-bars.js armTo). Bilateral, no load.
const L = require('./lib');
const { V, r1 } = L;
const Y = require('./families/b7-19');

const ID = 'seated-elbow-clap-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Elbow Clap on a Chair', aliases: ['Chair elbow touch', 'Seated elbow-to-elbow', 'Hands-behind-head elbow squeeze'],
  ref: ['', '', 'Seated Elbow Clap on a Chair', false],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Upper back'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder horizontal adduction / abduction)', plane: 'Transverse',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'serratus*', 'post_deltoid*', 'rhomboids_midtrap*'], stabilizer: ['lat_deltoid*', 'upper_traps*', 'infraspinatus*', 'core'], lengthened: ['pec*'] },
  notes: { pec: 'Brings the elbows together in front of the face.', ant_deltoid: 'Brings the raised arms forward.', serratus: 'Slides the shoulder blades forward as the elbows meet.', post_deltoid: 'Opens the elbows back out.', rhomboids_midtrap: 'Squeezes the shoulder blades together as the elbows open.', lat_deltoid: 'Holds the arms up.', upper_traps: 'Supports the raised arms.', infraspinatus: 'Holds the upper arms turned out with the hands behind the head.', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe out as the elbows come together, breathe in as they open.', 'About 1 s in, 1.5 s out'],
  rx: ['2-3', '12-20', '1-1-2-0', '3 times a week', 'Slower opening with a longer squeeze of the shoulder blades'],
  phases: [
    ['setup', 'Elbows wide', 0, 0.6, 'inhale', 0.25, 'Sit tall near the front of the chair, feet flat. Hands behind the head, elbows wide, chest open.'],
    ['close', 'Elbows in', 0.6, 1.7, 'exhale', 0.8, 'Breathe out and swing the elbows forward until they nearly touch in front of the face.'],
    ['clap', 'Clap', 1.7, 2.1, 'hold', 1, 'Elbows together; do not pull the head forward with the hands.'],
    ['open', 'Open wide', 2.1, 3.5, 'inhale', 0.6, 'Breathe in and open the elbows wide, squeezing the shoulder blades together.'],
    ['reset', 'Elbows wide', 3.5, 4.0, 'natural', 0.25, 'Stay tall; repeat.'],
  ],
  mistakes: [['Pulling on the head', 'Rest the hands lightly behind the head; the neck stays long.'], ['Chin dropping to the chest', 'Keep the head level and eyes forward.'], ['Rounding forward', 'Sit tall; only the arms move.'], ['Elbows dropping', 'Keep the elbows high as they come in.']],
  kin: [['Shoulder horizontal adduction', 'From elbows wide to nearly touching in front of the face (clinical opinion)', ['welsch2005']], ['Hand position', 'Hands behind the head throughout (clinical opinion)'], ['Arm height', 'Elbows above shoulder height (clinical opinion)'], ['Tempo', 'About 1 s in, 0.4 s together, 1.4 s out (clinical opinion)']],
  sources: ['welsch2005'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Neck pain: keep the hands at the sides of the head rather than behind it (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Fingertips at the temples', 'Smaller range'], regressions: ['Seated elbow chest fly on a chair'], progressions: ['Hold the closed position 3 s'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});
const base = Y.chairBase();
const E0 = [-4, 6, 24], E1 = [12, 6, 2], GR = [-14, 24, -13], N = 6;
const arms = {}, err = [];
let g = null;
for (let i = 0; i <= N; i++) {
  const f = i / N, el = E0.map((v, k) => v + (E1[k] - v) * f), n = Math.hypot(...el);
  const r = Y.solveSpec(base.pose, { gripRel: GR, palm: [1, 0, -0.3], elbowRel: el.map((v) => v * 24.4 / n), wElbow: 1.2, sc: { protract: r1(-6 + 18 * f), elevate: 5 }, guess: g });
  g = r.guess; err.push(r.err); arms[`k${i}`] = r.spec;
}
arms.k7 = arms.k6;
const ease = (k) => { const f = k / N; return f * f * (3 - 2 * f); };
const inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (m * m * (3 - 2 * m) < y) a = m; else b = m; } return (a + b) / 2; };
const seq = [[0, 'k0'], [0.6, 'k0']];
for (let i = 1; i <= N; i++) seq.push([0.6 + 1.1 * inv(i / N), `k${i}`]);
seq.push([2.1, 'k7']);
for (let i = N - 1; i >= 0; i--) seq.push([2.1 + 1.4 * inv(1 - i / N), `k${i}`]);
seq.push([4.0, 'k0']);
void ease;
const { poses } = Y.seatedArms(meta, {
  arms, seq, minClear: -0.5,
  kin: (set, W) => {
    const sep = (w) => r1(2 * w.elbow_r.p[2]);
    set('Shoulder horizontal', 'setup', `Elbows wide, ${sep(W('k0'))} cm apart`); set('Shoulder horizontal', 'peak', `Elbows ${sep(W('k6'))} cm apart in front of the face`);
    set('Hand position', 'setup', 'Hands behind the head'); set('Hand position', 'peak', 'Unchanged (behind the head)');
    set('Arm height', 'setup', `Elbows ${r1(W('k0').elbow_r.p[1] - W('k0').shoulder_r.p[1])} cm above the shoulders`); set('Arm height', 'peak', `Elbows ${r1(W('k6').elbow_r.p[1] - W('k6').shoulder_r.p[1])} cm above the shoulders`);
    set('Tempo', 'setup', '0.6 s wide'); set('Tempo', 'peak', '1.1 s in, 0.4 s together, 1.4 s out');
  },
});
console.log('  grip err', Math.max(...err));
if (Math.max(...err) > 1) { console.error(`FAIL ${ID}: hands off the head target`); process.exitCode = 1; }
void V; void poses;
