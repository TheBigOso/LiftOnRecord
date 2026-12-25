// Glute Bridge Two Legs on Bench:
// lying on the back on the floor, both heels on top of a flat bench (feet elevated, about 40 cm, toes pulled up a little), knees
// bent, arms on the floor by the sides (planted). Drive through the heels and lift the pelvis until shoulders, hips and
// knees line up, squeeze, lower slowly. The b6-14 makeBridge solve (author-glute-bridge.js) with the ankles on the bench
// top (feet x chosen for a 90 degree knee at the top). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const D = require('./families/dumbbell');
const X = require('./families/b6-14');
const Bf = require('./families/b4-floorpush');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'glute-bridge-two-legs-on-bench', name: 'Glute Bridge Two Legs on Bench', url: '',
  aliases: ['Feet-elevated glute bridge', 'Bench glute bridge (feet up)', 'Elevated bridge'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Flat bench', 'Mat'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['glute_max_r', 'glute_max_l'], synergist: ['hamstrings_r', 'hamstrings_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l', 'adductors_r', 'adductors_l'], lengthened: ['hip_flexors_r', 'hip_flexors_l'] },
  notes: { glute_max_r: 'Drives the hips up (Lehecka 2017; Macadam 2019).', glute_max_l: 'Drives the hips up (Lehecka 2017; Macadam 2019).', hamstrings_r: 'Work more with the feet raised (clinical opinion).', hamstrings_l: 'Work more with the feet raised (clinical opinion).', core: 'Stops the ribs flaring and the low back arching.', spinal_extensors_r: 'Hold the top position.', spinal_extensors_l: 'Hold the top position.', glute_med_r: 'Keep the knees in line.', glute_med_l: 'Keep the knees in line.', adductors_r: 'Keep the knees from drifting apart.', adductors_l: 'Keep the knees from drifting apart.', hip_flexors_r: 'Lengthen at the top.', hip_flexors_l: 'Lengthen at the top.' },
  breathing: { pattern: 'Breathe out as the hips rise, breathe in as they lower.', cadence: 'About 1.5 s up, 1 s squeeze, 2 s down' },
  rx: { sets: '2-4', reps: '10-15', tempo: '1.5-1-2-0', progression: 'Single leg on the bench, then a weight on the hips' },
  phases: [
    { id: 'setup', label: 'Feet on the bench', end: 0.8, cue: 'Lie on the back, heels on a flat bench, knees bent, arms by the sides.', w: 0.1 },
    { id: 'up', label: 'Hips up', end: 2.3, breath: 'exhale', cue: 'Breathe out, press the heels into the bench and lift the hips until knees, hips and shoulders line up.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 3.3, cue: 'Squeeze the glutes; ribs down, no arching.', w: 1 },
    { id: 'down', label: 'Lower', end: 5.3, breath: 'inhale', cue: 'Breathe in and lower the hips slowly to the floor.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 6.0, cue: 'Touch down lightly and repeat.', w: 0.1 },
  ],
  mistakes: [['Arching the low back at the top', 'Stop when the body is in a straight line; ribs down.'], ['Pushing through the toes', 'Press through the heels.'], ['Hamstring cramp', 'Move the bench a little closer.'], ['Knees falling out', 'Keep the knees hip width.']],
  kin: [['Hip extension', 'Hips rise to neutral (knee-hip-shoulder line straight) (Lehecka 2017)', ['lehecka2017', 'macadam2019']], ['Knee flexion', 'About 90 degrees at the top (clinical opinion)', []], ['Hip height', 'Hips rise well above the floor (clinical opinion)', []], ['Tempo', 'Controlled up, squeeze, slow down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench that cannot slide.', 'Neck: keep the weight on the upper back, not the neck.'], modify: ['Lower step instead of a bench.'], regressions: ['Glute bridge with the feet on the floor.'], progressions: ['Glute single leg bridge from bench.', 'Weight on the hips.'] },
  act: { glute_max_r: [0.08, 0.62], glute_max_l: [0.08, 0.62], hamstrings_r: [0.06, 0.45], hamstrings_l: [0.06, 0.45], core: [0.1, 0.3], spinal_extensors_r: [0.08, 0.3], spinal_extensors_l: [0.08, 0.3], glute_med_r: [0.05, 0.22], glute_med_l: [0.05, 0.22], adductors_r: [0.05, 0.18], adductors_l: [0.05, 0.18] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.3, label: 'Hips rise' }],
  checks: { plantedContacts: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] },
});

const BH = 40, PITCH = +(process.env.PITCH || -30);
const qR = H.footQ(PITCH, 0), rot = (s) => (s === 'r' ? qR : L.Q.mirrorZ(qR));
const ankleY = (s) => { const A = [0, 20, s === 'r' ? 10 : -10]; return +(BH + 20 - Bf.footMin(A, rot(s), s) + 0.03).toFixed(2); }; // heel on the bench top
const Bq = X.makeBridge({ kneeTop: +(process.env.KT || 90), footRot: rot, ankleY });
const poses = { lie: Bq.poseAt(0), u25: Bq.poseAt(0.25), u50: Bq.poseAt(0.5), u75: Bq.poseAt(0.75), top: Bq.poseAt(1), squeeze: Bq.poseAt(1.02), d75: Bq.poseAt(0.75), d50: Bq.poseAt(0.5), d25: Bq.poseAt(0.25), touch: Bq.poseAt(0.03) };
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'u25' }, { t: 1.6, pose: 'u50' }, { t: 1.95, pose: 'u75' }, { t: 2.3, pose: 'top' }, { t: 2.8, pose: 'squeeze' }, { t: 3.3, pose: 'top' },
  { t: 3.8, pose: 'd75' }, { t: 4.3, pose: 'd50' }, { t: 4.8, pose: 'd25' }, { t: 5.3, pose: 'touch' }, { t: 5.6, pose: 'lie' }, { t: 6.0, pose: 'lie' }];
// bench under the feet: pad from 10 cm behind the ankles (toward the head) running away from the athlete
const bench = D.bench({ x: r1(Bq.AX + 18), seat: 56, height: BH, width: 30, angle: 0, back: 50, side: 1 }).prop;
const pad = { id: 'pad', center: [r1(Bq.AX + 18 - 28 + 53), BH - 6, 0], size: [106, 6, 30] };
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
C.finish({
  meta: m, contacts: Bq.contacts, poses, keyframes, props: [bench], planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'], measure: 'rootTravel', pad: 2, label: 'glute-bridge-two-legs-on-bench',
  boxes: [{ box: pad, skip: /^(hand|thumb|foot)_/ }], kin: (set) => {
    set('Hip extension', 'setup', `Hip ≈${Math.round(poses.lie.ch.hip_r.flex)}° flexion (lying)`); set('Hip extension', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°)`);
    set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top`);
    set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor; heels on a ${BH} cm bench`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm (+${r1(Wt.hip_r.p[1] - Wl.hip_r.p[1])} cm)`);
    set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.5 s up, 1.0 s squeeze, 2.0 s down, 0.7 s reset');
  },
});
console.log('  feet x', Bq.AX, 'roll', Bq.DP_TOP);
