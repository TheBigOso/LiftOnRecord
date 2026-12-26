// Bodyweight Lying Legs Curl: lying face down on a mat, arms resting overhead,
// legs long. Curl both heels toward the glutes together to about 110 degrees of knee flexion with the feet flexed, squeeze
// briefly, and lower them slowly until the feet are just off the mat. Hips stay pressed into the mat. Bilateral.
// Prone base from gear-g3attach.js (proneLie, armsOverhead), as author-band-lying-leg-curl.js without the band.
const M = require('./families/b7-32');
const { L, H } = M;
const { r1, clone } = L;
const G = require('./families/gear-g3attach');

const meta = M.meta({
  id: 'bodyweight-lying-legs-curl', name: 'Bodyweight Lying Legs Curl', url: '',
  aliases: ['Prone leg curl (no weight)', 'Lying hamstring curl, both legs'], bodyPart: 'Thighs (hamstrings)', secondary: ['Calves'], equipment: ['Body weight', 'Mat'],
  mechanics: 'Isolation (knee flexion)', side: 'bilateral', cam: 'side',
  muscles: { target: ['hamstrings_r', 'hamstrings_l'], synergist: ['calves_r', 'calves_l'], stabilizer: ['glute_max_r', 'glute_max_l', 'core'], lengthened: ['quads_r', 'quads_l'] },
  notes: { hamstrings: 'Flex both knees against the weight of the shanks (clinical opinion); with no load this is a low-intensity, endurance or rehab exercise.', calves: 'Gastrocnemius assists knee flexion (clinical opinion).', glute_max: 'Keeps the hips pressed into the mat.', core: 'Stops the low back arching.', quads: 'Lengthen as the heels near the glutes.' },
  breathing: { pattern: 'Exhale as the heels curl in, inhale as they lower.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s down' },
  rx: { reps: '15-25', tempo: '1-0.5-2-0', progression: 'Ankle weights, a mini band around the ankles, or one leg at a time' },
  phases: [
    { id: 'setup', label: 'Lie face down', end: 0.8, cue: 'Lie face down, arms resting overhead, legs long, feet just off the mat.', w: 0.1 },
    { id: 'curl', label: 'Curl the heels in', end: 2.0, breath: 'exhale', cue: 'Breathe out and curl both heels toward the glutes, feet flexed.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.5, cue: 'Squeeze the hamstrings; hips stay on the mat.', w: 1 },
    { id: 'lower', label: 'Lower with control', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower the legs slowly.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Stop just before the feet touch; repeat.', w: 0.1 },
  ],
  mistakes: [['Lifting the hips', 'Press the hip bones into the mat.'], ['Arching the low back', 'Brace the abs; only the knees move.'], ['Pointing the toes', 'Keep the feet flexed so the hamstrings lead.'], ['Dropping the legs', 'Lower over about 2 s.']],
  kin: [['Knee flexion', 'From near straight to about 100-120 degrees (clinical opinion)', []], ['Hips', 'Pelvis and thighs stay on the mat (clinical opinion)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Hamstring cramp: stop and stretch.'], modify: ['Low-back discomfort: a folded towel under the hips.'], regressions: ['One leg at a time.'], progressions: ['Ankle weights.', 'Band lying leg curl.', 'Lever lying leg curl.'] },
  act: { hamstrings: [0.08, 0.5], calves: [0.06, 0.25], glute_max: [0.08, 0.18], core: [0.08, 0.14] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Heels curl toward the glutes' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 120], label: 'Knee flexion about 100-120 degrees' }],
  checks: { stillJoints: ['pelvis'] },
});

const KTOP = 112;
const base = G.armsOverhead(G.proneLie());
const K0 = base.ch.knee_r.flex, A0 = base.ch.ankle_r.dorsi;
const LIFT = 0.12; // f = 0 is the feet just off the mat
function poseAt(f) {
  const p = clone(base), e = LIFT + (1 - LIFT) * f;
  for (const s of ['r', 'l']) { p.ch[`knee_${s}`] = { flex: r1(K0 + (KTOP - K0) * e) }; p.ch[`ankle_${s}`] = { dorsi: r1(A0 + (5 - A0) * Math.min(1, e / 0.6)) }; }
  return p;
}
const { poses, keyframes } = G.rep(poseAt);
const ex = M.module_(meta, [], poses, keyframes);
const mat = ex.props[0], W0 = L.fk(poses.rest); mat.center = [r1((W0.head_c1.p[0] + W0.ankle_r.p[0]) / 2 + 10), 0, 0];
let footMin = 1e9;
const rep = H.loopReport(ex, { probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); } });
const Wr = L.fk(poses.rest), Wt = L.fk(poses.top);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}° (feet just off the mat)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° both knees`);
set('Hips', 'setup', 'Pelvis and thighs on the mat'); set('Hips', 'peak', 'Unchanged (only the knees move)');
set('Tempo', 'setup', 'Lie 0.8 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s hold, 1.8 s down');
ex.checks.measure = { name: 'kneeFlexion', min: KTOP - 6, max: KTOP + 6 };
console.log(`Bodyweight Lying Legs Curl: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} feet ${footMin.toFixed(2)}`);
if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
if (footMin < 0.3) { console.error('FAIL: curling feet scuff the mat'); process.exitCode = 1; }
