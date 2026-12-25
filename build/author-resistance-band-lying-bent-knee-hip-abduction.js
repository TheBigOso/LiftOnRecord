// Resistance Band Lying Bent Knee Hip Abduction: lying on
// the back on a mat, knees bent and feet flat about hip width apart, arms resting on the floor, a mini band looped round
// both thighs just above the knees. Keeping the feet and pelvis still, both knees open out against the band (each thigh
// turning out about the hip-to-ankle line, hip abduction with external rotation), pause, and close slowly. Bilateral,
// symmetric. Gear: the gear-pack band loop (src/gear/attach.js); family build/families/b8-34.js supineHook / kneesOpen.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const GA = require('./families/gear-attach');

const ID = 'resistance-band-lying-bent-knee-hip-abduction';
const meta = K.writeMeta({
  id: ID, name: 'Resistance Band Lying Bent Knee Hip Abduction', url: '',
  aliases: ['Supine banded knee opening', 'Hook-lying band hip abduction', 'Lying mini-band knee abduction'],
  bodyPart: 'Hips (gluteus medius)', secondary: ['Hips (deep external rotators, gluteus maximus)'], equipment: ['Mini band (loop)', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction and external rotation)', plane: 'Frontal', noCable: true,
  muscles: { target: ['glute_med*'], synergist: ['glute_max*'], stabilizer: ['core', 'adductors*'], lengthened: ['adductors*'] },
  notes: { glute_med: 'Prime mover: opens the knees against the band (hip abduction with the hips flexed; Selkowitz 2013 on gluteal exercises).', glute_max: 'Upper fibres help turn the thighs out.', core: 'Keeps the pelvis and low back still.', adductors: 'Lengthen as the knees open; control the return.' },
  breathing: ['Breathe out as the knees open, breathe in as they close.', 'About 1 s out, short hold, 1.5 s back'],
  rx: ['2-3', '15-20', '1-0.5-1.5-0.5 (open-hold-close-pause, seconds)', '2-3 times a week', 'Thicker band, then reps'],
  phases: [
    ['setup', 'Knees together, band set', 0.5, 'Lie on your back, knees bent, feet flat about hip width, a mini band round the thighs just above the knees, arms on the floor.'],
    ['open', 'Open the knees', 1.0, 'Breathe out and push both knees out against the band; feet and pelvis stay still.'],
    ['hold', 'Hold open', 0.5, 'Hold briefly, squeezing the sides of the hips.'],
    ['close', 'Close slowly', 1.5, 'Let the knees come back slowly against the band.'],
    ['reset', 'Pause', 0.5, 'Short pause with a little tension in the band, then repeat.'],
  ],
  mistakes: [['Rocking the pelvis', 'Keep the low back and pelvis still on the mat.'], ['Feet rolling far onto their edges', 'Keep the feet mostly flat.'], ['Letting the band snap the knees together', 'Close slowly.'], ['Holding the breath', 'Breathe out as you open.']],
  kin: [['Knee opening', 'Each knee opens about 30 degrees about the hip-to-ankle line (clinical opinion; Selkowitz 2013)', ['selkowitz2013']], ['Hips and knees', 'Hips about 60 degrees, knees about 90 degrees, feet flat (clinical opinion)'], ['Band', 'Around both thighs above the knees (clinical opinion)'], ['Pelvis', 'Still on the mat (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['selkowitz2013'],
  safety: { cautions: ['Check the band for nicks before use.', 'Hip pain at the front of the joint: smaller range.'], modify: ['Smaller opening.'], regressions: ['No band.', 'Lighter band.'], progressions: ['Thicker band.', 'Hold in a glute bridge.'] },
  planted: [], still: ['pelvis'], measure: ['hipFlexion', 0, 0], camera: 'front', cameraOver: { front: { yaw: 90, pitch: 40, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 28, label: '3/4' } },
});

const sh = X.supineHook();
const OPEN = 32;
const { keys } = X.keys({ N: 6, base: (f, k) => X.kneesOpen(sh.pose, sh.ankleR, OPEN * k) });
const band = GA.bandLoop({ where: 'knees', id: 'miniband' });
let feet = 0, gap = [1e9, -1e9];
const W0 = L.fk(keys[0]);
const { ex, rep } = X.run(meta, [], keys, [X.mat(10, 0), band], { probe: (W) => { feet = Math.max(feet, V.len(V.sub(W.ankle_r.p, W0.ankle_r.p)), V.len(V.sub(W.ankle_l.p, W0.ankle_l.p))); const b = GA.bandLoopAt(W, band); gap = [Math.min(gap[0], b.gap), Math.max(gap[1], b.gap)]; } });
if (feet > 1) X.fail(ID, `feet move ${feet.toFixed(2)} cm`);
const Wb = L.fk(keys[keys.length - 1]);
K.fill(ex, {
  'Knee opening': ['Knees about hip width', `Each knee opened ${OPEN}° (hip abd ${keys[keys.length - 1].ch.hip_r.abd}°, rot ${keys[keys.length - 1].ch.hip_r.rot}°)`], 'Hips and knees': [`Hips ${X.deg(keys[0].ch.hip_r.flex)}, knees ${X.deg(X.H.kneeOf(W0, 'r'))}`, `Feet still (moved ${feet.toFixed(1)} cm)`],
  Band: [`Round the thighs above the knees (${Math.round(gap[0])} cm apart)`, `Stretched to ${Math.round(gap[1])} cm`], Pelvis: ['On the mat', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  feet', feet.toFixed(2), 'gap', gap.map(r1), 'knee y', r1(Wb.knee_r.p[1]));
