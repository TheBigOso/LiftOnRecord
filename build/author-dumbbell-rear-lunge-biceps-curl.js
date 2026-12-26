// Dumbbell Rear Lunge Biceps Curl:
// stand tall, a dumbbell in each hand at the sides (palms in). Step the left foot back into a rear lunge (back
// knee just above the floor), drive up and step back in, then curl both dumbbells (palms turning up) and lower them. The
// right foot stays planted. Authored right leg working (the player mirrors). Lunge as
// author-dumbbell-rear-lunge-to-single-arm-shoulders-press.js (lunge family), arms hanging via b3-legs armsHang, curl
// arms as the standing curl (b8-19 curlPoses).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-legs');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-rear-lunge-biceps-curl', name: 'Dumbbell Rear Lunge Biceps Curl', url: '',
  aliases: ['Reverse lunge to biceps curl', 'Dumbbell rear lunge and curl', 'Step-back lunge with curl'],
  bodyPart: 'Thighs (quadriceps), hips (glutes)', secondary: ['Upper arms (biceps)', 'Hamstrings', 'Forearms (grip)'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (lunge) plus isolation (curl)', plane: 'Sagittal', laterality: 'Unilateral legs (alternate sides), bilateral curl', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'biceps_r', 'biceps_l'], synergist: ['hamstrings_r', 'adductors_r', 'quads_l', 'forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['glute_med_r', 'calves_r', 'core', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'] },
  notes: { quads_r: 'Front-leg knee extensor in the lunge (Song 2023 compared lunge variations).', glute_max_r: 'Front-leg hip extensor driving up out of the lunge (Song 2023).', biceps_r: 'Curls the dumbbell (Coratella 2023).', biceps_l: 'Curls the dumbbell (Coratella 2023).', hamstrings_r: 'Assist hip extension.', adductors_r: 'Assist hip extension.', quads_l: 'Back leg helps push off and steady the lunge.', forearm_extensors_r: 'Brachioradialis helps flex the elbow (Marcolin 2018).', forearm_extensors_l: 'Brachioradialis helps flex the elbow (Marcolin 2018).', glute_med_r: 'Keeps the front knee in line with the foot.', calves_r: 'Steady the front ankle.', core: 'Keeps the trunk tall.', forearm_flexors_r: 'Grip.', forearm_flexors_l: 'Grip.', upper_traps_r: 'Carry the dumbbells.', upper_traps_l: 'Carry the dumbbells.' },
  breathing: ['Breathe in as you step back and lower, out as you drive up; out as you curl, in as you lower.', 'Lunge about 3.7 s, curl about 2.5 s'],
  rx: ['3', '8-12 per leg', 'Lunge 2-0-1, curl 1-0-1.5', '2 times a week', 'Heavier dumbbells, or a pause at the bottom of the lunge.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.6, 'natural', 0.15, 'Stand tall, feet hip width, a dumbbell in each hand at your sides, palms in.'],
    ['step', 'Step back', 0.6, 1.4, 'inhale', 0.4, 'Step the left foot back about a stride and land on the ball of the foot.'],
    ['down', 'Lower into the lunge', 1.4, 2.4, 'inhale', 0.75, 'Bend both knees and lower until the back knee is just above the floor, front shin about vertical, trunk tall.'],
    ['bottom', 'Bottom', 2.4, 2.7, 'hold', 0.8, 'Brief pause, front heel down.'],
    ['up', 'Drive up and step in', 2.7, 4.3, 'exhale', 0.85, 'Push through the front foot, stand up and step the left foot back beside the right.'],
    ['curl', 'Curl', 4.3, 5.5, 'exhale', 0.85, 'Breathe out and curl both dumbbells up, palms turning up, elbows by your sides.'],
    ['lower', 'Lower the dumbbells', 5.5, 6.8, 'inhale', 0.45, 'Lower slowly to straight arms, palms back in.'],
    ['reset', 'Reset', 6.8, 7.3, 'natural', 0.15, 'Stand tall and repeat; switch legs each rep or each set.']],
  mistakes: [['Front knee caving in', 'Keep the front knee in line with the second toe.'], ['Leaning far forward in the lunge', 'Stay tall, chest up.'], ['Swinging the curl with the hips', 'Finish the lunge, stand still, then curl.'], ['Short step back', 'Step back far enough that the front shin stays near vertical.']],
  kin: [['Step length', 'About a stride; back knee just above the floor at the bottom (clinical opinion; Song 2023)', ['song2023']], ['Front knee', 'About 90-100 degrees at the bottom (clinical opinion)', []], ['Back knee', 'About 90-110 degrees, just above the floor (clinical opinion)', []], ['Elbow flexion', 'Nearly straight to about 135 degrees in the curl (Marcolin 2018)', ['marcolin2018']], ['Tempo', 'Controlled; lunge about 1 s down and 1 s up, curl 1 s up and 1-2 s down (clinical opinion)', []]],
  sources: ['song2023', 'marcolin2018', 'coratella2023'],
  safety: { cautions: ['Knee pain: shorten the depth.'], modify: ['Hold a support with one hand and curl one arm.'], regressions: ['Bodyweight rear lunge, then a standing curl.'], progressions: ['Curl at the bottom of the lunge.', 'Heavier dumbbells.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 110], label: 'Front knee about 90-100 at the bottom' }],
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});
const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80;
const S = F.split('r', 0, BACK);
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const HANG = { out: +(process.env.OUT ?? 10) };
const arms = (p) => { const q = B.armsHang(p, HANG); delete q.__armCost; return q; };
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
};
Object.assign(poses, X.curlPoses(poses.stand));
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 0.8, pose: 'lift' }, { t: 1.05, pose: 'reach' }, { t: 1.25, pose: 'touch' }, { t: 1.4, pose: 'top' },
  { t: 1.75, pose: 'd33' }, { t: 2.1, pose: 'd66' }, { t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'settle' }, { t: 2.7, pose: 'bottom' }, { t: 3.1, pose: 'r50' }, { t: 3.45, pose: 'top' },
  { t: 3.65, pose: 'unload' }, { t: 3.9, pose: 'swingIn' }, { t: 4.15, pose: 'preLand' }, { t: 4.3, pose: 'stand' }, ...X.curlFrames(4.3, 'stand'), { t: 7.3, pose: 'stand' }];
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r'] });
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wc = F.fk(poses.csq);
X.H.kin(ex, {
  'Step length': ['Feet together (hip width)', `${-BACK} cm back between ankle centres`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Ws, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wc, 'r'))}° at the top of the curl`],
  Tempo: ['Stand 0.6 s', 'Lunge 3.7 s (step, lower, drive up, step in), curl 1 s up, 0.2 s squeeze, 1.3 s down'],
});
X.H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump }, fails: rep.dbFloor < 0 || rep.clear.d < -0.5 ? ['dumbbell clearance'] : rep.jump.v > 6 ? [`jump ${JSON.stringify(rep.jump)}`] : [] });
