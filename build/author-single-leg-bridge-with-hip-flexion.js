// Single Leg Bridge with Hip Flexion:
// supine, both knees bent with the feet flat. As the right heel drives the hips up into a single-leg
// bridge, the left knee drives up toward the chest (hip flexion, knee bent about 90 degrees); at the top the right hip
// is extended while the left hip is flexed. Lower the hips and set the left foot back down each rep. Hands planted
// beside the hips. Authored on the right (working) leg. Bridge solve: b6-14 makeBridge; the driving leg leaves its
// contact at the start of the lift and blends from its planted channels to the knee drive.
const B = require('./families/b8-57');
const { L, H, X, r1, deg } = B;
const G = require('./families/gear-g3attach');

const meta = B.bm({
  id: 'single-leg-bridge-with-hip-flexion', name: 'Single Leg Bridge with Hip Flexion', url: '',
  aliases: ['Single-leg bridge with knee drive', 'Bridge with opposite hip flexion', 'Glute bridge knee drive'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension), single leg, with opposite hip flexion', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r', 'hip_flexors_l'], stabilizer: ['core', 'obliques*', 'spinal_extensors*'], lengthened: ['hip_flexors_r'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg (Lehecka 2017; Neto 2020).', hamstrings_r: 'Assist hip extension (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level on one leg (Distefano 2009).', hip_flexors_l: 'Drive the left knee up toward the chest (clinical opinion).', core: 'Holds the pelvis steady as the legs move in opposite directions (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).', hip_flexors_r: 'Stretched at the top of the bridge (clinical opinion).' },
  breathing: ['Exhale as the hips lift and the knee drives, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '8-12 per side', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'A 2 s hold at the top, then the planted foot on a step'],
  phases: [['setup', 'Lie back', 0, 0.8, 'natural', 0.2, 'Lie on your back, knees bent, feet flat, hands by the hips.'],
    ['up', 'Bridge and drive', 0.8, 2.0, 'exhale', 1, 'Press through the right heel and lift the hips while the left knee drives up toward the chest.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Right hip open, left knee up, pelvis level.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Lower the hips and bring the left foot back to the floor.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Both feet down; repeat, then switch legs.']],
  mistakes: [['Pelvis dropping on the driving side', 'Keep both hip bones level.'], ['Arching the low back as the knee comes up', 'Ribs down; lift the hips only to a straight line.'], ['Pushing through the toes', 'Drive through the heel.']],
  kin: [['Hip extension', 'Working hip extends to a straight knee-hip-shoulder line (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)'], ['Opposite hip flexion', 'Left hip flexes to about 90 degrees or more, knee bent (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the foot a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge march.'], progressions: ['Planted foot on a step.'] },
  planted: ['leg_r', 'arm_r', 'arm_l'],
});

const Bq = X.makeBridge({ kneeTop: 90 });
const DRIVE = { hip: { flex: 100, abd: 4, rot: 0 }, knee: { flex: 95 }, ankle: { dorsi: -5 } };
function poseAt(f) {
  const p = Bq.poseAt(f);
  if (f <= 0) return p;
  const g = B.ease(Math.min(1, f / 0.8));
  return B.setLeg(p, 'l', B.lerpCh(B.legCh(p, 'l'), DRIVE, g));
}
const { poses, keyframes } = G.rep(poseAt);
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip extension': [`Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying`, `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`],
    'Knee flexion': [deg(H.kneeOf(Wl, 'r')), deg(H.kneeOf(Wt, 'r'))],
    'Opposite hip flexion': ['Left foot flat on the floor', `Left hip ${DRIVE.hip.flex}°, knee ${DRIVE.knee.flex}°; foot ${Math.round(H.bottomOf(Wt, 'foot_l'))} cm up`],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 0.5 s squeeze, 1.8 s down'],
  },
  extra: (rep, ex) => { const m = B.freeFootMin(ex, 'l'); return [m < -0.3 && `free foot through the floor ${m}`]; },
});
