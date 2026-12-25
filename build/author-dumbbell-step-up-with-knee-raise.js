// Dumbbell Step-up with Knee Raise:
// stand facing the end of a flat 45 cm bench with a dumbbell hanging in each hand
// (neutral grip, arms hanging straight down). Lift the right foot onto the bench, drive through it to stand up (the left
// heel peels up and the left knee keeps driving up to hip height in front: thigh level, knee raise held for a moment), set
// the left foot down on the bench, stand tall, then step the left foot down behind (the right leg lowers the body,
// the left lands on the ball of the foot and rolls the heel down) and bring the right foot down beside it. The right leg
// leads the whole loop (authored right; the player mirrors). Built on the dumbbell step-up author (same keys) plus the
// knee-raise keys.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const B = require('./families/b3-legs');
const X = require('./families/b8-47');
const meta = X.derive({
  base: 'dumbbell-step-up', id: 'dumbbell-step-up-with-knee-raise', name: 'Dumbbell Step-up with Knee Raise', url: '',
  aliases: ['Step-up to knee drive', 'Dumbbell step-up knee-up', 'Bench step-up with knee raise', 'Weighted step-up and knee drive'],
  bodyPart: 'Hips and thighs (glutes, quadriceps)', difficulty: 'Intermediate',
  muscles: { synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l', 'hip_flexors_l'] },
  act: { hip_flexors_l: [0.08, 0.6] }, notes: { hip_flexors_l: 'Drive the trailing knee up to hip height and hold it there.', glute_med_r: 'Keeps the pelvis level while you balance on the right leg with the left knee up.' },
  phases: [['setup', 'Stand facing the bench', 0.8, 'natural', 'Stand tall facing the end of the bench, a dumbbell in each hand at the sides.', 0.1],
    ['stepUp', 'Right foot onto the bench', 0.7, 'inhale', 'Place the whole right foot on the bench, knee over the middle of the foot.', 0.4],
    ['drive', 'Drive up, knee up', 0.85, 'exhale', 'Breathe out and drive through the right heel to stand up, driving the left knee up in front to hip height.', 1],
    ['knee', 'Hold the knee raise', 0.6, 'hold', 'Balance on the right leg for a moment, left thigh level, standing tall.', 0.8],
    ['top', 'Foot down on the bench', 0.6, 'natural', 'Set the left foot down beside the right on the bench.', 0.4],
    ['lower', 'Left foot steps down', 1.55, 'inhale', 'Breathe in and step the left foot down behind you slowly; the right leg does the lowering.', 0.6],
    ['stepDown', 'Right foot steps down', 0.75, 'natural', 'Bring the right foot down beside the left.', 0.2],
    ['reset', 'Reset', 1.55, 'natural', 'Reset and repeat on the same leg, then switch legs.', 0.1]],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.5, to: 2.35, label: 'Hips rise up and forward over the bench foot' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [105, 130], label: 'Lead knee on the bench' }],
  kin: { 'Knee raise': { norm: 'Trailing thigh about level (hip flexion about 85-100 degrees), knee bent about 90-105 degrees (clinical opinion).', sources: [] } },
  mistakes: [['Pushing off hard with the back foot', 'Let the front leg do the work; the back foot only follows.'], ['Leaning back as the knee comes up', 'Stay tall over the stance foot; brace the trunk.'], ['Front knee caving in', 'Keep the knee over the middle of the foot.'], ['Dropping straight down on the way back', 'Step down slowly; take about 1.5 s.']],
  safety: { progressions: ['Heavier dumbbells.', 'Higher box.', 'Longer hold in the knee raise.'], regressions: ['Bodyweight step-up with knee raise.', 'Lower box.', 'Dumbbell step-up without the knee raise.'] },
});

const F = makeSingle({ toe: 6, half: 9 });
// flat bench, seat end toward the athlete (back pad continuing away along +X); its near edge 22 cm in front of the ankles
const EDGE = 22, benchProp = Object.assign(clone(meta.props.find((p) => p.kind === 'bench')), { backSide: 1 });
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
S.kneeUp = onBoxTall(fl(BX + 34, -9, { lift: H + 44, w: 0, pitch: -6 }), 4, -2);  // left thigh level in front, knee about 90
S.kneeHold = onBoxTall(fl(BX + 34, -9, { lift: H + 45, w: 0, pitch: -6 }), 5, -2);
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
for (const [k, out] of [['kneeUp', 11], ['kneeHold', 11], ['rUp', 11], ['rHigh', 11], ['rPrePlant', 11], ['rLift', 11], ['rBack', 11], ['rPre', 10]]) { poses[k] = B.armsHang(poses[k], { out }); delete poses[k].__armCost; }
const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 0.98, pose: 'rUp' }, { t: 1.16, pose: 'rHigh' }, { t: 1.32, pose: 'rPrePlant' }, { t: 1.45, pose: 'plant' },
  { t: 1.6, pose: 'plant' }, { t: 1.66, pose: 'pushRoll' }, { t: 1.72, pose: 'pushRoll2' }, { t: 1.78, pose: 'pushRoll3' }, { t: 1.84, pose: 'pushA' }, { t: 2.0, pose: 'drive' }, { t: 2.18, pose: 'leftUp' }, { t: 2.35, pose: 'kneeUp' }, { t: 2.95, pose: 'kneeHold' }, { t: 3.3, pose: 'leftUp' }, { t: 3.42, pose: 'leftPre' }, { t: 3.55, pose: 'top' },
  { t: 3.7, pose: 'top' }, { t: 3.85, pose: 'shiftR' }, { t: 4.15, pose: 'leftBack' }, { t: 4.7, pose: 'reach' }, { t: 4.9, pose: 'touch' }, { t: 4.98, pose: 'roll1' }, { t: 5.06, pose: 'roll2' }, { t: 5.14, pose: 'roll3' },
  { t: 5.25, pose: 'back' }, { t: 5.45, pose: 'rLift' }, { t: 5.67, pose: 'rBack' }, { t: 5.85, pose: 'rPre' }, { t: 6.0, pose: 'stand' }, { t: 7.4, pose: 'stand' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
ex.props = [benchProp, B.heldProp('r'), B.heldProp('l')];
const HOLDS = [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }];
const db = B.dbLoop(ex, HOLDS, ['thigh', 'quad', 'buttock', 'pelvis', 'shank', 'calf', 'foot'], { box: { center: benchProp.center, size: [benchProp.size[0] + 80, H, benchProp.size[2]] } });
const rep = F.report(ex);
const W = (k) => F.fk(poses[k]), Wp = W('plant'), Wt = W('top'), Wr = W('touch'), Ws = W('stand');
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Bench height', 'setup', `${H} cm flat bench, near end ${EDGE} cm in front of the ankles`); set('Bench height', 'peak', 'Whole foot on the bench pad');
set('Lead knee flexion (foot on bench)', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Lead knee flexion (foot on bench)', 'peak', `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wt, 'r'))}° standing on top`);
set('Lead hip flexion (foot on bench)', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Lead hip flexion (foot on bench)', 'peak', `≈${Math.round(poses.plant.ch.hip_r.flex)}° (joint channel, as in the HUD)`);
set('Lead knee while', 'setup', '–'); set('Lead knee while', 'peak', `≈${Math.round(F.kneeOf(Wr, 'r'))}° when the left toes touch down`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wp))}° at the start of the drive, ≈${Math.round(F.trunkLean(Wr))}° at the left touch-down`);
const Wk = W('kneeUp'); set('Knee raise', 'setup', 'Left foot on the floor'); set('Knee raise', 'peak', `Left hip ≈${Math.round(poses.kneeUp.ch.hip_l.flex)}°, knee ≈${Math.round(F.kneeOf(Wk, 'l'))}°, knee ${r1(Wk.knee_l.p[1] - Wk.hip_l.p[1])} cm from hip height; held 0.6 s`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step up 0.65 s, drive and knee up 0.9 s, hold 0.6 s, foot to the bench 0.6 s, step down 1.55 s, right foot down 0.75 s');

const info = Object.fromEntries(['plant', 'pushA', 'drive', 'reach', 'touch', 'back'].map((k) => [k, { kR: Math.round(F.kneeOf(W(k), 'r')), dR: r1(dorsiOf(W(k), 'r')), com: com(W(k)).map(Math.round) }]));
console.log(`Dumbbell Step-up with Knee Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(info)}\n  ${JSON.stringify(db)}`);
if (db.dbFloor < 0 || db.dbClear < -0.5 || db.dbBox < 0) { console.error('FAIL: dumbbell passes through the legs, the bench or the floor'); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
const lim = require('./families/b6-03').limits(ex); if (Object.keys(lim).length) { console.error('FAIL: joint limits ' + JSON.stringify(lim)); process.exitCode = 1; }
