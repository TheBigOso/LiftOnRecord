// Dumbbell Biceps Curl Squat: a dumbbell hanging in each hand at the sides
// (neutral grip), feet about hip width. Squat to about parallel with the dumbbells hanging straight down beside the legs,
// stand, then curl both dumbbells together, turning the palms up on the way, and lower them back to the sides. One squat
// plus one curl per rep. Both feet planted. Bilateral. Squat from build/families/squat.js with b3-legs armsHang (as in
// author-dumbbell-narrow-squat.js), curl arm states from author-dumbbell-biceps-curl.js.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/squat');
const B = require('./families/b3-legs');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-biceps-curl-squat', name: 'Dumbbell Biceps Curl Squat', url: '',
  aliases: ['Squat to biceps curl', 'Dumbbell squat curl', 'Squat and curl'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Upper arms (biceps)', 'Core'], equipment: ['Dumbbell (two)'], difficulty: 'Beginner',
  mechanics: 'Compound (squat) plus isolation (curl)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*', 'biceps*'], synergist: ['hamstrings*', 'adductors*', 'calves*', 'forearm_extensors*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'upper_traps*', 'ant_deltoid*'] },
  notes: { quads: 'Lower and drive the squat (clinical opinion).', glute_max: 'Hip extension out of the bottom (clinical opinion).', biceps: 'Curl the dumbbells at the top; a supinated finish gives the highest biceps activity (Coratella 2023).',
    forearm_extensors: 'Brachioradialis helps flex the elbow (Marcolin 2018).', upper_traps: 'Carry the dumbbells at the sides (clinical opinion).' },
  breathing: ['Breathe in and brace as you squat, breathe out as you stand; breathe out on the curl, in as you lower.', 'About 1.8 s down, 1.1 s up, 1 s curl, 1.4 s lower'],
  rx: ['3', '8-12', 'Squat 2-0-1, curl 1-0-1.5', '2-3 times a week', 'Heavier dumbbells, or a pause at the bottom of the squat. The curl limits the load: pick dumbbells you can curl for every rep.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.6, 'natural', 0.15, 'Feet about hip width, a dumbbell in each hand at the sides, palms in.'],
    ['lower', 'Squat down', 0.6, 2.4, 'inhale', 0.65, 'Breathe in, brace, sit down between the heels; the dumbbells hang straight down beside the legs.'],
    ['bottom', 'Bottom: thighs about parallel', 2.4, 2.7, 'hold', 0.7, 'Thighs about parallel, chest up, heels down.'],
    ['rise', 'Stand up', 2.7, 3.8, 'exhale', 0.95, 'Drive the floor away and stand tall.'],
    ['curl', 'Curl', 3.8, 4.8, 'exhale', 0.8, 'Elbows by the sides, curl both dumbbells up, turning the palms up.'],
    ['lowerCurl', 'Lower the dumbbells', 4.8, 6.2, 'inhale', 0.5, 'Lower slowly to straight arms, palms turning back in.'],
    ['reset', 'Reset', 6.2, 6.8, 'natural', 0.15, 'Stand tall, reset the brace.']],
  mistakes: [['Swinging the curl with the hips', 'Finish the squat, stand still, then curl with the elbows by the sides.'], ['Knees caving in the squat', 'Push the knees out over the toes.'],
    ['Dumbbells drifting forward in the squat', 'Let them hang straight down beside the legs.'], ['Dropping the dumbbells after the curl', 'Lower them under control.']],
  kin: [['Knee flexion', 'About 90-110 degrees with the thighs near parallel (clinical opinion; Zawadka 2020)', ['zawadka2020']], ['Trunk inclination', 'More lean moves demand from knee to hip (Straub 2024)', ['straub2024']],
    ['Elbow flexion', 'Full curl range, about 120 degrees (Marcolin 2018)', ['marcolin2018']], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Neutral at the sides, supinated at the top of the curl (Coratella 2023)', ['coratella2023']],
    ['Tempo', 'Controlled squat; curl about 1 s up and 1.5 s down (clinical opinion)', []]],
  sources: ['zawadka2020', 'straub2024', 'marcolin2018', 'coratella2023'],
  safety: { modify: ['Knee pain: squat shallower.', 'Elbow pain: lighter dumbbells or hammer curls.'], regressions: ['Bodyweight squat, then standing curls.'], progressions: ['Heavier dumbbells.', 'Squat curl to press.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Knees about 100 at the bottom' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});

const STANCE = 11, TOE = 10, HANG = { out: 10, fwd: 0 };
const armsFn = (p) => B.armsHang(p, HANG);
const { report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 102, pitchBottom: -34, backBottom: -17, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 2.4, pose: 'bottom' }, { t: 3.8, pose: 'stand' }, { t: 6.8, pose: 'stand' }],
}, m);
// curl at the top: arm states as in the standing dumbbell curl (elbow hinge sagittal, axial = -plane)
const TOP = { plane: 85, elev: 16, flex: 135, pron: 0 };
const BOT = { plane: 20, elev: 20, flex: 10 };
const curlPose = (f, pron) => {
  const p = clone(poses.stand);
  for (const s of ['r', 'l']) { const a = C.mixArm(BOT, TOP, f); C.setArm(p, s, { ...a, axial: -a.plane, pron }); }
  return p;
};
const hangPron = poses.stand.ch.wrist_r.pron;
Object.assign(poses, { cbot: curlPose(0, 6), c35: curlPose(0.35, 4), c70: curlPose(0.7, 8), ctop: curlPose(1, 0), csq: (() => { const p = curlPose(1, 0); p.ch.elbow_r.flex = p.ch.elbow_l.flex = 137; return p; })(),
  d60: curlPose(0.6, 10), d25: curlPose(0.25, 4), dbot: curlPose(0, 6) });
// halfway from the hang to the curl start, the arms float a little wider so the turning dumbbells clear the thighs
const midArm = (a, b, up) => { const p = clone(a); for (const s of ['r', 'l']) { for (const j of ['shoulder', 'elbow', 'wrist']) { const x = a.ch[`${j}_${s}`], y = b.ch[`${j}_${s}`]; p.ch[`${j}_${s}`] = Object.fromEntries(Object.keys(x).map((c) => [c, r1((x[c] + (y[c] ?? 0)) / 2)])); } p.ch[`shoulder_${s}`].elev = r1(p.ch[`shoulder_${s}`].elev + up); } return p; };
poses.rot = midArm(poses.stand, poses.cbot, 8);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.05, pose: 'l25' }, { t: 1.5, pose: 'l50' }, { t: 1.95, pose: 'l75' }, { t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'bottomSettle' }, { t: 2.7, pose: 'bottom' },
  { t: 3.25, pose: 'rise50' }, { t: 3.8, pose: 'stand' }, { t: 3.9, pose: 'rot' }, { t: 4.0, pose: 'cbot' }, { t: 4.3, pose: 'c35' }, { t: 4.6, pose: 'c70' }, { t: 4.8, pose: 'ctop' }, { t: 5.0, pose: 'csq' }, { t: 5.4, pose: 'd60' }, { t: 5.8, pose: 'd25' }, { t: 6.05, pose: 'dbot' }, { t: 6.18, pose: 'rot' }, { t: 6.3, pose: 'stand' }, { t: 6.8, pose: 'stand' }];
const ex = H.assemble(m, { contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const Wt = L.fk(poses.stand, contacts), Wc = L.fk(poses.csq, contacts);
H.kin(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(Wt, 'r'))}°`, `≈${r.knee[1]}°`],
  'Trunk inclination': [`≈${Math.round(r.trunkTop)}°`, `≈${Math.round(r.trunkBottom)}° forward at the bottom`],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wt, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wc, 'r'))}° at the top of the curl`],
  'Forearm rotation': [`${hangPron}° (neutral, palms in)`, '0° (palms up at the top)'],
  Tempo: ['Stand 0.6 s', '1.8 s down, 0.3 s pause, 1.1 s up, 1 s curl, 0.2 s squeeze, 1.2 s lower'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump }, fails: rep.dbFloor < 0 || rep.clear.d < -0.5 ? ['dumbbell through the body or floor'] : [] });
