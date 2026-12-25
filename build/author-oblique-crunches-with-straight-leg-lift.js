// Oblique Crunches with Straight Leg Lift:
// supine on a mat, both legs long on the floor, fingertips behind the head with the elbows wide. Lift the
// straight right leg toward vertical while curling up and turning the upper trunk so the left elbow reaches toward the
// right knee; lower the leg and the shoulders together, then repeat with the left leg and the right elbow. The resting
// leg stays long on the mat. Bilateral, alternating (the left rep is the mirror of the right). Built on b8-59 lieSeq.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/b8-59');

const m = H.meta({
  id: 'oblique-crunches-with-straight-leg-lift', name: 'Oblique Crunches with Straight Leg Lift', url: '',
  aliases: ['Cross crunch with straight leg raise', 'Single straight-leg oblique crunch', 'Elbow to straight-leg crunch'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Trunk flexion with rotation plus single-leg hip flexion', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['obliques*', 'core'], synergist: ['hip_flexors*', 'quads*'], stabilizer: ['adductors*'], lengthened: ['hamstrings*'] },
  notes: { obliques: 'Turn the curling trunk toward the lifted leg: twisting curl-ups load the obliques more than straight curl-ups (Escamilla 2006).', core: 'Curls the upper trunk and holds the pelvis steady (Escamilla 2006).', hip_flexors: 'Lift the straight leg; the resting leg stays long.', hamstrings: 'Lengthen in the lifted leg.' },
  breathing: ['Breathe out as the leg and trunk rise, breathe in as they lower.', 'About 1 s up, short squeeze, 1.2 s down per side'],
  rx: ['2-3', '8-12 per side', 'Controlled', '2-3 times a week', 'Slower lowering, then ankle weights'],
  phases: [['setup', 'Lying long', 0, 0.5, 'natural', 0.2, 'Lie on your back, legs long, fingertips behind the head, elbows wide.'],
    ['upR', 'Right leg up, twist', 0.5, 1.5, 'exhale', 1, 'Lift the straight right leg and curl up, left elbow toward the right knee.'],
    ['downR', 'Lower', 1.5, 2.8, 'inhale', 0.35, 'Lower the leg and the shoulders together.'],
    ['upL', 'Left leg up, twist', 2.8, 3.8, 'exhale', 1, 'Lift the straight left leg and curl up, right elbow toward the left knee.'],
    ['downL', 'Lower', 3.8, 5.1, 'inhale', 0.35, 'Lower the leg and the shoulders; keep alternating.']],
  mistakes: [['Bending the lifted knee', 'Keep the leg straight; lift only as high as the hamstrings allow.'], ['Pulling on the head', 'Turn from the ribs; the hands only cradle the head.'], ['Resting leg lifting', 'Keep the other leg long and heavy on the mat.']],
  kin: [['Lifted leg', 'Straight, to about 60-80 degrees (common coaching)', []], ['Trunk rotation', 'Upper trunk turns toward the lifted leg (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Neck strain: do not pull on the head.', 'Low back pain: bend the resting knee and plant the foot.'], modify: ['Bend the resting knee, foot planted.'], regressions: ['Twisting crunch with the feet planted.'], progressions: ['Ankle weights.', 'Pause at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.5, to: 1.5, label: 'Straight leg lifts' }],
  measure: 'hipFlexion',
});
const FLAT = H.flatLegFlex(3, -12, 0.6);
const legs = (fr) => ({ r: { flex: fr, abd: 0, knee: 3, ankle: -12 }, l: { flex: FLAT, abd: 0, knee: 3, ankle: -12 } });
const pr = H.lieSeq([
  ['lie', { curl: {}, neck: -6, floor: 0.3, legs: legs(FLAT) }],
  ['u1', { curl: { l5: 1, t12: 9, t6: 11 }, rot: 14, neck: 20, legs: legs(32) }],
  ['up', { curl: { l5: 3, t12: 19, t6: 18 }, rot: 30, lat: 4, neck: 28, elbowAnt: 3, elbowOut: 15, legs: legs(70) }],
  ['hold', { curl: { l5: 3.5, t12: 20, t6: 18.5 }, rot: 32, lat: 4, neck: 28, elbowAnt: 3, elbowOut: 15, legs: legs(72) }],
  ['d1', { curl: { l5: 0.5, t12: 5, t6: 6 }, rot: 8, neck: 10, legs: legs(30) }],
]);
const poses = { lie: pr.lie, u1: pr.u1, up: pr.up, hold: pr.hold, d1: pr.d1 };
for (const n of ['u1', 'up', 'hold', 'd1']) { const q = H.CB.mirror(pr[n]); delete q.__cost; poses[`${n}L`] = q; }
const keyframes = H.kfs([['lie', 0], ['lie', 0.5], ['u1', 0.9], ['up', 1.35], ['hold', 1.6], ['d1', 2.3], ['lie', 2.8], ['u1L', 3.2], ['upL', 3.65], ['holdL', 3.9], ['d1L', 4.6], ['lie', 5.1]]);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wt = L.fk(poses.hold), ek = V.len(V.sub(Wt.elbow_l.p, Wt.knee_r.p)), rot = poses.hold.ch.spine_l5.rot + poses.hold.ch.spine_t12.rot + poses.hold.ch.spine_t6.rot;
H.kin(ex, {
  'Lifted leg': ['Long on the mat', `Hip ≈${Math.round(poses.hold.ch.hip_r.flex)}°, knee straight`],
  'Trunk rotation': ['Square to the ceiling', `≈${Math.round(rot)}° turn with the curl; left elbow ${Math.round(ek)} cm from the right knee`],
  Tempo: ['Set 0.5 s', 'About 1 s up, 0.25 s squeeze, 1.2 s down per side'],
});
H.finish(ex, m, { pad: 4, extra: { flat: FLAT, elbowKnee: r1(ek) } });
