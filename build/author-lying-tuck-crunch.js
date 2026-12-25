// Lying Tuck Crunch: supine on a
// mat, legs lifted into a tabletop (hips and knees about 90 degrees), fingertips behind the head with the elbows wide. In
// one move curl the head and shoulder blades off the mat while drawing the knees in toward the chest (a tuck: the trunk
// and knees meet over the belly), squeeze, then lower the shoulders and return the legs to the tabletop. The pelvis stays
// on the mat. Differs from cocoons (which start from a long hollow with the arms overhead) by the tabletop start and the
// hands-behind-the-head cradle. Built on b8-59 lieSeq (core-b lie and cradle). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/b8-59');

const m = H.meta({
  id: 'lying-tuck-crunch', name: 'Lying Tuck Crunch', url: '',
  aliases: ['Tabletop tuck crunch', 'Knee-tuck crunch', 'Lying knees-to-chest crunch'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Trunk flexion with hip flexion (tuck)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*'], stabilizer: ['quads*'] },
  notes: { core: 'Rectus abdominis curls the upper trunk while the pelvis is drawn toward the ribs (double-crunch pattern; Escamilla 2006).', hip_flexors: 'Hold the legs up and pull the knees in.', obliques: 'Assist the curl (Escamilla 2006).' },
  breathing: ['Breathe out as you tuck, breathe in as you open.', 'About 1 s in, short squeeze, 1.2 s out'],
  rx: ['2-3', '12-20', '1-1-2-0', '2-3 times a week', 'Slower opening, then extend the legs further between reps'],
  phases: [['setup', 'Tabletop', 0, 0.6, 'natural', 0.25, 'Lie on your back, legs in a tabletop, fingertips behind the head, elbows wide.'],
    ['in', 'Tuck', 0.6, 1.6, 'exhale', 0.95, 'Breathe out, curl the shoulders up and pull the knees toward the chest.'],
    ['hold', 'Squeeze', 1.6, 2.0, 'hold', 1, 'Squeeze; the trunk and knees meet over the belly.'],
    ['out', 'Open', 2.0, 3.2, 'inhale', 0.4, 'Lower the shoulders and return the legs to the tabletop with control.'],
    ['rest', 'Reset', 3.2, 3.8, 'natural', 0.25, 'Legs stay up; repeat.']],
  mistakes: [['Pulling on the head', 'Fingertips only touch the head.'], ['Swinging the legs', 'Draw the knees in slowly and stop at the tabletop on the way out.'], ['Low back arching on the way out', 'Keep the low back pressed to the mat.']],
  kin: [['Hip flexion', 'From about 90 degrees (tabletop) to 110-120 degrees in the tuck (clinical opinion)', []], ['Upper trunk curl', 'Shoulder blades off the mat (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Neck strain: keep the chin a fist from the chest.'], modify: ['Smaller tuck.'], regressions: ['Crunch with the feet planted.', 'Reverse crunch.'], progressions: ['Start from the legs extended (cocoons).', 'Ankle weights.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.6, label: 'Knees to the chest' }],
  measure: 'hipFlexion',
});
const poses = H.lieSeq([
  ['lie', { curl: {}, neck: -6, floor: 0.3, legs: H.legsBoth(90, 90, { ankle: -15 }) }],
  ['mid', { curl: { l5: 1, t12: 9, t6: 10 }, neck: 18, legs: H.legsBoth(104, 102, { ankle: -15 }) }],
  ['top', { curl: { l5: 2, t12: 20, t6: 19 }, neck: 30, legs: H.legsBoth(118, 115, { abd: 2, ankle: -15 }) }],
  ['topHold', { curl: { l5: 2.5, t12: 21, t6: 19.5 }, neck: 30, legs: H.legsBoth(120, 116, { abd: 2, ankle: -15 }) }],
  ['down', { curl: { l5: 0.5, t12: 6, t6: 7 }, neck: 14, legs: H.legsBoth(98, 96, { ankle: -15 }) }],
]);
const keyframes = H.kfs([['lie', 0], ['lie', 0.6], ['mid', 1.05], ['top', 1.6], ['topHold', 2.0], ['down', 2.8], ['lie', 3.2], ['lie', 3.8]]);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topHold);
const gap = V.len(V.sub(Wt.elbow_r.p, Wt.knee_r.p));
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.lie.ch.hip_r.flex)}° (tabletop)`, `≈${Math.round(poses.topHold.ch.hip_r.flex)}° in the tuck`],
  'Upper trunk curl': ['Upper back on the mat', `C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm; elbows ${Math.round(gap)} cm from the knees`],
  Tempo: ['Set 0.6 s', '1 s in, 0.4 s squeeze, 1.2 s out'],
});
H.finish(ex, m, { pad: 4, extra: { elbowKnee: r1(gap) } });
