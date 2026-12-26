// Resistance Band Single Leg Bridge: lying on the back, a
// mini band just above both knees, right foot flat (planted leg contact), hands on the floor beside the hips (planted).
// The left leg is held straight, its thigh in line with the right thigh. Press through the right heel and lift the pelvis
// until the right knee, hip and shoulder line up, squeeze, lower, keeping the pelvis level and the knees pressed apart
// against the band. Authored on the right (working leg). Bridge solve from b6-14 makeBridge (as in
// author-glute-bridge-march.js); the lifted leg is FK, matched to the right thigh angle at every key.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');

const m = K.meta({ band: false,
  id: 'resistance-band-single-leg-bridge', name: 'Resistance Band Single Leg Bridge', url: '',
  aliases: ['Banded single-leg glute bridge', 'Mini band one-leg hip bridge', 'Single-leg bridge with knee band'], bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Core'],
  equipment: ['Resistance band (mini loop above the knees)', 'Mat'], mechanics: 'Isolation (hip extension), single leg', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r'], stabilizer: ['glute_med_l', 'spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l', 'hip_flexors_l', 'quads_l'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg; single-leg bridges rank high for gluteus maximus (Lehecka 2017; Neto 2020).', hamstrings_r: 'Assist hip extension (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level and pushes the knee out against the band (Distefano 2009).', glute_med_l: 'Presses the lifted leg out against the band (clinical opinion).', spinal_extensors_r: 'Hold the bridge (clinical opinion).', core: 'Stops the pelvis dropping on the unsupported side (clinical opinion).', obliques_r: 'Resist pelvic rotation (clinical opinion).', hip_flexors_l: 'Hold the straight left leg up (clinical opinion).', quads_l: 'Keep the left knee straight (clinical opinion).' },
  breathing: { pattern: 'Exhale as the hips lift, inhale as they lower.', cadence: 'About 1.2 s up, 0.5 s squeeze, 1.8 s down' },
  rx: { reps: '8-12 per side', tempo: '1-1-2-0', progression: 'Stronger band, or a 3 s squeeze at the top' },
  phases: [
    { id: 'setup', label: 'Lie back, one leg up', end: 0.8, cue: 'Band above the knees; right foot flat, left leg straight with the thighs level, hands by the hips.', w: 0.1 },
    { id: 'up', label: 'Bridge up', end: 2.0, breath: 'exhale', cue: 'Breathe out, press through the right heel and lift the hips until knee, hip and shoulder line up.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.5, cue: 'Squeeze the right glute; pelvis level, knees pressed out against the band.', w: 1 },
    { id: 'down', label: 'Lower', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower slowly, the left leg staying in line.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Touch down lightly; repeat, then switch legs.', w: 0.05 },
  ],
  mistakes: [['Pelvis dropping on the lifted-leg side', 'Keep both hip bones level; lift less if it tips.'], ['Arching the low back', 'Stop when knee, hip and shoulder are in line; ribs down.'], ['Knees caving in to the band', 'Press the knees apart against the band.'], ['Pushing through the toes', 'Drive through the heel.']],
  kin: [['Hip extension', 'Lift until knee, hip and shoulder line up; single-leg bridges load the glutes and hamstrings strongly (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)', []], ['Lifted leg', 'Straight, thigh in line with the working thigh (clinical opinion)', []], ['Band', 'Mini loop above both knees (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use.', 'Hamstring cramp: walk the foot a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge with band (both feet down).'], progressions: ['Stronger band.', 'Foot on a step.'] },
  act: { glute_max_r: [0.12, 0.85], hamstrings_r: [0.12, 0.55], glute_med_r: [0.15, 0.55], glute_med_l: [0.1, 0.35], spinal_extensors_r: [0.12, 0.4], spinal_extensors_l: [0.12, 0.4], core: [0.15, 0.35], obliques_r: [0.12, 0.3], obliques_l: [0.12, 0.3], hip_flexors_l: [0.2, 0.25], quads_l: [0.2, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.0, label: 'Hips lift' }],
  checks: { plantedContacts: ['leg_r', 'arm_r', 'arm_l'] },
});

const Bq = X.makeBridge({ kneeTop: 90 });
function poseAt(f) {
  const p0 = Bq.poseAt(f), hr = p0.ch.hip_r;
  return Bq.poseAt(f, { lift: { s: 'l', ch: { hip: { flex: r1(hr.flex), abd: 3, rot: 0 }, knee: { flex: 3 }, ankle: { dorsi: -25 } } } });
}
const { poses, keyframes } = G.rep(poseAt);
const touch = poseAt(0.03); poses.near = touch;
X.wrapPoses(poses);
const ex = H.module_(m, Bq.contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'knees', id: 'miniband' });
ex.props = ex.props.concat([band]);
const B = G.bandProbe(band); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'arm_r', 'arm_l'], probe: (W) => { B.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_l')); } });
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts), set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying (hip joint ${r1(Wl.hip_r.p[1])} cm up)`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Lifted leg', 'setup', `Straight, foot ${Math.round(H.bottomOf(Wl, 'foot_l'))} cm up`); set('Lifted leg', 'peak', `Thigh in line with the right thigh, foot ${Math.round(H.bottomOf(Wt, 'foot_l'))} cm up`);
set('Band', 'setup', `Above both knees (${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `${Math.round(B.gap[1])} cm apart; legs ${B.clear.toFixed(1)} cm clear inside the band`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s squeeze, 1.8 s down');
if (footMin < 0.5) { console.error('FAIL: lifted foot on the floor'); process.exitCode = 1; }
if (B.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
console.log(`Band Single Leg Bridge: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  ${JSON.stringify(rep)} footL ${footMin.toFixed(1)} band ${G.fmt(B.gap)} clear ${B.clear.toFixed(1)}`);
