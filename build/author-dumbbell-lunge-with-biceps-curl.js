// Dumbbell Lunge with Biceps Curl:
// stand tall, a dumbbell in each hand at the sides (palms in). Step the right foot forward into a lunge (back
// knee just above the floor), push back up and step back to standing, then curl both dumbbells (palms turning up) and lower
// them. Authored right leg leading (the player mirrors). Forward lunge exactly as author-dumbbell-lunge.js (lunge family,
// heel-roll keys), curl arms as the standing curl (b8-19 curlPoses).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const B = require('./families/b3-legs');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-lunge-with-biceps-curl', name: 'Dumbbell Lunge with Biceps Curl', url: '',
  aliases: ['Forward lunge to biceps curl', 'Dumbbell lunge and curl', 'Lunge curl combo'],
  bodyPart: 'Upper arms (biceps), thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hamstrings', 'Forearms (grip)'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (lunge) plus isolation (curl)', plane: 'Sagittal', laterality: 'Unilateral legs (alternate sides), bilateral curl', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'biceps_r', 'biceps_l'], synergist: ['hamstrings_r', 'adductors_r', 'quads_l', 'forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['glute_med_r', 'calves_r', 'core', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'] },
  notes: { quads_r: 'Front-leg knee extensor, braking the step and pushing back (Song 2023).', glute_max_r: 'Front-leg hip extensor (Song 2023).', biceps_r: 'Curls the dumbbell (Coratella 2023).', biceps_l: 'Curls the dumbbell (Coratella 2023).', hamstrings_r: 'Assist hip extension.', adductors_r: 'Assist hip extension.', quads_l: 'Back leg steadies the lunge.', forearm_extensors_r: 'Brachioradialis helps flex the elbow (Marcolin 2018).', forearm_extensors_l: 'Brachioradialis helps flex the elbow (Marcolin 2018).', glute_med_r: 'Keeps the front knee in line with the foot.', calves_r: 'Steady the front ankle.', core: 'Keeps the trunk tall.', forearm_flexors_r: 'Grip.', forearm_flexors_l: 'Grip.', upper_traps_r: 'Carry the dumbbells.', upper_traps_l: 'Carry the dumbbells.' },
  breathing: ['Breathe in as you step and lower, out as you push back; out as you curl, in as you lower.', 'Lunge about 3.7 s, curl about 2.5 s'],
  rx: ['3', '8-12 per leg', 'Lunge 1-0-1, curl 1-0-1.5', '2 times a week', 'Heavier dumbbells, or alternate legs each rep.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.8, 'natural', 0.15, 'Stand tall, feet hip width, a dumbbell in each hand at your sides, palms in.'],
    ['step', 'Step forward', 0.8, 1.6, 'inhale', 0.45, 'Step the right foot forward about a stride, heel then whole foot down.'],
    ['down', 'Lower into the lunge', 1.6, 2.6, 'inhale', 0.75, 'Bend both knees until the back knee is just above the floor, trunk tall.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.8, 'Brief pause, front heel down.'],
    ['up', 'Push back to standing', 2.9, 4.8, 'exhale', 0.85, 'Push through the front heel, rise and step back beside the left foot.'],
    ['curl', 'Curl', 4.8, 6.0, 'exhale', 0.85, 'Breathe out and curl both dumbbells up, palms turning up, elbows by your sides.'],
    ['lower', 'Lower the dumbbells', 6.0, 7.3, 'inhale', 0.45, 'Lower slowly to straight arms, palms back in.'],
    ['reset', 'Reset', 7.3, 7.8, 'natural', 0.15, 'Stand tall and repeat; switch legs each rep or each set.']],
  mistakes: [['Front knee caving in', 'Keep the front knee in line with the second toe.'], ['Short step (front heel lifting)', 'Step far enough that the front heel stays down.'], ['Swinging the curl with the hips', 'Finish the lunge, stand still, then curl.'], ['Trunk pitching forward', 'Stay tall, chest up.']],
  kin: [['Step length', 'About a stride; back knee just above the floor at the bottom (clinical opinion; Song 2023)', ['song2023']], ['Front knee', 'About 90-100 degrees at the bottom (clinical opinion)', []], ['Back knee', 'About 90-110 degrees, just above the floor (clinical opinion)', []], ['Elbow flexion', 'Nearly straight to about 135 degrees in the curl (Marcolin 2018)', ['marcolin2018']], ['Tempo', 'Controlled; lunge about 1 s down and 1 s up, curl 1 s up and 1-2 s down (clinical opinion)', []]],
  sources: ['song2023', 'marcolin2018', 'coratella2023'],
  safety: { cautions: ['Knee pain: shorten the step and the depth.'], modify: ['Static split squat instead of stepping.'], regressions: ['Bodyweight lunge, then a standing curl.'], progressions: ['Curl at the bottom of the lunge.', 'Walking lunge with a curl.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 110], label: 'Front knee about 90-100 at the bottom' }],
  planted: ['leg_r', 'leg_l', 'ball_l'], still: [], measure: 'kneeFlexion',
});
const F = makeFamily({ toe: 6, half: 9 });
const STEP = 80, BACK = r1(BALL_SHIFT); // right ankle lands 80 cm ahead; the left rolls onto its ball (ankle moves 7.8 cm forward)
const S = F.split('r', STEP, BACK, { backKneeY: 14 }); // back knee 14 cm up: the rig v2 legs (thigh 40.6, shank 42.9) would bend it past 105 at 13
const HANG = { out: 10 };
const arms = (p) => { const q = B.armsHang(p, HANG); delete q.__armCost; return q; };
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
// single-leg stance on the left (flat) while the right swings
const onLeft = (rf, x, knee, pitch = -4, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
// Root and pitch part-way between two specs (for the heel-roll keys)
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
const SP = {
  reach: onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -6),
  heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
  unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6),
  rollDown: onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -8),
};
const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
const poses = {
  stand: P(stand),
  lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)),
  reach: P(SP.reach),
  up16: roll(SP.reach, SP.heel, 0.25, 16, 59, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 66, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 73, 1.6),
  heel: P(SP.heel),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(SP.unload),
  dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 74, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 70, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 66, 4.3),
  rollDown: P(SP.rollDown), // back heel down before the weight passes back over it
  swingBack: P(onLeft({ c: 'flat', x: 36, lift: 7, w: 0 }, 6, 12, -6)),
  preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)),
  land: P(stand),
};
Object.assign(poses, X.curlPoses(poses.stand));
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.2, pose: 'reach' }, { t: 1.265, pose: 'up16' }, { t: 1.33, pose: 'up32' }, { t: 1.395, pose: 'up48' }, { t: 1.46, pose: 'heel' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.8, pose: 'unload' }, { t: 3.85, pose: 'dn48' }, { t: 3.9, pose: 'dn32' }, { t: 3.95, pose: 'dn16' }, { t: 4.0, pose: 'rollDown' }, { t: 4.15, pose: 'swingBack' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'land' }, { t: 4.8, pose: 'stand' }, ...X.curlFrames(4.8, 'stand'), { t: 7.8, pose: 'stand' }];
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l', 'ball_l'] });
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wc = F.fk(poses.csq);
X.H.kin(ex, {
  'Step length': ['Feet together (hip width)', `${STEP} cm forward (${r1(STEP - BACK)} cm between ankle centres once the back heel is up)`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Ws, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wc, 'r'))}° at the top of the curl`],
  Tempo: ['Stand 0.8 s', 'Lunge 4 s (step, lower, push back), curl 1 s up, 0.2 s squeeze, 1.3 s down'],
});
X.H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump }, fails: rep.dbFloor < 0 || rep.clear.d < -0.5 ? ['dumbbell clearance'] : rep.jump.v > 6 ? [`jump ${JSON.stringify(rep.jump)}`] : [] });
