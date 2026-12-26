// Dumbbell Step-up Biceps Curl:
// stand facing the end of a flat 45 cm bench, a dumbbell in each hand at the sides (palms in). Step the right foot onto
// the bench and drive up to stand tall on it with both feet, curl both dumbbells (palms turning up) and lower them, then
// step down left foot first and bring the right foot down. Right leg leads (authored right; the player mirrors). Step-up
// exactly as author-dumbbell-step-up.js (single-leg family), curl at the top as the standing curl (b8-19 curlPoses).
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const B = require('./families/b3-legs');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'dumbbell-step-up-biceps-curl', name: 'Dumbbell Step-up Biceps Curl', url: '',
  aliases: ['Step-up to biceps curl', 'Dumbbell step-up and curl', 'Bench step-up curl combo'],
  bodyPart: 'Thighs (quadriceps), hips (glutes)', secondary: ['Upper arms (biceps)', 'Calves', 'Forearms (grip)'], equipment: ['Dumbbell (two)', 'Flat bench (45 cm)'], difficulty: 'Intermediate',
  mechanics: 'Compound (step-up) plus isolation (curl)', plane: 'Sagittal', laterality: 'Unilateral legs (alternate sides), bilateral curl', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'biceps_r', 'biceps_l'], synergist: ['hamstrings_r', 'adductors_r', 'calves_l', 'forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['glute_med_r', 'calves_r', 'core', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'] },
  notes: { quads_r: 'Lead-leg knee extensor driving up onto the bench (Simenz 2012).', glute_max_r: 'Lead-leg hip extensor (Simenz 2012).', biceps_r: 'Curls the dumbbell (Coratella 2023).', biceps_l: 'Curls the dumbbell (Coratella 2023).', hamstrings_r: 'Assist hip extension.', adductors_r: 'Assist hip extension.', calves_l: 'Trail leg pushes off the floor.', forearm_extensors_r: 'Brachioradialis helps flex the elbow (Marcolin 2018).', forearm_extensors_l: 'Brachioradialis helps flex the elbow (Marcolin 2018).', glute_med_r: 'Keeps the pelvis level on the lead leg.', calves_r: 'Steady the lead ankle.', core: 'Keeps the trunk tall.', forearm_flexors_r: 'Grip.', forearm_flexors_l: 'Grip.', upper_traps_r: 'Carry the dumbbells.', upper_traps_l: 'Carry the dumbbells.' },
  breathing: ['Breathe out as you drive up, curl on an exhale, breathe in as you lower and step down.', 'Step up about 1.75 s, curl about 2.5 s, step down about 2.3 s'],
  rx: ['3', '8-10 per leg', 'Step 1-0-1, curl 1-0-1.5', '2 times a week', 'Heavier dumbbells, then a higher box.'],
  phases: [['setup', 'Stand facing the bench', 0, 0.8, 'natural', 0.15, 'Stand facing the end of a flat bench, a dumbbell in each hand at your sides, palms in.'],
    ['stepUp', 'Right foot onto the bench', 0.8, 1.5, 'inhale', 0.45, 'Place the whole right foot on the bench.'],
    ['drive', 'Drive up', 1.5, 2.55, 'exhale', 0.9, 'Drive through the right heel and stand up tall on the bench; the left foot follows.'],
    ['curl', 'Curl on top', 2.55, 3.9, 'exhale', 0.8, 'Standing tall on the bench, curl both dumbbells up, palms turning up, elbows by your sides.'],
    ['lowerCurl', 'Lower the dumbbells', 3.9, 5.5, 'inhale', 0.45, 'Lower the dumbbells slowly to your sides.'],
    ['lower', 'Left foot steps down', 5.5, 7.05, 'inhale', 0.7, 'Step the left foot down behind, lowering with control on the right leg.'],
    ['stepDown', 'Right foot steps down', 7.05, 7.8, 'natural', 0.3, 'Bring the right foot down beside the left.'],
    ['reset', 'Reset', 7.8, 9.2, 'natural', 0.15, 'Stand tall and repeat; switch the lead leg each set.']],
  mistakes: [['Pushing off the back foot instead of the lead leg', 'Let the lead leg do the work; the back foot only follows.'], ['Lead knee caving in', 'Keep the knee over the second toe.'], ['Curling while still stepping up', 'Finish standing tall and balanced, then curl.'], ['Dropping down off the bench', 'Lower slowly on the lead leg.']],
  kin: [['Bench height', 'A box that puts the lead knee at about 90 degrees or a little more is common (Simenz 2012)', ['simenz2012']], ['Lead knee flexion (foot on bench)', 'About 90-110 degrees with the foot placed (clinical opinion)', []], ['Elbow flexion', 'Nearly straight to about 135 degrees in the curl (Marcolin 2018)', ['marcolin2018']], ['Trunk inclination', 'Small forward lean in the drive (clinical opinion)', []], ['Tempo', 'Controlled step-up and step-down; curl 1 s up and 1-2 s down (clinical opinion)', []]],
  sources: ['simenz2012', 'marcolin2018', 'coratella2023'],
  safety: { cautions: ['Use a stable bench or box that cannot slide or tip.', 'Knee pain: use a lower box.'], modify: ['Lower box (30 cm).'], regressions: ['Bodyweight step-up, then a standing curl on the floor.'], progressions: ['Higher box.', 'Heavier dumbbells.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', label: 'Lead knee drives the step-up' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'kneeFlexion',
});
const F = makeSingle({ toe: 6, half: 9 });
// flat bench, seat end toward the athlete (back pad continuing away along +X); its near edge 22 cm in front of the ankles
const EDGE = 22, benchProp = { id: 'bench', kind: 'bench', center: [0, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: 1 };
benchProp.center = [EDGE + benchProp.size[0] / 2, 0, 0];
const H = benchProp.size[1];                                     // 45 cm pad top
const BX = EDGE + 11;                                             // ankle on the box: heel about 5 cm in from the edge
const BALL_L = 7.8;                                               // left ankle on its ball with the ball of the foot where the flat foot left it
const fl = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
const ON_BOX = fl(BX, 9, { lift: H }), FLOOR_R = fl(0, 9), FLOOR_L = fl(0, -9);
const HANG = { out: 9 };
const hang = (p) => { const q = B.armsHang(p, HANG); delete q.__armCost; return q; };
const sp = (root, pitch, feet, spine = { l5: -2, t12: 0, t6: 0 }) => ({ root, pitch, spine, feet, arms: hang });
const P = (s) => F.pose(s);
const knee = (s) => (W) => [(F.kneeOf(W, s[0]) - s[1]) * 0.5];
const dorsi = (side, d) => (W) => [(dorsiOf(W, side) - d) * 0.5];
const comAt = (cx, cz, w = 1) => (W) => { const c = com(W); return [(c[0] - cx) * w, (c[2] - cz) * w]; };

// on the left foot (floor) while the right swings: centre of mass over the left foot
const onLeft = (rf, kneeL = 5, pitch = -3) => F.balanceTall(sp([2, 88, -6], pitch, { l: FLOOR_L, r: rf }), { knee: kneeL, side: 'l', cx: 4, cz: -9 });
// on the right foot (box) while the left swings
const onBoxTall = (lf, kneeR = 4, pitch = -3) => F.balanceTall(sp([BX - 4, 125, 6], pitch, { r: ON_BOX, l: lf }), { knee: kneeR, cx: BX + 4, cz: 9 });
const onBox = (lf, kneeR, pitch, d) => F.solve(sp([BX - 6, 110, 8], pitch, { r: ON_BOX, l: lf }), ['root.0', 'root.1', 'root.2'],
  [knee(['r', kneeR]), d == null ? (W) => [(com(W)[0] - BX - 3) * 0.5] : dorsi('r', d), (W) => [com(W)[2] - 9]]);
// both feet planted (right on the box, left on the floor): left knee nearly straight, right ankle dorsiflexion set
// (root height by bisection on the left knee so the floor foot always reaches; root x by bisection on the right ankle)
const split = (pitch, dR, lf = FLOOR_L) => {
  const kl = lf.c === 'ball' ? 4 : 7, at = (x) => F.rootY(sp([x, 90, 0], pitch, { r: ON_BOX, l: lf }), kl, 'l');
  let a = -15, b = 40, s;
  for (let i = 0; i < 30; i++) { const x = (a + b) / 2; s = at(x); if (dorsiOf(F.fk(F.build(s)), 'r') < dR) a = x; else b = x; }
  return at(r1((a + b) / 2));
};
const mixRoot = (a, b, f) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine });
// left foot rolling about the ball of the foot (heel up by `pitch` degrees) while the right foot is on the box
const rollL = (base, pitch) => Object.assign(clone(base), { arms: hang, feet: { r: ON_BOX, l: { c: 'roll', pitch, ballX: F.BALL_X, z: -9 } }, arms: hang });

// Two-foot standing (floor and box top): centre of mass over the middle of the feet
const standOn = (x, lift) => { let s = sp([x - 2, 88 + lift, 0], 0, { r: fl(x, 9, { lift }), l: fl(x, -9, { lift }) }, { l5: 0, t12: 0, t6: 0 });
  for (let i = 0; i < 6; i++) { s = F.rootY(s, 4); s.root[0] = r1(s.root[0] - (com(F.fk(F.pose(s)))[0] - x - 4)); } return F.rootY(s, 4); };
const stand = standOn(0, 0), top = standOn(BX, H);

const S = {};
S.plant = split(-16, 26);                                                     // right foot just placed on the box
S.pushA = (() => { const s = split(-22, 27, { c: 'ball', x: BALL_L, z: -9 }); return s; })(); // left heel up, weight moving forward
S.pushRoll = rollL(mixRoot(S.plant, S.pushA, 0.25), 16); S.pushRoll2 = rollL(mixRoot(S.plant, S.pushA, 0.5), 32); S.pushRoll3 = rollL(mixRoot(S.plant, S.pushA, 0.75), 47);
S.pushA = rollL(S.pushA, 56); // pure roll (no contact blend) right before toe-off
S.drive = onBox(fl(4, -9, { lift: 9, w: 0, pitch: 25 }), 55, -20, 28);    // left toe-off, right knee straightening
S.leftUp = onBoxTall(fl(26, -9, { lift: 50, w: 0, pitch: 12 }), 10, -6);   // left knee drives up past the box edge
S.leftPre = onBoxTall(fl(BX, -9, { lift: H + 1, w: 0, pitch: 0 }), 4, -2);
// step down: weight on the right, left foot back over the edge and down to the floor behind
S.shiftR = onBoxTall(fl(BX, -9, { lift: H + 2.5, w: 0, pitch: 4 }), 4, -3);
S.leftBack = onBoxTall(fl(4, -9, { lift: H + 9, w: 0, pitch: 12 }), 18, -10);
S.reach = onBox(fl(6, -9, { lift: 16, w: 0, pitch: 45 }), 78, -30, 32);     // right leg lowering, left toes reaching for the floor
S.touch = split(-34, 27, { c: 'ball', x: BALL_L, z: -9 });                  // left ball of the foot touches down
S.back = split(-18, 25);                                                     // left heel down, weight moving back
// right foot steps down beside the left
S.rLift = onLeft(fl(BX - 4, 9, { lift: H + 3, w: 0, pitch: 8 }), 6, -8);
S.rBack = onLeft(fl(3, 9, { lift: H, w: 0, pitch: 38 }), 6, -5);
S.rPre = onLeft(fl(0, 9, { lift: 0.8, w: 0 }), 5, -2);
S.rHigh = onLeft(fl(18, 9, { lift: H + 9, w: 0, pitch: 10 }), 6, -6);       // way up: right knee lifts the foot over the box edge
S.rUp = onLeft(fl(6, 9, { lift: 14, w: 0, pitch: 15 }), 5, -4);
S.rPrePlant = onLeft(fl(BX - 1, 9, { lift: H + 1.2, w: 0, pitch: 0 }), 7, -10);

const poses = { stand: P(stand), top: P(top) };
for (const [k, s] of Object.entries(S)) poses[k] = P(s);
poses.roll1 = P(rollL(mixRoot(S.touch, S.back, 0.25), 46)); poses.roll2 = P(rollL(mixRoot(S.touch, S.back, 0.5), 31)); poses.roll3 = P(rollL(mixRoot(S.touch, S.back, 0.75), 15));
poses.touch = P(rollL(S.touch, 60));
Object.assign(poses, X.curlPoses(poses.top)); // the ball of the foot touches down: pure roll keys (no contact blend) until the heel is down // heel lowering after the touch-down
// while the right knee swings up and down beside the bench the arms hang a little wider so the dumbbells clear the thigh
for (const [k, out] of [['rUp', 11], ['rHigh', 11], ['rPrePlant', 11], ['rLift', 11], ['rBack', 11], ['rPre', 10]]) { poses[k] = B.armsHang(poses[k], { out }); delete poses[k].__armCost; }
const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 0.98, pose: 'rUp' }, { t: 1.16, pose: 'rHigh' }, { t: 1.32, pose: 'rPrePlant' }, { t: 1.45, pose: 'plant' },
  { t: 1.6, pose: 'plant' }, { t: 1.66, pose: 'pushRoll' }, { t: 1.72, pose: 'pushRoll2' }, { t: 1.78, pose: 'pushRoll3' }, { t: 1.84, pose: 'pushA' }, { t: 2, pose: 'drive' }, { t: 2.22, pose: 'leftUp' }, { t: 2.42, pose: 'leftPre' }, { t: 2.55, pose: 'top' }, { t: 2.7, pose: 'top' }, ...X.curlFrames(2.7, 'top'),
  { t: 5.5, pose: 'top' }, { t: 5.65, pose: 'shiftR' }, { t: 5.95, pose: 'leftBack' }, { t: 6.5, pose: 'reach' }, { t: 6.7, pose: 'touch' }, { t: 6.78, pose: 'roll1' }, { t: 6.86, pose: 'roll2' }, { t: 6.94, pose: 'roll3' },
  { t: 7.05, pose: 'back' }, { t: 7.25, pose: 'rLift' }, { t: 7.47, pose: 'rBack' }, { t: 7.65, pose: 'rPre' }, { t: 7.8, pose: 'stand' }, { t: 9.2, pose: 'stand' }];
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [benchProp, B.heldProp('r'), B.heldProp('l')] });
const HOLDS = [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }];
const db = B.dbLoop(ex, HOLDS, ['thigh', 'quad', 'buttock', 'pelvis', 'shank', 'calf', 'foot'], { box: { center: benchProp.center, size: [benchProp.size[0] + 80, H, benchProp.size[2]] } });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const W = (k) => F.fk(poses[k]), Wp = W('plant'), Wt = W('top'), Wr = W('touch'), Ws = W('stand'), Wc = W('csq');
X.H.kin(ex, {
  'Bench height': [`${H} cm flat bench, near end ${EDGE} cm in front of the ankles`, 'Whole foot on the bench pad'],
  'Lead knee flexion': [`≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wt, 'r'))}° standing on top`],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wt, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wc, 'r'))}° at the top of the curl`],
  'Trunk inclination': [`≈${Math.round(F.trunkLean(Ws))}°`, `≈${Math.round(F.trunkLean(Wp))}° at the start of the drive`],
  Tempo: ['Stand 0.8 s', 'Step up 1.75 s, curl 1 s up, 0.2 s squeeze, 1.3 s down, step down 2.3 s'],
});
X.H.finish(ex, m, { pad: 6, extra: { db, clear: rep.clear, jump: rep.jump }, fails: db.dbFloor < 0 || db.dbClear < -0.5 || db.dbBox < 0 || rep.clear.d < -0.5 ? ['dumbbell clearance'] : rep.jump.v > 6 ? [`jump ${JSON.stringify(rep.jump)}`] : [] });
