// Dumbbell Sumo Squat Front Raise: wide stance (ankle centres 60 cm, toes out
// 30 degrees), a light dumbbell in each hand hanging in front of the hips with a neutral grip (palms facing each other).
// Sumo squat to about parallel with the arms hanging straight down, stand, then raise both dumbbells straight forward to
// shoulder height (thumbs up, elbows soft) and lower them. Both feet planted. Bilateral.
// Squat from build/families/squat.js with the stance of author-dumbbell-sumo-squat.js; arms solved with the b7-15 armTo.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/squat');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-sumo-squat-front-raise', name: 'Dumbbell Sumo Squat Front Raise', url: '',
  aliases: ['Sumo squat to front raise', 'Plie squat front raise', 'Wide squat with front raise'],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (glutes)', 'Shoulders (front deltoid)', 'Core'], equipment: ['Dumbbell (two)'], difficulty: 'Beginner',
  mechanics: 'Compound (squat) plus isolation (front raise)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'adductors*', 'glute_max*', 'ant_deltoid*'], synergist: ['hamstrings*', 'glute_med*', 'calves*', 'lat_deltoid*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { quads: 'Knee extensors lower and drive the squat (clinical opinion).', adductors: 'The wide, turned-out stance loads the adductors (clinical opinion; Lorenzetti 2018).',
    glute_max: 'Hip extension out of the bottom (clinical opinion).', ant_deltoid: 'The front raise is mainly anterior deltoid work (Coratella 2020).', lat_deltoid: 'Assists the raise (Coratella 2020).' },
  breathing: ['Breathe in and brace as you squat, out as you stand; breathe out as you raise, in as you lower.', 'About 1.8 s down, 1.1 s up, 1.2 s raise, 1.4 s lower'],
  rx: ['3', '10-12', 'Squat 2-0-1, raise 1-0-1.5', '2-3 times a week', 'Heavier dumbbells for the squat are limited by the raise: progress reps first. The load is user-chosen.'],
  phases: [['setup', 'Wide stance, dumbbells in front', 0, 0.6, 'natural', 0.15, 'Feet wide, toes turned out, a dumbbell in each hand in front of the hips, palms facing each other.'],
    ['lower', 'Sumo squat down', 0.6, 2.4, 'inhale', 0.65, 'Breathe in, brace, push the knees out and sit straight down; the arms hang long.'],
    ['bottom', 'Bottom: thighs about parallel', 2.4, 2.7, 'hold', 0.7, 'Thighs about parallel, knees over the toes, chest up.'],
    ['rise', 'Stand up', 2.7, 3.8, 'exhale', 0.95, 'Push the floor apart and stand tall.'],
    ['raise', 'Front raise', 3.8, 5.0, 'exhale', 0.8, 'Raise both dumbbells straight forward to shoulder height, thumbs up, elbows soft.'],
    ['lowerArms', 'Lower the dumbbells', 5.0, 6.4, 'inhale', 0.45, 'Lower slowly back in front of the hips.'],
    ['reset', 'Reset', 6.4, 7.0, 'natural', 0.15, 'Stand tall and reset.']],
  mistakes: [['Leaning back to swing the dumbbells up', 'Stand still and ribs down; use lighter dumbbells.'], ['Raising above shoulder height', 'Stop with the hands level with the shoulders.'],
    ['Knees caving in the squat', 'Push the knees out over the toes.'], ['Shrugging during the raise', 'Keep the shoulders down and away from the ears.']],
  kin: [['Stance width', 'Wider than the shoulders, toes turned out (Lorenzetti 2018)', ['lorenzetti2018']], ['Knee flexion', 'About 90-110 degrees with the thighs near parallel (clinical opinion)', []],
    ['Shoulder flexion', 'To about shoulder height, about 90 degrees (Coratella 2020 front raise)', ['coratella2020']], ['Trunk inclination', 'Fairly upright in the wide stance (Straub 2024)', ['straub2024']], ['Tempo', 'Controlled; the raise about 1 s up and 1.5 s down (clinical opinion)', []]],
  sources: ['lorenzetti2018', 'coratella2020', 'straub2024'],
  safety: { modify: ['Shoulder pain: raise only to chest height or skip the raise.', 'Hip or groin discomfort: narrow the stance.'], regressions: ['Bodyweight sumo squat, then standing front raises.'], progressions: ['Heavier dumbbells.', 'Pause at the bottom of the squat.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Knees about 100 at the bottom' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});

const STANCE = 30, TOE = 30, HALF = 9.5; // hands 19 cm apart: neutral-grip dumbbells side by side with a gap
let armErr = 0, g = { plane: 90, elev: 12, axial: 0, flex: 10, pron: 90 };
// arms hang straight down (world), hands HALF cm from the midline and a little in front of the shoulder, palms in, thumbs forward
const hang = (p, f) => {
  const W = L.fk(p), S = W.shoulder_r.p, fwd = 25 - 13 * f, dz = HALF - S[2], len = L.reach(10);
  const wrist = V.add(S, [fwd, -Math.sqrt(len * len - fwd * fwd - dz * dz), dz]);
  const q = H.armTo(p, { wrist, palm: [0, 0, -1], thumb: [1, -0.2, 0] }, g);
  armErr = Math.max(armErr, q.__err.wrist); g = H.guessOf(q);
  return H.mirrorRL(q);
};
const { report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 4, kneeBottom: 102, pitchBottom: -26, backBottom: -14, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', armsFn: hang, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 2.4, pose: 'bottom' }, { t: 3.8, pose: 'stand' }, { t: 7, pose: 'stand' }],
}, m);
// front raise from the standing pose: the wrist travels on the arm's arc in the sagittal plane, thumbs turning up
g = H.guessOf(poses.stand);
const raise = (deg) => {
  const p = clone(poses.stand); p.ch.sc_r = p.ch.sc_l = { protract: r1(2 + 4 * deg / 90), elevate: r1(3 * (deg / 90) ** 2) };
  const W = L.fk(p, contacts), S = W.shoulder_r.p, len = L.reach(10), a = (8 + deg) * Math.PI / 180, dz = HALF - S[2];
  const h = Math.sqrt(len * len - dz * dz), wrist = V.add(S, [h * Math.sin(a), -h * Math.cos(a), dz]);
  const q = H.armTo(p, { wrist, palm: [0, 0, -1], thumb: [Math.cos(a), Math.sin(a), 0] }, g);
  armErr = Math.max(armErr, q.__err.wrist); g = H.guessOf(q);
  return H.mirrorRL(q);
};
Object.assign(poses, { a25: raise(22), a50: raise(45), a75: raise(67), atop: raise(84) });
g = H.guessOf(poses.a75);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.05, pose: 'l25' }, { t: 1.5, pose: 'l50' }, { t: 1.95, pose: 'l75' }, { t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'bottomSettle' }, { t: 2.7, pose: 'bottom' },
  { t: 3.25, pose: 'rise50' }, { t: 3.8, pose: 'stand' }, { t: 4.1, pose: 'a25' }, { t: 4.4, pose: 'a50' }, { t: 4.7, pose: 'a75' }, { t: 5.0, pose: 'atop' }, { t: 5.2, pose: 'atop' },
  { t: 5.5, pose: 'a75' }, { t: 5.8, pose: 'a50' }, { t: 6.1, pose: 'a25' }, { t: 6.4, pose: 'stand' }, { t: 7.0, pose: 'stand' }];
const ex = H.assemble(m, { contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const Wt = L.fk(poses.stand, contacts), Wa = L.fk(poses.atop, contacts);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
H.kin(ex, {
  'Stance width': [`${2 * STANCE} cm between ankle centres, toes out ${TOE}°`, 'Unchanged'],
  'Knee flexion': [`≈${Math.round(F.kneeOf(Wt, 'r'))}°`, `≈${r.knee[1]}°`],
  'Shoulder flexion': [`≈${Math.round(humElev(Wt))}° (dumbbells in front of the hips)`, `≈${Math.round(humElev(Wa))}° (hands at shoulder height)`],
  'Trunk inclination': [`≈${Math.round(r.trunkTop)}°`, `≈${Math.round(r.trunkBottom)}° forward at the bottom`],
  Tempo: ['Stand 0.6 s', '1.8 s down, 0.3 s pause, 1.1 s up, 1.2 s raise, 0.2 s hold, 1.2 s lower'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr }, fails: rep.dbFloor < 0 || rep.clear.d < -0.5 || armErr > 2 ? ['dumbbell clearance or arm solve'] : [] });
