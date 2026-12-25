// Single Leg Glute Bridge with Knee to Chest:
// supine on a mat, right knee bent about 90 degrees with the foot flat (planted leg contact), the left
// knee pulled to the chest and hugged with both hands on the front of the shin. Holding the knee in (which keeps the
// pelvis from tilting forward and the low back from arching), press through the right heel and lift the hips, squeeze,
// lower. Authored on the right (working) leg. Bridge solve: b6-14 makeBridge; the hugged leg is FK, fixed to the pelvis;
// the arms are FK, fitted to the shin at every key.
const B = require('./families/b8-57');
const { L, H, X, r1, deg } = B;
const G = require('./families/gear-g3attach');

const meta = B.bm({
  id: 'single-leg-glute-bridge-with-knee-to-chest', name: 'Single Leg Glute Bridge with Knee to Chest', url: '',
  aliases: ['Single-leg bridge, knee hugged', 'Knee-hug single-leg glute bridge', 'One-leg hip bridge with knee to chest'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension), single leg', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r'], stabilizer: ['core', 'obliques*', 'hip_flexors_l', 'biceps*'], lengthened: ['hip_flexors_r'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg; single-leg bridges rank high for gluteus maximus (Lehecka 2017; Neto 2020).', hamstrings_r: 'Assist hip extension (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level on one leg (Distefano 2009).', core: 'Holds the pelvis steady (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', hip_flexors_l: 'Help hold the left knee in (clinical opinion).', 'biceps*': 'The arms hug the knee to the chest (clinical opinion).', hip_flexors_r: 'Stretched at the top of the bridge (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '8-12 per side', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'A 3 s squeeze at the top, then the foot on a step'],
  phases: [['setup', 'Lie back, hug one knee', 0, 0.8, 'natural', 0.2, 'Lie on your back, right foot flat with the knee bent, left knee hugged to the chest with both hands on the shin.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Breathe out, press through the right heel and lift the hips; keep the left knee pulled in.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Squeeze the right glute; pelvis level, low back flat.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Touch down lightly; repeat, then switch legs.']],
  mistakes: [['Letting the hugged knee drift away', 'Keep pulling it to the chest; it keeps the low back flat.'], ['Pelvis tipping to one side', 'Keep both hip bones level.'], ['Pushing through the toes', 'Drive through the heel.']],
  kin: [['Hip extension', 'The hugged knee limits how far the working hip extends, so the lift is smaller than a normal bridge (clinical opinion)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)'], ['Hugged leg', 'Left hip deeply flexed, knee to the chest (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the foot a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge (both feet down).'], progressions: ['Foot on a step.', '3 s squeeze at the top.'] },
  planted: ['leg_r'],
});

const Bq = X.makeBridge({ kneeTop: 90 });
const HUG = { hip: { flex: 118, abd: 8, rot: 0 }, knee: { flex: 128 }, ankle: { dorsi: -15 } };
// the hug limits hip extension: roll to 80 % of a normal bridge top
function poseAt(f) { return B.hugArms(Bq.poseAt(f * 0.8, { lift: { s: 'l', ch: HUG } }), Bq.contacts); }
const { poses, keyframes } = G.rep(poseAt);
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip extension': [`Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying`, `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`],
    'Knee flexion': [deg(H.kneeOf(Wl, 'r')), deg(H.kneeOf(Wt, 'r'))],
    'Hugged leg': [`Left hip ${HUG.hip.flex}°, knee ${HUG.knee.flex}° (hands on the shin)`, 'Unchanged, held to the chest'],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 0.5 s squeeze, 1.8 s down'],
  },
  extra: (rep, ex) => { const m = B.freeFootMin(ex, 'l'); return [m < 1 && `hugged foot near the floor ${m}`]; },
});
