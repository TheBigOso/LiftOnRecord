// Resistance Band Lying Hyperextension Abduction: lying
// face down on a mat, legs straight, arms resting on the floor by the sides, a mini band looped round both shins just
// above the ankles. Squeezing the glutes, both straight legs lift a little off the mat (hip extension) and open apart
// against the band (hip abduction) in one movement, pause, then close and lower slowly. Bilateral, symmetric. Prone body
// from build/families/b6-16.js proneLie; gear: the gear-pack band loop (src/gear/attach.js); family
// build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const GA = require('./families/gear-attach');

const ID = 'resistance-band-lying-hyperextension-abduction';
const meta = K.writeMeta({
  id: ID, name: 'Resistance Band Lying Hyperextension Abduction', url: '',
  aliases: ['Prone banded leg lift and abduction', 'Lying reverse hyper with band abduction', 'Prone mini-band hip extension and abduction'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Lower back (isometric)'], equipment: ['Mini band (loop)', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip extension with abduction)', plane: 'Frontal', noCable: true,
  muscles: { target: ['glute_max*', 'glute_med*'], synergist: ['hamstrings*'], stabilizer: ['spinal_extensors*', 'core'], lengthened: ['adductors*'] },
  notes: { glute_max: 'Prime mover: lifts the straight legs (hip extension) and helps open them (Selkowitz 2013 on gluteal exercises).', glute_med: 'Opens the legs against the band (hip abduction).', hamstrings: 'Help extend the hips.', spinal_extensors: 'Hold the low back steady as the legs lift.', core: 'Stops the low back arching.', adductors: 'Lengthen as the legs part; control the return.' },
  breathing: ['Breathe out as the legs lift and open, breathe in as they close and lower.', 'About 1 s out, short hold, 1.5 s back'],
  rx: ['2-3', '15-20', '1-0.5-1.5-0.5 (open-hold-close-pause, seconds)', '2-3 times a week', 'Thicker band, then reps'],
  phases: [
    ['setup', 'Face down, band set', 0.5, 'Lie face down, legs straight, a mini band round the shins just above the ankles, arms by the sides, forehead down.'],
    ['open', 'Lift and open', 1.0, 'Breathe out, squeeze the glutes and lift both legs a little while opening them against the band.'],
    ['hold', 'Hold', 0.5, 'Hold briefly with the legs up and apart.'],
    ['close', 'Close and lower', 1.5, 'Close and lower the legs slowly.'],
    ['reset', 'Pause', 0.5, 'Short pause with a little tension in the band, then repeat.'],
  ],
  mistakes: [['Arching the low back to lift higher', 'Lift only a few centimetres; the pelvis stays on the mat.'], ['Bending the knees', 'Keep the legs long.'], ['Letting the band snap the legs together', 'Close slowly.'], ['Holding the breath', 'Breathe out as you open.']],
  kin: [['Hip abduction', 'About 20 degrees each leg (clinical opinion; Selkowitz 2013)', ['selkowitz2013']], ['Hip extension', 'About 10-15 degrees, legs a few centimetres off the mat (clinical opinion)'], ['Band', 'Around both shins above the ankles (clinical opinion)'], ['Pelvis', 'Still on the mat (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['selkowitz2013'],
  safety: { cautions: ['Check the band for nicks before use.', 'Low back pain: lift less, or place a pillow under the hips.'], modify: ['Smaller lift.'], regressions: ['No band.', 'One leg at a time.'], progressions: ['Thicker band.', 'Longer hold at the top.'] },
  planted: [], still: ['pelvis'], measure: ['rootTravel', 0, 0], camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -130, pitch: 24, label: '3/4' }, top: { yaw: 20, pitch: 60, label: 'Top' } },
});

let base = require('./families/b6-16').proneLie();
base.ch.shoulder_r = { plane: 6, elev: 12, axial: 0 }; base.ch.elbow_r = { flex: 8 }; base.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; X.copyArm(base, 'r', 'l');
const EXT = 14, ABD = 20, H0 = clone(base.ch.hip_r);
const { keys } = X.keys({ N: 6, base: (f, k) => { const p = clone(base); for (const s of ['r', 'l']) p.ch[`hip_${s}`] = { flex: r1(H0.flex - (H0.flex + EXT) * k), abd: r1(H0.abd + (ABD - H0.abd) * k), rot: 0 }; return p; } });
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
let gap = [1e9, -1e9];
const { ex, rep } = X.run(meta, [], keys, [X.mat(-30, 0, [210, 0.6, 90]), band], { probe: (W) => { const b = GA.bandLoopAt(W, band); gap = [Math.min(gap[0], b.gap), Math.max(gap[1], b.gap)]; } });
const W0 = L.fk(keys[0]), Wb = L.fk(keys[keys.length - 1]);
K.fill(ex, {
  'Hip abduction': [`${X.deg(keys[0].ch.hip_r.abd)} (legs together)`, `${X.deg(keys[keys.length - 1].ch.hip_r.abd)} each leg`], 'Hip extension': ['Legs on the mat', `${X.deg(-keys[keys.length - 1].ch.hip_r.flex)} (joint channel), feet ${Math.round(X.H.bottomOf(Wb, 'foot_r'))} cm off the mat`],
  Band: [`Round the shins above the ankles (${Math.round(gap[0])} cm apart)`, `Stretched to ${Math.round(gap[1])} cm`], Pelvis: ['On the mat', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  gap', gap.map(r1));
