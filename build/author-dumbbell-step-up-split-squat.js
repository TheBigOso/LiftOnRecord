// Dumbbell Step up Split Squat:
// stand facing a 30 cm step box with a dumbbell hanging in each hand (neutral grip). Step the right foot onto the box and
// drive up to stand on it (the left foot hovers beside it), then reach the left foot far back to the floor behind and land
// on its ball: a long split stance with the front foot on the box. Lower the back knee toward the floor (split squat),
// drive back up, push off the back foot to stand on the box again, then step down (left foot first, then the right). The
// right leg leads the whole loop (authored right; the player mirrors). Built on the dumbbell step-up author (same keys
// for the step up and the step down) plus the far-split keys.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const B = require('./families/b3-legs');
const X = require('./families/b8-47');
const meta = X.derive({
  base: 'dumbbell-step-up', id: 'dumbbell-step-up-split-squat', name: 'Dumbbell Step up Split Squat', url: '',
  aliases: ['Step-up to split squat', 'Dumbbell step-up into a split squat', 'Box step-up and split squat', 'Step-up reverse split squat'], equipment: ['Dumbbell (pair)', 'Step box (30 cm)'],
  bodyPart: 'Thighs (quadriceps, glutes)', difficulty: 'Intermediate',
  phases: [['setup', 'Stand facing the box', 0.8, 'natural', 'Stand tall facing a 30 cm step box, a dumbbell in each hand at the sides.', 0.1],
    ['stepUp', 'Right foot onto the box', 0.65, 'inhale', 'Place the whole right foot on the box, knee over the middle of the foot.', 0.4],
    ['drive', 'Drive up', 0.75, 'exhale', 'Drive through the right foot to stand up on the box; the left foot hovers beside it.', 0.8],
    ['stepBack', 'Left foot far back', 0.95, 'inhale', 'Reach the left foot far back and land on its ball: a long split stance, front foot on the box.', 0.6],
    ['lower', 'Split squat down', 1.1, 'inhale', 'Lower the back knee toward the floor, chest tall, front knee over the foot.', 1],
    ['rise', 'Split squat up', 0.9, 'exhale', 'Drive up through the front foot.', 0.8],
    ['stepIn', 'Back onto the box', 0.95, 'exhale', 'Push off the back foot and stand up on the box again, left foot hovering.', 0.6],
    ['stepDown', 'Step down', 1.6, 'natural', 'Step the left foot down behind the box, then bring the right foot down beside it.', 0.3],
    ['reset', 'Reset', 0.8, 'natural', 'Reset and repeat on the same leg, then switch legs.', 0.1]],
  kin: { 'Bench height': { measure: 'Box height', norm: 'A low step, about 20-30 cm (clinical opinion).' }, 'Split squat depth': { norm: 'Back knee to just above the floor, front knee about 90-110 degrees (clinical opinion).', sources: [] } },
  dropKin: ['Lead knee flexion while stepping down'],
  mistakes: [['Short split stance', 'Reach the back foot far enough that both knees bend to about 90 degrees.'], ['Front knee caving in', 'Keep the knee over the middle of the foot.'], ['Pushing hard off the back foot to get up', 'Let the front leg on the box do the work.'], ['Leaning over the front thigh', 'Chest tall, dumbbells hanging straight down.']],
  safety: { regressions: ['Bodyweight version.', 'Split squat with the front foot on the box only.', 'Dumbbell step-up only.'], progressions: ['Heavier dumbbells.', 'Two split squats per step-up.', 'Pause 1 s at the bottom.'] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 4.15, to: 5.25, label: 'Back knee drops toward the floor' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 120], label: 'Front knee at the bottom' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 90, max: 135 } },
});

const F = makeSingle({ toe: 6, half: 9 });
// flat bench, seat end toward the athlete (back pad continuing away along +X); its near edge 22 cm in front of the ankles
const EDGE = 22, benchProp = { id: 'step', kind: 'box', center: [EDGE + 20, 0, 0], size: [40, 30, 50] };
const H = benchProp.size[1];                                     // 30 cm box top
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
// far split (front foot on the box, back foot on its ball far behind) and the split squat
const BF = +(process.env.BF ?? -40);
const deep = (kneeL, pitch) => {
  let x = BX - 30, s0;
  for (let i = 0; i < 8; i++) { s0 = F.rootY(sp([x, 80, 0], pitch, { r: ON_BOX, l: { c: 'ball', x: BF, z: -9 } }), kneeL, 'l'); const c = com(F.fk(F.build(s0))); x = r1(x - (c[0] - ((BX + BF) / 2 + 4))); }
  return s0;
};
S.hover = onBoxTall(fl(BX - 6, -9, { lift: H + 6, w: 0, pitch: 4 }), 4, -3);
S.farBack = onBoxTall(fl(BX - 26, -9, { lift: H + 9, w: 0, pitch: 14 }), 14, -8);
S.farReach = onBox(fl(BF + 8, -9, { lift: 9, w: 0, pitch: 45 }), 62, -16, 26);
S.split0 = deep(12, -10); S.split1 = deep(45, -9); S.split2 = deep(75, -8); S.split3 = deep(+(process.env.DK ?? 95), -8);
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
poses.touch = P(rollL(S.touch, 60)); // the ball of the foot touches down: pure roll keys (no contact blend) until the heel is down // heel lowering after the touch-down
// while the right knee swings up and down beside the bench the arms hang a little wider so the dumbbells clear the thigh
for (const [k, out] of [['split1', 11], ['split2', 11], ['split3', 11], ['rUp', 11], ['rHigh', 11], ['rPrePlant', 11], ['rLift', 11], ['rBack', 11], ['rPre', 10]]) { poses[k] = B.armsHang(poses[k], { out }); delete poses[k].__armCost; }
const KF = [['stand', 0], ['stand', 0.8], ['rUp', 0.98], ['rHigh', 1.16], ['rPrePlant', 1.32], ['plant', 1.45],
  ['pushRoll', 1.55], ['pushRoll2', 1.61], ['pushRoll3', 1.67], ['pushA', 1.73], ['drive', 1.9], ['leftUp', 2.05], ['hover', 2.2],
  ['farBack', 2.5], ['farReach', 2.85], ['split0', 3.15], ['split0', 3.2],
  ['split1', 3.55], ['split2', 3.95], ['split3', 4.3], ['split3', 4.45], ['split2', 4.75], ['split1', 5.05], ['split0', 5.35],
  ['farReach', 5.7], ['farBack', 6.05], ['hover', 6.3],
  ['leftBack', 6.6], ['reach', 7.0], ['touch', 7.2], ['roll1', 7.28], ['roll2', 7.36], ['roll3', 7.44], ['back', 7.55], ['rLift', 7.75], ['rBack', 7.95], ['rPre', 8.1], ['stand', 8.25], ['stand', 9.0]];
const keyframes = KF.map(([pose, t]) => ({ t, pose }));
meta.timeline.duration = 9.0;
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
ex.props = [benchProp, B.heldProp('r'), B.heldProp('l')];
const HOLDS = [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }];
const db = B.dbLoop(ex, HOLDS, ['thigh', 'quad', 'buttock', 'pelvis', 'shank', 'calf', 'foot'], { box: { center: benchProp.center, size: [benchProp.size[0] + 80, H, benchProp.size[2]] } });
const rep = F.report(ex);
const W = (k) => F.fk(poses[k]), Wp = W('plant'), Wt = W('top'), Wr = W('touch'), Ws = W('stand');
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Box height', 'setup', `${H} cm step box, near edge ${EDGE} cm in front of the ankles`); set('Box height', 'peak', 'Whole front foot on the box top');
const Wd = W('split3'); set('Split squat depth', 'setup', `Back foot on its ball ${r1(BX - BF)} cm behind the front ankle`); set('Split squat depth', 'peak', `Front knee ≈${Math.round(F.kneeOf(Wd, 'r'))}°, back knee ≈${Math.round(F.kneeOf(Wd, 'l'))}°, ${r1(Wd.knee_l.p[1])} cm above the floor`);
set('Lead knee flexion (foot on bench)', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Lead knee flexion (foot on bench)', 'peak', `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wt, 'r'))}° standing on top`);
set('Lead hip flexion (foot on bench)', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Lead hip flexion (foot on bench)', 'peak', `≈${Math.round(poses.plant.ch.hip_r.flex)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wp))}° at the start of the drive, ≈${Math.round(F.trunkLean(Wr))}° at the left touch-down`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step up 0.65 s, drive 0.75 s, step back 0.95 s, 1.1 s down, 0.9 s up, back onto the box 0.95 s, step down 1.6 s');

const info = Object.fromEntries(['plant', 'drive', 'farReach', 'split0', 'split3', 'touch', 'back'].map((k) => [k, { kR: Math.round(F.kneeOf(W(k), 'r')), dR: r1(dorsiOf(W(k), 'r')), com: com(W(k)).map(Math.round) }]));
console.log(`Dumbbell Step up Split Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(info)}\n  ${JSON.stringify(db)}`);
if (db.dbFloor < 0 || db.dbClear < -0.5 || db.dbBox < 0) { console.error('FAIL: dumbbell passes through the legs, the bench or the floor'); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
const lim = require('./families/b6-03').limits(ex); if (Object.keys(lim).length) { console.error('FAIL: joint limits ' + JSON.stringify(lim)); process.exitCode = 1; }
