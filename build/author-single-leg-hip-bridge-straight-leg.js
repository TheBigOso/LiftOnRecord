// Single Leg Hip Bridge (straight leg):
// supine on a mat, right knee bent about 90 degrees with the foot flat (planted leg contact), hands on
// the floor beside the hips (planted). The left leg is held straight with its thigh in line with the right thigh. Press
// through the right heel and lift the pelvis until the right knee, hip and shoulder line up, squeeze, and lower with the
// left leg staying in line. Authored on the right (working) leg. Bridge solve: b6-14 makeBridge (as
// author-glute-bridge-march.js); the lifted leg is FK, matched to the right thigh angle at every key.
const F = require('./families/b7-29');
const { L, r1, H, X } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'single-leg-hip-bridge-straight-leg', name: 'Single Leg Hip Bridge (straight leg)', url: '',
  aliases: ['Single-leg glute bridge', 'One-leg hip bridge, straight leg', 'Unilateral glute bridge'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension), single leg', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r'], stabilizer: ['spinal_extensors*', 'core', 'obliques*', 'hip_flexors_l', 'quads_l'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg; single-leg bridges rank high for gluteus maximus (Lehecka 2017; Neto 2020).', hamstrings_r: 'Assist hip extension (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level on one leg (Distefano 2009).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).', core: 'Stops the pelvis dropping on the unsupported side (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', hip_flexors_l: 'Hold the straight left leg up (clinical opinion).', quads_l: 'Keep the left knee straight (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '8-12 per side', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'A 3 s squeeze at the top, then the foot on a step'],
  phases: [['setup', 'Lie back, one leg up', 0, 0.8, 'natural', 0.2, 'Lie on your back, right foot flat with the knee bent, left leg straight with the thighs level, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Breathe out, press through the right heel and lift the hips until knee, hip and shoulder line up.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Squeeze the right glute; pelvis level, left leg long and in line.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Touch down lightly; repeat, then switch legs.']],
  mistakes: [['Pelvis dropping on the lifted-leg side', 'Keep both hip bones level; lift less if it tips.'], ['Arching the low back', 'Stop when knee, hip and shoulder are in line; ribs down.'], ['Pushing through the toes', 'Drive through the heel.']],
  kin: [['Hip extension', 'Lift until knee, hip and shoulder line up; single-leg bridges load the glutes and hamstrings strongly (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)'], ['Lifted leg', 'Straight, thigh in line with the working thigh (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the foot a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge (both feet down).', 'Glute bridge march.'], progressions: ['Foot on a step.', '3 s squeeze at the top.'] },
  camera: 'side', planted: ['leg_r', 'arm_r', 'arm_l'], props: [F.MAT(0, 180, 70)],
});

const Bq = X.makeBridge({ kneeTop: 90 });
function poseAt(f) {
  const p0 = Bq.poseAt(f), hr = p0.ch.hip_r;
  return Bq.poseAt(f, { lift: { s: 'l', ch: { hip: { flex: r1(hr.flex), abd: 3, rot: 0 }, knee: { flex: 3 }, ankle: { dorsi: -25 } } } });
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
let footMin = 1e9;
const rep = F.CA.scan(ex, { footL: (W) => H.bottomOf(W, 'foot_l') });
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts), set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying (hip joint ${r1(Wl.hip_r.p[1])} cm up)`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Lifted leg', 'setup', `Straight, foot ${Math.round(H.bottomOf(Wl, 'foot_l'))} cm up`); set('Lifted leg', 'peak', `Thigh in line with the right thigh, foot ${Math.round(H.bottomOf(Wt, 'foot_l'))} cm up`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s squeeze, 1.8 s down');
F.finish(ex, rep, { extra: [rep.footL[0] < 0.5 && 'lifted foot on the floor'] });
