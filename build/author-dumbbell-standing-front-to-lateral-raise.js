// Dumbbell Standing Front to Lateral Raise:
// standing tall, feet hip width (planted), knees soft, dumbbells in front of the thighs, palms facing the
// thighs. Both straight arms rise forward to shoulder height (palms down), sweep out to the sides at shoulder height
// (horizontal abduction, a T), lower slowly from the sides to the thighs, and come back in front of the thighs.
// Bilateral (right arm solved, left mirrored). Family b8-47.js raiseSeq (b7-14 chain / seqFrames / finish).
const L = require('./lib');
const X = require('./families/b8-47');
const B = require('./families/b7-14');
const ID = 'dumbbell-standing-front-to-lateral-raise';
const meta = X.derive({
  base: 'dumbbell-front-raise-shoulders-press-combo', id: ID, name: 'Dumbbell Standing Front to Lateral Raise', url: '',
  aliases: ['Front-to-lateral raise', 'Dumbbell front raise to T', 'Front raise to side sweep', 'Dumbbell front and lateral sweep'],
  bodyPart: 'Shoulders (anterior and middle deltoid)', secondaryBodyParts: ['Rear deltoid', 'Upper trapezius', 'Upper chest'], mechanics: 'Isolation (shoulder flexion, horizontal abduction, abduction)', plane: 'Multiplanar', difficulty: 'Intermediate',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l', 'pec_r', 'pec_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'obliques_r', 'obliques_l', 'core'] },
  act: { post_deltoid_r: [0.06, 0.5], post_deltoid_l: [0.06, 0.5] },
  notes: { post_deltoid_r: 'Back of the shoulder: sweeps the arm from the front out to the side (horizontal abduction).', post_deltoid_l: 'Back of the shoulder: sweeps the arm from the front out to the side (horizontal abduction).', triceps_r: undefined },
  breathing: { pattern: 'Breathe out on the raise, hold the breath lightly through the sweep, breathe in as the arms lower from the sides.', cadence: 'About 1.4 s raise, 1.2 s sweep, 1.8 s down' },
  phases: [['setup', 'Dumbbells at the thighs', 0.5, 'natural', 'Stand tall, feet hip width, knees soft, dumbbells in front of the thighs, palms facing the thighs.', 0.15],
    ['raise', 'Front raise', 1.4, 'exhale', 'Breathe out and raise both straight arms forward to shoulder height, palms down.', 0.7],
    ['sweep', 'Sweep to the sides', 1.2, 'hold', 'Keep the arms at shoulder height and sweep them out to the sides into a T.', 0.9],
    ['lower', 'Lower from the sides', 1.8, 'inhale', 'Breathe in and lower the arms slowly from the sides to the thighs.', 0.4],
    ['return', 'Back to the front', 0.6, 'natural', 'Bring the dumbbells back in front of the thighs and repeat.', 0.15]],
  mistakes: [['Dropping the arms during the sweep', 'Keep the dumbbells at shoulder height all the way out to the sides.'], ['Leaning back to start the raise', 'Ribs down, glutes braced, lighter dumbbells.'], ['Shrugging the shoulders', 'Shoulders down and away from the ears; stop at shoulder height.'], ['Bending the elbows more and more', 'Soft but fixed elbows throughout.']],
  dropKin: ['Shoulder flexion (raise)', 'Shoulder elevation (press)'],
  kin: { 'Shoulder flexion (front raise)': { norm: 'From about 15-20 degrees to about 85-90 degrees (clinical opinion; Coratella 2020).', sources: ['coratella2020'] }, 'Horizontal abduction (sweep)': { norm: 'From the front (about 80-90 degrees plane of elevation) out to about 20-30 degrees in front of the frontal plane at shoulder height (clinical opinion).', sources: [] }, 'Shoulder abduction (lower)': { norm: 'From about 85-90 degrees back to the side (clinical opinion; Coratella 2020).', sources: ['coratella2020'] } },
  prescription: { reps: '8-12', tempo: 'Raise 1.4 s, sweep 1.2 s, lower 1.8 s', load: 'Light dumbbells: the arms stay long at shoulder height for a long time' },
  safety: { modify: ['Shoulder pain: stop a little below shoulder height and sweep in the scapular plane only.'], regressions: ['Lighter dumbbells.', 'Front raises and lateral raises as separate sets.'], progressions: ['Pause 1 s in the T.', 'Slower 3 s lowering.'] },
  sources: ['coratella2020', 'campos2020'],
});
const S = X.raiseSeq(meta, [
  ['setup', [[80, 18]]],
  ['raise', [[82, 40], [84, 62], [86, 86]]],
  ['sweep', [[66, 87], [46, 87], [25, 86]]],
  ['lower', [[22, 65], [20, 42], [18, 18]]],
  ['return', [[50, 16], [80, 18]]],
]);
const { ex, poses } = S, ctc = S.base.contacts;
const W = (k) => L.fk(poses[k], ctc);
const hAb = (Wx) => { const u = L.V.sub(Wx.elbow_r.p, Wx.shoulder_r.p); return Math.atan2(u[0], u[2]) * 180 / Math.PI; };
B.kin(ex, {
  'Shoulder flexion (front raise)': [`${B.deg(B.humElev(W('k0')))} (dumbbells at the thighs)`, `${B.deg(B.humElev(W('k3')))} (hands at shoulder height)`],
  'Horizontal abduction (sweep)': [`Plane ${B.deg(hAb(W('k3')))} (arms in front)`, `Plane ${B.deg(hAb(W('k6')))} (arms out to the sides, elevation ${B.deg(B.humElev(W('k6')))})`],
  'Shoulder abduction (lower)': [`${B.deg(B.humElev(W('k6')))} at the sides`, `${B.deg(B.humElev(W('k9')))} at the bottom`],
  'Elbow flexion': [B.deg(B.elbowAng(W('k0'))), `${B.deg(B.elbowAng(W('k6')))} in the T`],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the thighs', 'Raise 1.4 s, sweep 1.2 s, lower 1.8 s, back to the front 0.6 s'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err: S.err } });
