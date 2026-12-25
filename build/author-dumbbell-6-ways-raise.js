// Dumbbell 6 Ways Raise:
// standing tall, feet hip width (planted), knees soft, dumbbells at the sides, palms in. (1) Lateral
// raise to a T at shoulder height, (2) bring the straight arms together in front at shoulder height, (3) raise them
// overhead, (4) lower them back to the front at shoulder height, (5) open them out to the T, (6) lower to the sides.
// Bilateral (right arm solved, left mirrored). Family b8-47.js raiseSeq (b7-14 chain / seqFrames / finish).
const L = require('./lib');
const X = require('./families/b8-47');
const B = require('./families/b7-14');
const ID = 'dumbbell-6-ways-raise';
const meta = X.derive({
  base: 'dumbbell-front-raise-shoulders-press-combo', id: ID, name: 'Dumbbell 6 Ways Raise', url: '',
  aliases: ['Six-way raise', 'Dumbbell 6-way shoulder raise', '6-way lateral raise', 'Six-way deltoid raise'],
  bodyPart: 'Shoulders (all three deltoid heads)', secondaryBodyParts: ['Upper trapezius', 'Serratus anterior', 'Upper chest'], mechanics: 'Isolation (shoulder abduction, horizontal adduction, flexion overhead and back)', plane: 'Multiplanar', difficulty: 'Intermediate',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l', 'pec_r', 'pec_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'obliques_r', 'obliques_l', 'core'] },
  act: { post_deltoid_r: [0.06, 0.45], post_deltoid_l: [0.06, 0.45] },
  notes: { post_deltoid_r: 'Back of the shoulder: opens the arms from the front back out to the T.', post_deltoid_l: 'Back of the shoulder: opens the arms from the front back out to the T.', pec_r: 'The upper (clavicular) fibres bring the arms together in front and help raise them overhead.', pec_l: 'The upper (clavicular) fibres bring the arms together in front and help raise them overhead.' },
  breathing: { pattern: 'Breathe out on the way up (to the T and overhead), breathe in on the way down; steady breathing in between.', cadence: 'About 1.2 s per segment, 1.4 s for the final lowering' },
  phases: [['setup', 'Dumbbells at the sides', 0.5, 'natural', 'Stand tall, feet hip width, knees soft, dumbbells at your sides, palms in.', 0.15],
    ['lateral', 'Raise to a T', 1.2, 'exhale', 'Breathe out and raise the straight arms out to the sides to shoulder height.', 0.7],
    ['front', 'Arms to the front', 1.0, 'natural', 'Keep them at shoulder height and bring the arms together in front of you.', 0.75],
    ['overhead', 'Raise overhead', 1.2, 'exhale', 'Raise the straight arms overhead, biceps by the ears.', 1],
    ['down', 'Back to the front', 1.0, 'inhale', 'Lower the arms back to shoulder height in front of you.', 0.7],
    ['open', 'Open to the T', 1.0, 'natural', 'Open the arms out to the sides at shoulder height.', 0.75],
    ['lower', 'Lower to the sides', 1.4, 'inhale', 'Breathe in and lower slowly to your sides; repeat.', 0.2]],
  mistakes: [['Letting the arms drift below shoulder height in the sweeps', 'Keep the dumbbells level with the shoulders while they travel front and back.'], ['Arching the back to get the arms overhead', 'Ribs down, glutes squeezed; lighter dumbbells.'], ['Shrugging throughout', 'Shoulders down at shoulder height; let the shoulder blades rise only overhead.'], ['Rushing the segments', 'Pause briefly at each corner of the pattern.']],
  dropKin: ['Shoulder flexion (raise)', 'Shoulder elevation (press)'],
  kin: { 'Shoulder abduction (T)': { norm: 'From the side to about 85-90 degrees (clinical opinion; Coratella 2020).', sources: ['coratella2020'] }, 'Horizontal adduction (to the front)': { norm: 'From about 20-30 degrees to about 85-90 degrees plane of elevation, at shoulder height (clinical opinion).', sources: [] }, 'Shoulder flexion (overhead)': { norm: 'From about 90 degrees to about 160-175 degrees (clinical opinion).', sources: [] } },
  prescription: { reps: '6-10 (each rep = the whole six-part pattern)', tempo: 'About 1.2 s per segment', load: 'Very light dumbbells: the arms stay long for the whole pattern' },
  safety: { cautions: ['Overhead discomfort: stop the overhead part and do a four-way pattern.'], modify: ['Shoulder pain overhead: raise only to shoulder height in front.'], regressions: ['No weight.', 'Lighter dumbbells.'], progressions: ['Pause 1 s at each corner.', 'Slower lowering.'] },
  sources: ['coratella2020', 'campos2020'],
});
const S = X.raiseSeq(meta, [
  ['setup', [[20, 14]]],
  ['lateral', [[22, 40], [24, 63], [25, 86]]],
  ['front', [[45, 87], [66, 87], [86, 87]]],
  ['overhead', [[86, 115], [86, 142], [86, 166]]],
  ['down', [[86, 142], [86, 115], [86, 87]]],
  ['open', [[66, 87], [45, 87], [25, 86]]],
  ['lower', [[24, 63], [22, 40], [20, 14]]],
], { guess: { plane: 20, elev: 14, axial: 0, flex: 12, pron: 90 } });
const { ex, poses } = S, ctc = S.base.contacts;
const W = (k) => L.fk(poses[k], ctc);
const pl = (Wx) => { const u = L.V.sub(Wx.elbow_r.p, Wx.shoulder_r.p); return Math.atan2(u[0], u[2]) * 180 / Math.PI; };
B.kin(ex, {
  'Shoulder abduction (T)': [`${B.deg(B.humElev(W('k0')))} (dumbbells at the sides)`, `${B.deg(B.humElev(W('k3')))} (plane ${B.deg(pl(W('k3')))})`],
  'Horizontal adduction (to the front)': [`Plane ${B.deg(pl(W('k3')))}`, `Plane ${B.deg(pl(W('k6')))} (arms in front at shoulder height)`],
  'Shoulder flexion (overhead)': [`${B.deg(B.humElev(W('k6')))}`, `${B.deg(B.humElev(W('k9')))} overhead`],
  'Elbow flexion': [B.deg(B.elbowAng(W('k0'))), `${B.deg(B.elbowAng(W('k9')))} overhead`],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the sides', 'About 1.0-1.2 s per segment, 1.4 s final lowering'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { maxErr: Math.max(...Object.values(S.err).map((e) => e.wrist + e.elbow)) } });
