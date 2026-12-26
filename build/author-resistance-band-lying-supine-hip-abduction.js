// Resistance Band Lying Supine Hip Abduction: lying on the
// back on a mat with both legs straight, toes up, arms resting on the floor, a mini band looped round both shins just
// above the ankles. Keeping the pelvis still and the kneecaps pointing up, both legs slide apart along the mat against
// the band (hip abduction), pause, and come back together slowly. Bilateral, symmetric. Gear: the gear-pack band loop
// (src/gear/attach.js); family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const GA = require('./families/gear-attach');

const ID = 'resistance-band-lying-supine-hip-abduction';
const meta = K.writeMeta({
  id: ID, name: 'Resistance Band Lying Supine Hip Abduction', url: '',
  aliases: ['Supine straight-leg band abduction', 'Lying banded leg slides apart', 'Mini-band supine hip abduction'],
  bodyPart: 'Hips (gluteus medius)', secondary: ['Hips (tensor fasciae latae, gluteus minimus)'], equipment: ['Mini band (loop)', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction)', plane: 'Frontal', noCable: true,
  muscles: { target: ['glute_med*'], synergist: ['glute_max*'], stabilizer: ['core', 'adductors*'], lengthened: ['adductors*'] },
  notes: { glute_med: 'Prime mover: hip abduction against the band with the legs straight (Selkowitz 2013 on gluteal exercises).', glute_max: 'Upper fibres help abduct the hip.', core: 'Keeps the pelvis and low back still.', adductors: 'Lengthen as the legs part; control the return.' },
  breathing: ['Breathe out as the legs part, breathe in as they close.', 'About 1 s out, short hold, 1.5 s back'],
  rx: ['2-3', '15-20', '1-0.5-1.5-0.5 (open-hold-close-pause, seconds)', '2-3 times a week', 'Thicker band, then reps'],
  phases: [
    ['setup', 'Legs straight, band set', 0.5, 'Lie on your back, legs straight and toes up, a mini band round the shins just above the ankles, arms on the floor.'],
    ['open', 'Slide the legs apart', 1.0, 'Breathe out and slide both legs apart along the mat against the band; kneecaps keep pointing up.'],
    ['hold', 'Hold apart', 0.5, 'Hold briefly, squeezing the sides of the hips.'],
    ['close', 'Close slowly', 1.5, 'Let the legs come back together slowly against the band.'],
    ['reset', 'Pause', 0.5, 'Short pause with a little tension in the band, then repeat.'],
  ],
  mistakes: [['Rocking the pelvis', 'Keep the low back and pelvis still on the mat.'], ['Turning the legs out', 'Keep the kneecaps and toes pointing up.'], ['Letting the band snap the legs together', 'Close slowly.'], ['Holding the breath', 'Breathe out as you open.']],
  kin: [['Hip abduction', 'About 20-30 degrees each leg (clinical opinion; Selkowitz 2013)', ['selkowitz2013']], ['Legs', 'Straight, toes up (clinical opinion)'], ['Band', 'Around both shins above the ankles (clinical opinion)'], ['Pelvis', 'Still on the mat (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['selkowitz2013'],
  safety: { cautions: ['Check the band for nicks before use.', 'Hip pain at the front of the joint: smaller range.'], modify: ['Smaller opening.'], regressions: ['No band.', 'Band above the knees (shorter lever).'], progressions: ['Thicker band.', 'Heels hovering just off the mat.'] },
  planted: [], still: ['pelvis'], measure: ['rootTravel', 0, 0], camera: 'top', cameraOver: { top: { yaw: 20, pitch: 60, label: 'Top' }, threeQuarter: { yaw: 50, pitch: 28, label: '3/4' } },
});

let base = L.POSES.supine({ kneeFlex: 0 }).pose;
base.ch.neck_c7 = { rot: 0, flex: 4 }; base.ch.head_c1 = { rot: 0, flex: 4 };
base = X.armsOnFloor(X.ground(base));
const ABD = 26;
const { keys } = X.keys({ N: 6, base: (f, k) => { const p = clone(base); for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: r1(2 + (ABD - 2) * k), rot: 0 }; p.ch[`ankle_${s}`] = { dorsi: 0 }; } return p; } });
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
let gap = [1e9, -1e9], heel = 1e9;
const W0 = L.fk(keys[0]);
const { ex, rep } = X.run(meta, [], keys, [X.mat(30, 0, [210, 0.6, 90]), band], { probe: (W) => { const b = GA.bandLoopAt(W, band); gap = [Math.min(gap[0], b.gap), Math.max(gap[1], b.gap)]; heel = Math.min(heel, X.H.bottomOf(W, 'foot_r')); } });
const Wb = L.fk(keys[keys.length - 1]);
K.fill(ex, {
  'Hip abduction': [`${X.deg(keys[0].ch.hip_r.abd)} (legs together)`, `${X.deg(keys[keys.length - 1].ch.hip_r.abd)} each leg, ankles ${Math.round(V.len(V.sub(Wb.ankle_r.p, Wb.ankle_l.p)))} cm apart`], Legs: ['Straight, toes up', 'Unchanged, heels on the mat'],
  Band: [`Round the shins above the ankles (${Math.round(gap[0])} cm apart)`, `Stretched to ${Math.round(gap[1])} cm`], Pelvis: ['On the mat', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  gap', gap.map(r1), 'heel', r1(heel));
