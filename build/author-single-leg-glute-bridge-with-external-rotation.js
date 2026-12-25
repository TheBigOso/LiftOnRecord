// Single Leg Glute Bridge with External Rotation:
// supine single-leg bridge on the right foot (planted leg contact) with the left leg held up in a
// tabletop (hip and knee about 90 degrees). Bridge up, then, keeping the pelvis high and level, turn the left knee out
// (hip abduction and external rotation, the sole turning toward the right leg), bring it back in and lower. Hands planted
// beside the hips. Authored on the right (working) leg. Bridge solve: b6-14 makeBridge; the free leg is FK.
const B = require('./families/b8-57');
const { L, H, X, r1, deg, keys } = B;

const meta = B.bm({
  id: 'single-leg-glute-bridge-with-external-rotation', name: 'Single Leg Glute Bridge with External Rotation', url: '',
  aliases: ['Single-leg bridge with knee opening', 'One-leg glute bridge, hip external rotation', 'Single-leg bridge with leg turn-out'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension), single leg, with free-hip rotation', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r'], stabilizer: ['core', 'obliques*', 'glute_med_l', 'hip_flexors_l', 'spinal_extensors*'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg (Lehecka 2017; Neto 2020).', hamstrings_r: 'Assist hip extension (Lehecka 2017).', glute_med_r: 'Keeps the pelvis level on one leg as the other knee opens (Distefano 2009).', core: 'Stops the pelvis rotating toward the opening leg (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', glute_med_l: 'Turns the free leg out with the deep rotators (clinical opinion).', hip_flexors_l: 'Hold the free leg up in the tabletop (clinical opinion).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).' },
  breathing: ['Exhale up, breathe steadily while the knee opens, inhale down.', 'About 1.2 s up, 0.8 s open, 0.8 s close, 1.4 s down'],
  rx: ['2-3', '8-10 per side', '1-1-1-1 (up, open, close, down)', '2-3 times a week', 'Pause 2 s with the knee open'],
  phases: [['setup', 'Lie back, one leg up', 0, 0.8, 'natural', 0.2, 'Lie on your back, right foot flat, left leg up with hip and knee bent about 90 degrees.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Press through the right heel and lift the hips until knee, hip and shoulder line up.'],
    ['open', 'Turn the knee out', 2.0, 2.8, 'natural', 1, 'Keep the hips high and level and turn the left knee out to the side.'],
    ['close', 'Bring it back', 2.8, 3.6, 'natural', 1, 'Bring the knee back over the hip.'],
    ['down', 'Lower', 3.6, 5.0, 'inhale', 0.25, 'Breathe in and lower slowly.'],
    ['reset', 'Reset', 5.0, 5.6, 'natural', 0.2, 'Touch down lightly; repeat, then switch legs.']],
  mistakes: [['Pelvis rolling with the knee', 'Only the leg turns; keep both hip bones level and facing the ceiling.'], ['Hips sagging while the knee opens', 'Keep driving through the planted heel.'], ['Arching the low back', 'Ribs down; stop the lift when knee, hip and shoulder line up.']],
  kin: [['Hip extension', 'Lift until knee, hip and shoulder line up (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'Working knee about 90 degrees at the top (clinical opinion)'], ['Free hip rotation', 'Knee turns out about 35 to 45 degrees (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hip pinch on the opening side: open the knee less.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge with a knee opening on both feet.'], progressions: ['Hold 2 s with the knee open.'] },
  planted: ['leg_r', 'arm_r', 'arm_l'],
});

const Bq = X.makeBridge({ kneeTop: 90 });
const IN = { hip: { flex: 88, abd: 4, rot: 0 }, knee: { flex: 90 }, ankle: { dorsi: -10 } };
const OUT = { hip: { flex: 84, abd: 40, rot: -32 }, knee: { flex: 90 }, ankle: { dorsi: -10 } };
const at = (f, o) => Bq.poseAt(f, { lift: { s: 'l', ch: B.lerpCh(IN, OUT, o) } });
const E = B.ease;
const poses = { lie: at(0, 0), u25: at(E(0.25), 0), u50: at(0.5, 0), u75: at(E(0.75), 0), top: at(1, 0), o1: at(1, 0.3), o2: at(1, 0.7), out: at(1, 1), outH: at(1.01, 1), touch: at(0.03, 0) };
const keyframes = keys([['lie', 0], ['lie', 0.8], ['u25', 1.1], ['u50', 1.4], ['u75', 1.7], ['top', 2.0], ['o1', 2.25], ['o2', 2.5], ['out', 2.7], ['outH', 2.8], ['out', 2.9], ['o2', 3.1], ['o1', 3.35], ['top', 3.6], ['u75', 3.95], ['u50', 4.3], ['u25', 4.65], ['touch', 5.0], ['lie', 5.3], ['lie', 5.6]]);
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip extension': [`Hip ≈${Math.round(poses.lie.ch.hip_r.flex)}° flexed, lying`, `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`],
    'Knee flexion': [deg(H.kneeOf(Wl, 'r')), deg(H.kneeOf(Wt, 'r'))],
    'Free hip rotation': [`Left leg in tabletop (hip ${IN.hip.flex}°, knee ${IN.knee.flex}°)`, `Knee out: abduction ${OUT.hip.abd}°, external rotation ${-OUT.hip.rot}°`],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 0.8 s open, 0.8 s close, 1.4 s down'],
  },
  extra: (rep, ex) => { const m = B.freeFootMin(ex, 'l'); return [m < 1 && `free foot near the floor ${m}`]; },
});
