// Lying Reverse Frog Crunch:
// supine on a mat, arms long by the sides with the palms down (planted), legs in a frog position (soles of the
// feet together, knees dropped out to the sides) lifted just off the mat. Draw the frog legs up toward the chest and keep
// going by curling the pelvis off the mat (a reverse crunch), pause, then roll the pelvis down and lower the feet until
// they hover just off the mat. Upper back, shoulders and head stay down (pelvis curl about a locked T6, b6-13 curler as
// author-hip-raise-bent-knee.js); frog hip angles from author-frog-crunch.js. Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b6-13');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'lying-reverse-frog-crunch', name: 'Lying Reverse Frog Crunch', url: '',
  aliases: ['Frog-leg reverse crunch', 'Butterfly reverse crunch', 'Reverse frog crunch'],
  bodyPart: 'Hips (hip flexors, lower abdominals)', secondary: ['Waist (abdominals)', 'Adductors (lengthened)'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Hip flexion with posterior pelvic tilt (reverse crunch), frog-leg position', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*'], stabilizer: ['glute_med*', 'lats*', 'triceps*'], lengthened: ['adductors*'] },
  notes: { core: 'Curls the pelvis off the mat at the top: the reverse-crunch curl brings in the lower abdominals (Clark 2003; Sarti 1996).', hip_flexors: 'Lift the frog legs toward the chest.', adductors: 'Lengthened by the knees-out frog position.', lats: 'The palms press into the mat to anchor the upper body.' },
  breathing: ['Breathe out as the knees and pelvis come up, breathe in as they lower.', 'About 1 s up, short pause, 2 s down'],
  rx: ['2-3', '10-15', '1-1-2-0', '2-3 times a week', 'Slower lowering, then a pause with the pelvis lifted'],
  phases: [['setup', 'Frog legs hovering', 0, 0.6, 'natural', 0.2, 'Lie on your back, arms by your sides, soles of the feet together and knees out, feet just off the mat.'],
    ['up', 'Knees up, pelvis curls', 0.6, 2.4, 'exhale', 1, 'Breathe out, draw the frog legs toward the chest and curl the pelvis off the mat.'],
    ['top', 'Squeeze', 2.4, 2.8, 'hold', 1, 'Pause with the tailbone off the mat; soles stay together.'],
    ['down', 'Lower', 2.8, 4.8, 'inhale', 0.35, 'Breathe in, roll the pelvis down and lower the feet until they hover.'],
    ['rest', 'Reset', 4.8, 5.4, 'natural', 0.2, 'Feet hover just off the mat; repeat.']],
  mistakes: [['Swinging the legs for momentum', 'Lift slowly; the pelvis curl is small.'], ['Pushing hard with the arms', 'Palms rest on the mat for balance only.'], ['Letting the soles come apart', 'Keep the soles pressed together and the knees out.']],
  kin: [['Hip flexion', 'From feet hovering to past vertical as the pelvis curls (clinical opinion)', []], ['Pelvis roll', 'The pelvis curls until the tailbone clears the mat (Clark 2003)', ['clark2003']], ['Upper back', 'Shoulders and head stay on the mat (clinical opinion)', []], ['Tempo', 'About 1 s up and 2 s down (clinical opinion)', []]],
  sources: ['clark2003', 'sarti1996'],
  safety: { cautions: ['Groin or hip discomfort in the frog position: bring the knees closer together.', 'Low back pain: keep the range small.'], modify: ['Knees less wide.'], regressions: ['Frog crunch (upper body).', 'Bent-knee hip raise.'], progressions: ['Pause 2 s with the pelvis up.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 2.4, label: 'Frog legs to the chest' }],
  planted: ['arm_r', 'arm_l'], measure: 'hipFlexion',
});
const B = C.lie({ kneeFlex: 0 });
const HC = C.handContacts();
const base = C.plantHands(B.pose, C.handTargets(B.pose, { abd: 12 }), HC);
const K = F.curler(base);
const ABD = 42, ROT = -40, KNEE = 118, DORSI = -26;
const frog = (p, flex, abd = ABD) => { const q = clone(p); q.ch.hip_r = { flex: r1(flex), abd, rot: ROT }; q.ch.knee_r = { flex: KNEE }; q.ch.ankle_r = { dorsi: DORSI }; return C.mirrorLeg(q); };
// lowest hip flexion that keeps the frog feet 2 cm off the mat
let lo = 0, hi = 90; for (let i = 0; i < 40; i++) { const f = (lo + hi) / 2; const W = L.fk(frog(K.curl(0), f), HC); if (Math.min(C.bottomOf(W, 'foot_r'), C.bottomOf(W, 'calf_r')) < 2) lo = f; else hi = f; }
const F0 = r1(hi + 1);
const CURL = 34;
const poses = {
  hover: frog(K.curl(0), F0), up1: frog(K.curl(0), F0 + (95 - F0) * 0.5), table: frog(K.curl(4), 95), c1: frog(K.curl(CURL * 0.5), 112),
  top: frog(K.curl(CURL), 128), topHold: frog(K.curl(CURL + 1), 129), d1: frog(K.curl(CURL * 0.55), 114), d2: frog(K.curl(CURL * 0.15), 98),
};
const keyframes = H.kfs([['hover', 0], ['hover', 0.6], ['up1', 1.1], ['table', 1.55], ['c1', 1.95], ['top', 2.4], ['topHold', 2.8], ['d1', 3.5], ['d2', 4.0], ['table', 4.2], ['up1', 4.5], ['hover', 4.8], ['hover', 5.4]]);
const ex = H.assemble(m, { contacts: HC, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const lift = (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']);
const Wh = L.fk(poses.hover, HC), Wt = L.fk(poses.topHold, HC);
const upper = (W) => W.spine_t6.p[1];
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.hover.ch.hip_r.flex)}° (frog feet hovering)`, `≈${Math.round(poses.topHold.ch.hip_r.flex)}° at the top`],
  'Pelvis roll': ['Pelvis resting', `≈${CURL}° posterior tilt; buttocks ${r1(lift(Wt))} cm off the mat`],
  'Upper back': ['On the mat', `Stays down (T6 moves ${r1(Math.abs(upper(Wt) - upper(Wh)))} cm)`],
  Tempo: ['Hover 0.6 s', '0.95 s knees up, 0.85 s pelvis up, 0.4 s pause, 2 s down'],
});
H.finish(ex, m, { pad: 5, extra: { F0, lift: r1(lift(Wt)), feetHover: r1(C.bottomOf(Wh, 'foot_r')) } });
