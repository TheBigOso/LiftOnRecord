// Glute Bridge One Leg on Floor (bent knee):
// supine on a mat, right knee bent about 90 degrees with the foot flat (planted leg contact), hands on
// the floor beside the hips (planted). The left leg is held up with the knee bent about 90 degrees and the thigh about
// vertical (hip at 90 degrees, shin level). Press through the right heel and lift the pelvis until the right knee, hip and
// shoulder line up, squeeze, and lower. Authored on the right (working) leg. Bridge solve: b6-14 makeBridge (as
// author-single-leg-hip-bridge-straight-leg.js); the lifted leg is FK with fixed hip and knee angles.
const F = require('./families/b7-29');
const { L, r1, H, X } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'glute-bridge-one-leg-on-floor-bent-knee', name: 'Glute Bridge One Leg on Floor (bent knee)', url: '',
  aliases: ['Single-leg glute bridge, bent knee up', 'One-leg bridge with the free knee held up', 'Tabletop-leg single-leg bridge'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension), single leg', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r'], stabilizer: ['spinal_extensors*', 'core', 'obliques*', 'hip_flexors_l'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg; single-leg bridges rank high for gluteus maximus (Lehecka 2017; Neto 2020).', hamstrings_r: 'Assist hip extension (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level on one leg (Distefano 2009).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).', core: 'Stops the pelvis dropping on the unsupported side (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', hip_flexors_l: 'Hold the bent left leg up over the hip (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '8-12 per side', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'A 3 s squeeze at the top, then the foot on a step'],
  phases: [['setup', 'Lie back, one knee up', 0, 0.8, 'natural', 0.2, 'Lie on your back, right foot flat with the knee bent, left knee lifted over the hip and bent about 90 degrees, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Breathe out, press through the right heel and lift the hips until knee, hip and shoulder line up.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Squeeze the right glute; pelvis level, left knee stays bent and still.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Touch down lightly; repeat, then switch legs.']],
  mistakes: [['Pelvis dropping on the lifted-leg side', 'Keep both hip bones level; lift less if it tips.'], ['Arching the low back', 'Stop when knee, hip and shoulder are in line; ribs down.'], ['Pushing through the toes', 'Drive through the heel.'], ['Swinging the lifted knee to help', 'Hold the left knee still over the hip; only the hips move.']],
  kin: [['Hip extension', 'Lift until knee, hip and shoulder line up; single-leg bridges load the glutes and hamstrings strongly (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)'], ['Lifted leg', 'Knee bent about 90 degrees, thigh about vertical over the hip (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the foot a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge (both feet down).', 'Glute bridge march.'], progressions: ['Single leg hip bridge with the free leg straight.', 'Foot on a step.', '3 s squeeze at the top.'] },
  camera: 'side', planted: ['leg_r', 'arm_r', 'arm_l'], props: [F.MAT(0, 180, 70)],
});

const Bq = X.makeBridge({ kneeTop: 90 });
function poseAt(f) {
  return Bq.poseAt(f, { lift: { s: 'l', ch: { hip: { flex: +(process.env.HF ?? 90), abd: 4, rot: 0 }, knee: { flex: +(process.env.KF ?? 90) }, ankle: { dorsi: -10 } } } });
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
let footMin = 1e9;
const rep = F.CA.scan(ex, { footL: (W) => H.bottomOf(W, 'foot_l') });
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts), set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying (hip joint ${r1(Wl.hip_r.p[1])} cm up)`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Lifted leg', 'setup', `Hip ${poses.rest.ch.hip_l.flex}°, knee ${poses.rest.ch.knee_l.flex}° (thigh about vertical), foot ${Math.round(H.bottomOf(Wl, 'foot_l'))} cm up`); set('Lifted leg', 'peak', `Unchanged angles; foot ${Math.round(H.bottomOf(Wt, 'foot_l'))} cm up`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s squeeze, 1.8 s down');
F.finish(ex, rep, { measure: 'rootTravel', extra: [rep.footL[0] < 3 && 'lifted foot on the floor'] });
