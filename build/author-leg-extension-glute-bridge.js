// Leg Extension Glute Bridge:
// supine glute bridge on both feet; at the top, holding the hips high and level, straighten the right knee until the leg
// is in line with the left thigh, hold, set the foot back down and lower. Authored on the right; the player mirrors it
// for the other side. Bridge solve: b6-14 makeBridge (as author-glute-bridge-march.js); the extending leg hands over to
// FK on an identical-looking key (fitted channels, contact weight 0).
const B = require('./families/b8-57');
const { L, H, X, r1, deg, keys } = B;

const meta = B.bm({
  id: 'leg-extension-glute-bridge', name: 'Leg Extension Glute Bridge', url: '',
  aliases: ['Glute bridge with leg extension', 'Bridge and knee extension', 'Glute bridge single-leg extension'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip extension) with an isometric single-leg hold', laterality: 'Unilateral (alternate sides)', side: 'right',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'glute_med*'], stabilizer: ['core', 'obliques*', 'quads_r', 'hip_flexors_r', 'spinal_extensors*'] },
  notes: { 'glute_max*': 'Extends the hips; the left side holds the bridge alone while the right leg is straight (Lehecka 2017).', 'hamstrings*': 'Assist hip extension (Lehecka 2017).', 'glute_med*': 'Keep the pelvis level when one foot leaves the floor (Distefano 2009).', core: 'Stops the pelvis dropping on the free side (clinical opinion).', 'obliques*': 'Resist pelvic rotation (clinical opinion).', quads_r: 'Straightens the right knee (clinical opinion).', hip_flexors_r: 'Holds the straight leg up in line (clinical opinion).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).' },
  breathing: ['Exhale up, breathe steadily during the leg extension, inhale down.', 'About 1.2 s up, 0.9 s extend, 0.5 s hold, 0.8 s back, 1.2 s down'],
  rx: ['2-3', '6-10 per side', '1-1-1-1 (up, extend, back, down)', '2-3 times a week', 'Longer holds with the leg straight, then single-leg bridges'],
  phases: [['setup', 'Lie back', 0, 0.8, 'natural', 0.2, 'Lie on your back, knees bent, feet flat hip width, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 0.8, 'Press through the heels and lift the hips until knees, hips and shoulders line up.'],
    ['extend', 'Extend the leg', 2.0, 2.9, 'natural', 1, 'Keep the hips high and straighten the right knee until the leg lines up with the left thigh.'],
    ['hold', 'Hold', 2.9, 3.4, 'hold', 1, 'Pelvis level; do not let the right hip drop.'],
    ['back', 'Foot down', 3.4, 4.2, 'natural', 0.8, 'Bend the knee and set the foot back down.'],
    ['down', 'Lower', 4.2, 5.4, 'inhale', 0.25, 'Breathe in and lower the hips.'],
    ['reset', 'Reset', 5.4, 6.0, 'natural', 0.2, 'Touch down; repeat, then switch legs.']],
  mistakes: [['Hips sagging when the leg straightens', 'Drive harder through the planted heel; lift the hips back up first.'], ['Pelvis tipping toward the free leg', 'Keep both hip bones level.'], ['Kicking the leg higher than the thigh', 'Straighten it in line with the other thigh.']],
  kin: [['Hip height', 'Knees, hips and shoulders in one line (clinical opinion)', ['lehecka2017']], ['Knee flexion', 'Planted knee about 90 degrees (clinical opinion)'], ['Extended leg', 'Straight, in line with the other thigh (clinical opinion)'], ['Tempo', 'Controlled, no hip drop (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Hamstring cramp: walk the feet a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge.', 'Glute bridge march.'], progressions: ['Single-leg glute bridge.'] },
  planted: ['arm_r', 'arm_l', 'leg_l'],
});

const Bq = X.makeBridge({ kneeTop: 90 });
const top = Bq.poseAt(1);
const T = top.ch.hip_l.flex;
const EXT = { hip: { flex: T, abd: 0, rot: 0 }, knee: { flex: 3 }, ankle: { dorsi: -20 } };
const fitted = B.legCh(top, 'r');
const ext = (f) => B.setLeg(top, 'r', B.lerpCh(fitted, EXT, f));
const poses = { lie: Bq.poseAt(0), u25: Bq.poseAt(0.25), u50: Bq.poseAt(0.5), u75: Bq.poseAt(0.75), top, rel: ext(0), e1: ext(0.2), e2: ext(0.55), e3: ext(0.85), ext: ext(1), extH: ext(1.0), touch: Bq.poseAt(0.03) };
poses.extH.ch.ankle_r.dorsi = -16;
const keyframes = keys([['lie', 0], ['lie', 0.8], ['u25', 1.15], ['u50', 1.45], ['u75', 1.75], ['top', 2.0], ['rel', 2.06], ['e1', 2.3], ['e2', 2.55], ['e3', 2.75], ['ext', 2.9], ['extH', 3.15], ['ext', 3.4], ['e3', 3.55], ['e2', 3.75], ['e1', 4.0], ['rel', 4.14], ['top', 4.2], ['u75', 4.5], ['u50', 4.8], ['u25', 5.1], ['touch', 5.4], ['lie', 5.7], ['lie', 6.0]]);
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(top, Bq.contacts), We = L.fk(poses.ext, Bq.contacts);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip height': [`Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor, lying`, `${r1(Wt.hip_r.p[1])} cm (line ${Math.round(Bq.lineAt(Wt))}°), held while the leg extends`],
    'Knee flexion': [deg(H.kneeOf(Wl, 'l')), `${deg(H.kneeOf(Wt, 'l'))} on the planted leg`],
    'Extended leg': ['Both feet planted', `Right knee ${EXT.knee.flex}°, hip ${Math.round(T)}° (in line with the left thigh); foot ${Math.round(H.bottomOf(We, 'foot_r'))} cm up`],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 0.9 s extend, 0.5 s hold, 0.8 s back, 1.2 s down'],
  },
  extra: (rep, ex) => { const m = B.freeFootMin(ex, 'r'); return [m < 0 && `free foot drags ${m}`]; },
});
