// Wide Glute Bridge: supine on a
// mat, knees bent with the feet flat and wide (about 1.5 times hip width, toes turned out about 20 degrees, planted leg
// contacts), knees pointing out over the toes, hands on the floor beside the hips (planted). Drive through the heels and
// lift the pelvis until knees, hips and shoulders line up, squeeze, lower slowly. Bilateral. Bridge solve: b6-14
// makeBridge with a wide, turned-out stance and the knee poles pushed out.
const F = require('./families/b7-29');
const { L, r1, H, X } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'wide-glute-bridge', name: 'Wide Glute Bridge', url: '',
  aliases: ['Wide-stance glute bridge', 'Sumo glute bridge', 'Wide hip bridge'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings, adductors)', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'glute_med*', 'adductors*'], stabilizer: ['spinal_extensors*', 'core'] },
  notes: { 'glute_max*': 'Extend the hips; bridges are a staple gluteus maximus drill (Neto 2020; Contreras 2015 for the loaded hip thrust).', 'hamstrings*': 'Assist hip extension (clinical opinion).', 'glute_med*': 'Hold the knees out over the turned-out feet (clinical opinion; Distefano 2009 on bridge variations).', 'adductors*': 'The adductor magnus helps extend the hip in the wide stance (clinical opinion).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).', core: 'Keeps the ribs down and the low back neutral (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '12-15', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'A 3 s squeeze at the top, then a mini band above the knees or a weight on the hips'],
  phases: [['setup', 'Wide feet', 0, 0.8, 'natural', 0.2, 'Lie on your back, feet flat and wide with the toes turned out, knees over the toes, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Breathe out, drive through the heels and lift the hips until knees, hips and shoulders line up.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Squeeze the glutes; knees stay pushed out over the toes.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Touch down lightly and repeat.']],
  mistakes: [['Knees caving in', 'Push the knees out over the toes the whole rep.'], ['Arching the low back at the top', 'Stop when knees, hips and shoulders are in line; ribs down.'], ['Pushing through the toes', 'Drive through the heels.']],
  kin: [['Hip extension', 'Lift until knees, hips and shoulders line up (clinical opinion; bridge EMG, Neto 2020)', ['neto2020']], ['Stance', 'Feet about 1.5 times hip width, toes out about 15-25 degrees (clinical opinion)'], ['Knee flexion', 'About 90 degrees at the top (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['neto2020', 'contreras2015', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the feet a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.', 'Hip pinching: bring the feet a little narrower.'], regressions: ['Glute bridge (hip-width feet).'], progressions: ['Mini band above the knees.', 'Weight across the hips.', 'Single-leg bridge.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'], props: [F.MAT(0, 180, 80)],
});

const TOE = 20, ZF = 21;
const Bq = X.makeBridge({ kneeTop: 90, zFoot: ZF, footRot: (s) => H.footQ(0, s === 'r' ? -TOE : TOE), poles: { r: [0.15, 1, 0.55], l: [0.15, 1, -0.55] } });
const { poses, keyframes } = G.rep((f) => Bq.poseAt(f));
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { kneeW: (W) => W.knee_r.p[2] - W.knee_l.p[2] });
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts), set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying (hip joint ${r1(Wl.hip_r.p[1])} cm up)`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`);
set('Stance', 'setup', `Ankles ${2 * ZF} cm apart (hip joints ${r1(Wl.hip_r.p[2] - Wl.hip_l.p[2])} cm), toes out ${TOE}°`); set('Stance', 'peak', `Knees ${r1(Wt.knee_r.p[2] - Wt.knee_l.p[2])} cm apart, over the toes`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s squeeze, 1.8 s down');
F.finish(ex, rep);
