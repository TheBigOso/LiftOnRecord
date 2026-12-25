// Leg Raise Oblique Crunch:
// supine on a mat, legs straight and together just off the floor, fingertips behind the head with the elbows wide. Raise
// the straight legs to vertical, then curl up and turn the upper trunk so the left elbow travels toward the outside of
// the right knee (an oblique crunch with the legs up); lower the shoulders, lower the legs back to just off the floor, and
// repeat turning to the other side. Bilateral, alternating. Built on b8-59 lieSeq (core-b lie and cradle, rotation as in
// author-air-twisting-crunch.js).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/b8-59');

const m = H.meta({
  id: 'leg-raise-oblique-crunch', name: 'Leg Raise Oblique Crunch', url: '',
  aliases: ['Leg raise to twisting crunch', 'Lying leg raise with cross crunch', 'Legs-up oblique crunch combo'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Hip flexion (leg raise) then trunk flexion with rotation', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'hip_flexors*'], synergist: ['quads*'], stabilizer: ['adductors*'], lengthened: ['hamstrings*'] },
  notes: { core: 'Holds the pelvis down while the legs rise and curls the trunk at the top (Escamilla 2006).', obliques: 'Turn the upper trunk toward the raised legs: twisting curl-ups load the obliques more than straight curl-ups (Escamilla 2006).', hip_flexors: 'Lift the straight legs from the floor to vertical (Andersson 1997 for leg raises).' },
  breathing: ['Breathe out as the legs rise and as you twist up, breathe in as you lower.', 'About 1 s legs up, 1 s twist, 1 s down, 1 s legs down per side'],
  rx: ['2-3', '6-10 per side', 'Controlled', '2-3 times a week', 'Slower lowering of the legs, then ankle weights'],
  phases: [['setup', 'Legs low', 0, 0.6, 'natural', 0.25, 'Lie on your back, legs straight and together just off the floor, fingertips behind the head.'],
    ['legsR', 'Legs up', 0.6, 1.6, 'exhale', 0.7, 'Raise the straight legs to vertical, low back pressed to the mat.'],
    ['twistR', 'Twist to the right', 1.6, 2.6, 'exhale', 1, 'Curl up and turn the left elbow toward the outside of the right knee.'],
    ['downR', 'Lower', 2.6, 4.0, 'inhale', 0.5, 'Lower the shoulders, then lower the legs to just off the floor.'],
    ['legsL', 'Legs up', 4.0, 5.0, 'exhale', 0.7, 'Raise the straight legs to vertical again.'],
    ['twistL', 'Twist to the left', 5.0, 6.0, 'exhale', 1, 'Curl up and turn the right elbow toward the outside of the left knee.'],
    ['downL', 'Lower', 6.0, 7.4, 'inhale', 0.5, 'Lower the shoulders, then the legs; keep alternating.']],
  mistakes: [['Low back arching as the legs lower', 'Press the low back down; stop the legs higher if needed.'], ['Pulling on the head to twist', 'Turn from the ribs; the hands only cradle the head.'], ['Dropping the legs', 'Lower the legs over about a second.']],
  kin: [['Leg raise', 'Straight legs from just off the floor to vertical (Andersson 1997)', ['andersson1997']], ['Trunk rotation', 'Upper trunk turns toward the raised legs (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006', 'andersson1997'],
  safety: { cautions: ['Low back pain with the leg lowering: bend the knees or keep the legs higher.', 'Neck strain: do not pull on the head.'], modify: ['Bent-knee leg raise.'], regressions: ['Lying leg raise alone.', 'Twisting crunch with the feet planted.'], progressions: ['Ankle weights.', 'Pause in the twist.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.6, label: 'Legs to vertical' }],
  measure: 'hipFlexion',
});
const FLAT = H.flatLegFlex(3, -10, 2.5);
const lg = (f) => H.legsBoth(f, 3, { abd: -1, ankle: -10 });
const keysR = [
  ['low', { curl: {}, neck: -6, floor: 0.3, legs: lg(FLAT) }],
  ['l50', { curl: {}, neck: 0, floor: 0.3, legs: lg(45) }],
  ['vert', { curl: {}, neck: 4, floor: 0.3, legs: lg(84) }],
  ['tR1', { curl: { l5: 1, t12: 9, t6: 11 }, rot: 14, neck: 20, legs: lg(84) }],
  ['tR', { curl: { l5: 3, t12: 18, t6: 18 }, rot: 32, lat: 4, neck: 28, elbowAnt: 3, elbowOut: 15, legs: lg(84) }],
  ['tRh', { curl: { l5: 3.5, t12: 19, t6: 18.5 }, rot: 34, lat: 4, neck: 28, elbowAnt: 3, elbowOut: 15, legs: lg(85) }],
  ['dR', { curl: { l5: 0.5, t12: 4, t6: 5 }, rot: 8, neck: 10, legs: lg(84) }],
];
const pr = H.lieSeq(keysR);
const poses = { low: pr.low, l50: pr.l50, vert: pr.vert, tR1: pr.tR1, tR: pr.tR, tRh: pr.tRh, dR: pr.dR };
for (const n of ['tR1', 'tR', 'tRh', 'dR']) { const q = H.CB.mirror(pr[n]); delete q.__cost; poses[n.replace('R', 'L')] = q; }
const keyframes = H.kfs([['low', 0], ['low', 0.6], ['l50', 1.1], ['vert', 1.6], ['tR1', 2.0], ['tR', 2.4], ['tRh', 2.6], ['dR', 3.1], ['vert', 3.3], ['l50', 3.7], ['low', 4.0],
  ['l50', 4.5], ['vert', 5.0], ['tL1', 5.4], ['tL', 5.8], ['tLh', 6.0], ['dL', 6.5], ['vert', 6.7], ['l50', 7.1], ['low', 7.4]]);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wt = L.fk(poses.tRh), Wl = L.fk(poses.low);
const ek = V.len(V.sub(Wt.elbow_l.p, Wt.knee_r.p)), rot = poses.tRh.ch.spine_l5.rot + poses.tRh.ch.spine_t12.rot + poses.tRh.ch.spine_t6.rot;
H.kin(ex, {
  'Leg raise': [`Hips ≈${Math.round(FLAT)}° (heels ${r1(Math.min(H.CB.bottomOf(Wl, 'foot_r'), H.CB.bottomOf(Wl, 'calf_r')))} cm off the mat)`, `≈${Math.round(poses.vert.ch.hip_r.flex)}° (vertical)`],
  'Trunk rotation': ['Square to the ceiling', `≈${Math.round(rot)}° turn with the curl; left elbow ${Math.round(ek)} cm from the right knee`],
  Tempo: ['Set 0.6 s', '1 s legs up, 1 s twist, 1.4 s down per side; 7.4 s loop'],
});
H.finish(ex, m, { pad: 4, extra: { flat: FLAT, elbowKnee: r1(ek) } });
