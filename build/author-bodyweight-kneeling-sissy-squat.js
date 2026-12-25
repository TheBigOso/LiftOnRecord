// Bodyweight Kneeling Sissy Squat: tall
// kneeling on a mat (knees hip width, toes tucked), arms reaching forward at shoulder height. Keeping one straight line
// from the knees through the hips to the head (hips extended, glutes squeezed), lean the whole body back by bending only at
// the knees until the thighs are about 35-40 degrees behind vertical, then pull back up to tall kneeling with the
// quadriceps. Body from b7-16 kneelBase (b5-misc tallKneel: both knees and tucked toes planted; body(a, hf) places the
// thighs `a` degrees from vertical with the knee joints fixed); hip flexion 0 throughout. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B16 = require('./families/b7-16');
const P = require('./families/b8-56');
const ID = 'bodyweight-kneeling-sissy-squat', BACK = +(process.env.BACK ?? 38);
const meta = P.meta({
  id: ID, name: 'Bodyweight Kneeling Sissy Squat', url: '',
  aliases: ['Kneeling lean-back', 'Reverse Nordic (partial range)', 'Kneeling quad lean'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (hip flexors)', 'Core'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (knee extension, closed chain, hips held extended)', laterality: 'Bilateral, symmetric', camera: 'side',
  muscles: { target: ['quads*'], synergist: ['hip_flexors*'], stabilizer: ['core', 'glute_max*', 'spinal_extensors*', 'ant_deltoid*'], lengthened: ['quads*', 'hip_flexors*'] },
  notes: { quads: 'Lower and raise the body about the knees, working while lengthened (rectus femoris crosses both the hip and the knee).', hip_flexors: 'Rectus femoris and iliopsoas resist the lean while the hips stay straight.', core: 'Keeps one straight line from the knees to the head.', glute_max: 'Holds the hips extended so the body does not fold.', spinal_extensors: 'Hold the trunk long.', ant_deltoid: 'Hold the arms forward.' },
  breathing: ['Breathe in as you lean back, breathe out as you come up.', 'About 2 s back, 1.5 s up'],
  rx: ['2-3', '6-12', '2-0.3-1.5-0', '2-3 times a week', 'Lean further back, then slower lowering (toward a full reverse Nordic)'],
  phases: [['setup', 'Tall kneeling', 0, 0.8, 'natural', 0.2, 'Kneel tall on a mat, knees hip width, toes tucked, arms forward at shoulder height; squeeze the glutes.'],
    ['lower', 'Lean back', 0.8, 2.8, 'inhale', 0.85, 'Lean back from the knees, keeping a straight line from the knees to the head.'],
    ['bottom', 'Hold', 2.8, 3.1, 'hold', 0.95, 'Pause where you can still hold the line; hips do not bend.'],
    ['rise', 'Come up', 3.1, 4.6, 'exhale', 0.8, 'Pull back up to tall kneeling with the thighs.'],
    ['reset', 'Tall kneeling', 4.6, 5.2, 'natural', 0.2, 'Reset; repeat.']],
  mistakes: [['Bending at the hips (sitting back to the heels)', 'Squeeze the glutes and keep the hips straight; lean only as far as you can hold the line.'], ['Arching the low back', 'Ribs down; brace the trunk.'], ['Dropping into the bottom', 'Lower slowly and stop short of where you lose control.'], ['Knees sliding apart', 'Keep the knees hip width.']],
  kin: [['Thigh angle', 'Lean back to about 30-45 degrees behind vertical, as far as the line can be held (clinical opinion)'], ['Knee flexion', 'Increases by the lean angle: from about 105-110 degrees in tall kneeling (shins on the floor, toes tucked) to about 145 degrees (clinical opinion)'], ['Hip flexion', 'About 0 degrees throughout (straight line, clinical opinion)'], ['Tempo', 'About 2 s back and 1.5 s up (clinical opinion)']],
  sources: [], measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: ['Knee pain: lean back less; use a thick mat under the knees.', 'Strong stretch on the front of the thighs: shorten the range.'], modify: ['Hold a band anchored in front for help.'], regressions: ['Smaller lean.', 'Hands on a bench in front for support.'], progressions: ['Deeper lean.', 'Full reverse Nordic.'] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 62] }],
});
const KB = B16.kneelBase();
const ARMS = { shoulder: { plane: 88, elev: 85, axial: 0 }, elbow: { flex: 6 }, wrist: { pron: 0, flex: 0, dev: 0 }, sc: { protract: 8, elevate: 2 } };
function at(f) {
  const e = f * f * (3 - 2 * f), p = KB.body(r1(-BACK * e), 0);
  for (const s of ['r', 'l']) for (const [j, v] of Object.entries(ARMS)) p.ch[`${j}_${s}`] = clone(v);
  const nk = r1(8 * e); p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.5) };
  return p;
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const poses = {}; FS.forEach((f, i) => { poses[`k${i}`] = at(f); }); poses.hold = at(1.015);
const kf = [['setup', 0, 'k0'], ['setup', 1, 'k0']];
FS.slice(1).forEach((f, i) => kf.push(['lower', f, `k${i + 1}`]));
kf.push(['bottom', 0.5, 'hold'], ['bottom', 1, 'k5']);
FS.slice(0, -1).reverse().forEach((f, i) => kf.push(['rise', (i + 1) / (FS.length - 1), `k${FS.length - 2 - i}`]));
kf.push(['reset', 1, 'k0']);
const keyframes = P.kfAt(meta, kf);
const ex = H.module_(meta, KB.contacts, poses, keyframes);
const rep = P.check(ex, { planted: ['leg_r', 'leg_l'] });
const W0 = L.fk(poses.k0, KB.contacts), Wb = L.fk(poses.k5, KB.contacts);
const thigh = (W) => Math.round(Math.atan2(W.hip_r.p[0] - W.knee_r.p[0], W.hip_r.p[1] - W.knee_r.p[1]) * 180 / Math.PI);
const set = H.setKin(ex);
set('Thigh angle', 'setup', `≈${thigh(W0)}° from vertical (tall kneeling)`); set('Thigh angle', 'peak', `≈${-thigh(Wb)}° behind vertical`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`);
set('Hip flexion', 'setup', `${poses.k0.ch.hip_r.flex}°`); set('Hip flexion', 'peak', `${poses.k5.ch.hip_r.flex}° (joint channel)`);
set('Tempo', 'setup', 'Tall kneeling 0.8 s'); set('Tempo', 'peak', '2 s back, 0.3 s hold, 1.5 s up, 0.6 s reset');
const pk = P.measureRange(ex, meta, { name: 'kneeFlexion', pad: 4 });
console.log(`Bodyweight Kneeling Sissy Squat: wrote ${L.write(ex)}\n  thigh ${thigh(W0)} -> ${thigh(Wb)}, knee ${r1(H.kneeOf(Wb, 'r'))}, hip ${poses.k5.ch.hip_r.flex}, slide ${rep.slide} floor ${rep.floor} peak ${pk}`);
P.gate(ID, rep.bad.filter((b) => !/^peak/.test(b)));
