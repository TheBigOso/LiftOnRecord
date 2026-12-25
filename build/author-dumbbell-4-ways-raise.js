// Dumbbell 4 Ways Raise: standing
// tall, feet hip width (planted), knees soft, dumbbells in front of the thighs. Four straight-arm raises in four
// directions, each from the thighs and back: (1) front raise to shoulder height, (2) diagonal raise (45 degrees between
// front and side), (3) lateral raise to the side, (4) front raise all the way overhead. Bilateral (right arm solved, left
// mirrored). Family b8-47.js raiseSeq (b7-14 chain / seqFrames / finish).
const L = require('./lib');
const X = require('./families/b8-47');
const B = require('./families/b7-14');
const ID = 'dumbbell-4-ways-raise';
const meta = X.derive({
  base: 'dumbbell-front-raise-shoulders-press-combo', id: ID, name: 'Dumbbell 4 Ways Raise', url: '',
  aliases: ['Four-way raise', 'Dumbbell 4-way shoulder raise', 'Front, diagonal, side and overhead raise', 'Four-direction deltoid raise'],
  bodyPart: 'Shoulders (anterior and middle deltoid)', secondaryBodyParts: ['Upper trapezius', 'Serratus anterior', 'Upper chest'], mechanics: 'Isolation (shoulder flexion, scapular-plane elevation, abduction)', plane: 'Multiplanar', difficulty: 'Intermediate',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l', 'pec_r', 'pec_l', 'infraspinatus_r', 'infraspinatus_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'obliques_r', 'obliques_l', 'core'] },
  act: { infraspinatus_r: [0.06, 0.35], infraspinatus_l: [0.06, 0.35] },
  notes: { infraspinatus_r: 'Rotator cuff: centres the shoulder joint as the arm rises in each direction.', infraspinatus_l: 'Rotator cuff: centres the shoulder joint as the arm rises in each direction.' },
  breathing: { pattern: 'Breathe out on each raise, breathe in as the arms lower.', cadence: 'About 1.1 s up and 1.3 s down for each direction' },
  phases: [['setup', 'Dumbbells at the thighs', 0.5, 'natural', 'Stand tall, feet hip width, knees soft, dumbbells in front of the thighs, palms facing the thighs.', 0.15],
    ['front', 'Front raise', 1.1, 'exhale', 'Breathe out and raise both straight arms forward to shoulder height.', 0.7],
    ['front-down', 'Lower', 1.2, 'inhale', 'Lower them to the thighs under control.', 0.2],
    ['diagonal', 'Diagonal raise', 1.1, 'exhale', 'Raise them on a diagonal, halfway between the front and the sides, to shoulder height.', 0.75],
    ['diagonal-down', 'Lower', 1.2, 'inhale', 'Lower them back to the thighs.', 0.2],
    ['lateral', 'Lateral raise', 1.1, 'exhale', 'Raise them out to the sides to shoulder height.', 0.8],
    ['lateral-down', 'Lower', 1.2, 'inhale', 'Lower them to your sides and bring them back in front of the thighs.', 0.2],
    ['overhead', 'Front raise overhead', 1.5, 'exhale', 'Raise both arms forward and all the way overhead.', 1],
    ['overhead-down', 'Lower', 1.6, 'inhale', 'Lower them slowly in front of you to the thighs; repeat the four directions.', 0.15]],
  mistakes: [['Swinging the dumbbells up', 'Lift with the shoulders; pause at the thighs before each direction.'], ['Leaning back on the overhead raise', 'Ribs down, glutes squeezed; lighter dumbbells.'], ['Shrugging on the lateral raise', 'Shoulders down and away from the ears; stop at shoulder height.'], ['Bending the elbows', 'Soft but fixed elbows.']],
  dropKin: ['Shoulder flexion (raise)', 'Shoulder elevation (press)'],
  kin: { 'Shoulder flexion (front raise)': { norm: 'From about 15-20 degrees to about 85-90 degrees (clinical opinion; Coratella 2020).', sources: ['coratella2020'] }, 'Diagonal raise': { norm: 'About 45 degrees plane of elevation, to shoulder height (clinical opinion).', sources: [] }, 'Shoulder abduction (lateral raise)': { norm: 'From the side to about 85-90 degrees (clinical opinion; Coratella 2020).', sources: ['coratella2020'] }, 'Shoulder flexion (overhead)': { norm: 'To about 160-175 degrees (clinical opinion).', sources: [] } },
  prescription: { reps: '6-10 (each rep = all four directions)', tempo: 'About 1.1 s up, 1.2 s down per direction', load: 'Light dumbbells: four raises per rep' },
  safety: { cautions: ['Overhead discomfort: replace the overhead raise with a second front raise.'], modify: ['Shoulder pain: stop each raise a little below shoulder height.'], regressions: ['No weight.', 'Lighter dumbbells.'], progressions: ['Pause 1 s at the top of each raise.', 'Slower lowering.'] },
  sources: ['coratella2020', 'campos2020'],
});
const S = X.raiseSeq(meta, [
  ['setup', [[80, 18]]],
  ['front', [[83, 45], [85, 68], [86, 88]]],
  ['front-down', [[85, 60], [82, 35], [80, 18]]],
  ['diagonal', [[60, 42], [50, 66], [45, 88]]],
  ['diagonal-down', [[48, 60], [55, 35], [62, 18]]],
  ['lateral', [[35, 40], [25, 64], [22, 87]]],
  ['lateral-down', [[22, 60], [22, 32], [45, 16], [80, 18]]],
  ['overhead', [[84, 55], [86, 95], [86, 132], [86, 164]]],
  ['overhead-down', [[86, 132], [86, 95], [84, 55], [80, 18]]],
], { guess: { plane: 80, elev: 18, axial: -40, flex: 12, pron: 120 } });
const { ex, poses } = S, ctc = S.base.contacts;
const W = (k) => L.fk(poses[k], ctc);
const pl = (Wx) => { const u = L.V.sub(Wx.elbow_r.p, Wx.shoulder_r.p); return Math.atan2(u[0], u[2]) * 180 / Math.PI; };
B.kin(ex, {
  'Shoulder flexion (front raise)': [`${B.deg(B.humElev(W('k0')))} (dumbbells at the thighs)`, `${B.deg(B.humElev(W('k3')))} (plane ${B.deg(pl(W('k3')))})`],
  'Diagonal raise': ['From the thighs', `${B.deg(B.humElev(W('k9')))} in plane ${B.deg(pl(W('k9')))}`],
  'Shoulder abduction (lateral raise)': ['From the sides', `${B.deg(B.humElev(W('k15')))} in plane ${B.deg(pl(W('k15')))}`],
  'Shoulder flexion (overhead)': ['From the thighs', `${B.deg(B.humElev(W('k23')))} overhead`],
  'Elbow flexion': [B.deg(B.elbowAng(W('k0'))), `${B.deg(B.elbowAng(W('k23')))} overhead`],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the thighs', 'About 1.1 s up, 1.2 s down per direction; 1.5 s up and 1.6 s down overhead'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { maxErr: Math.max(...Object.values(S.err).map((e) => e.wrist + e.elbow)) } });
