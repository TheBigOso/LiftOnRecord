// Dumbbell Step-up Single Leg Balance with Bicep Curl:
// the dumbbell step-up of author-dumbbell-step-up.js (45 cm flat bench, right foot leads) with the arms
// hanging palms forward; at the top the left knee drives up to hip height and stays there: balancing on the right leg, both
// dumbbells curl to the shoulders and lower, then the left foot steps down behind and the right foot follows. Arm states
// as author-dumbbell-biceps-curl.js (b3-curls setArm), a little wider at the bottom so the dumbbells clear the thighs.
// Authored right (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const B = require('./families/b3-legs');
const meta = require('./meta/dumbbell-step-up-single-leg-balance-with-bicep-curl.json');
const C = require('./families/b3-curls');
const E = (k, d) => +(process.env[k] ?? d);
const BOT = { plane: E('BP', 10), elev: E('BE', 22), flex: 8, pron: 6 }, TOP = { plane: 85, elev: 18, flex: 132, pron: 0 };
const curlAt = (f) => { const m = C.mixArm(BOT, TOP, f); m.flex = BOT.flex + (TOP.flex - BOT.flex) * f; return m; };
const armsCurl = (f) => (p) => { const q = clone(p); for (const s of ['r', 'l']) { const a = curlAt(f); C.setArm(q, s, { plane: a.plane, elev: a.elev, axial: -a.plane, flex: a.flex, pron: a.pron }); q.ch[`sc_${s}`] = { protract: 0, elevate: 0 }; } return q; };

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
const hang = armsCurl(0);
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
poses.touch = P(rollL(S.touch, 60)); // the ball of the foot touches down: pure roll keys (no contact blend) until the heel is down // heel lowering after the touch-down
// while the right knee swings up and down beside the bench the arms hang a little wider so the dumbbells clear the thigh
// balance with the left knee up (the leftUp body) while both arms curl
const BAL = onBoxTall(fl(E('LX', 24), -9, { lift: E('LY', 52), w: 0, pitch: 10 }), 4, -3);
for (const [k, f] of [['bal', 0], ['c50', 0.5], ['ctop', 1], ['c66', 0.66], ['c33', 0.33]]) poses[k] = P(Object.assign({}, BAL, { arms: armsCurl(f) }));
poses.csq = clone(poses.ctop); for (const s of ['r', 'l']) poses.csq.ch[`elbow_${s}`].flex = r1(poses.csq.ch[`elbow_${s}`].flex + 2);
const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 0.98, pose: 'rUp' }, { t: 1.16, pose: 'rHigh' }, { t: 1.32, pose: 'rPrePlant' }, { t: 1.45, pose: 'plant' },
  { t: 1.6, pose: 'plant' }, { t: 1.66, pose: 'pushRoll' }, { t: 1.72, pose: 'pushRoll2' }, { t: 1.78, pose: 'pushRoll3' }, { t: 1.84, pose: 'pushA' }, { t: 2.0, pose: 'drive' }, { t: 2.22, pose: 'leftUp' }, { t: 2.4, pose: 'bal' },
  { t: 2.6, pose: 'bal' }, { t: 3.1, pose: 'c50' }, { t: 3.6, pose: 'ctop' }, { t: 3.9, pose: 'csq' }, { t: 4.3, pose: 'c66' }, { t: 4.65, pose: 'c33' }, { t: 5.0, pose: 'bal' },
  { t: 5.3, pose: 'leftBack' }, { t: 5.85, pose: 'reach' }, { t: 6.05, pose: 'touch' }, { t: 6.13, pose: 'roll1' }, { t: 6.21, pose: 'roll2' }, { t: 6.29, pose: 'roll3' },
  { t: 6.4, pose: 'back' }, { t: 6.6, pose: 'rLift' }, { t: 6.82, pose: 'rBack' }, { t: 7.0, pose: 'rPre' }, { t: 7.15, pose: 'stand' }, { t: 8.0, pose: 'stand' }];
for (const k of ['leftPre', 'top', 'shiftR']) delete poses[k];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
ex.props = [benchProp, B.heldProp('r'), B.heldProp('l')];
const HOLDS = [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }];
const db = B.dbLoop(ex, HOLDS, ['thigh', 'quad', 'buttock', 'pelvis', 'shank', 'calf', 'foot'], { box: { center: benchProp.center, size: [benchProp.size[0] + 80, H, benchProp.size[2]] } });
const rep = F.report(ex);
const W = (k) => F.fk(poses[k]), Wp = W('plant'), Wt = W('bal'), Wr = W('touch'), Ws = W('stand');
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Bench height', 'setup', `${H} cm flat bench, near end ${EDGE} cm in front of the ankles`); set('Bench height', 'peak', 'Whole foot on the bench pad');
set('Lead knee flexion (foot on bench)', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Lead knee flexion (foot on bench)', 'peak', `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wt, 'r'))}° balancing on top (left hip ≈${Math.round(poses.bal.ch.hip_l.flex)}°)`);
set('Lead hip flexion (foot on bench)', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Lead hip flexion (foot on bench)', 'peak', `≈${Math.round(poses.plant.ch.hip_r.flex)}° (joint channel, as in the HUD)`);
set('Lead knee while', 'setup', '–'); set('Lead knee while', 'peak', `≈${Math.round(F.kneeOf(Wr, 'r'))}° when the left toes touch down`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wp))}° at the start of the drive, ≈${Math.round(F.trunkLean(Wr))}° at the left touch-down`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step up 0.65 s, drive 0.9 s, balance and curl 2.6 s (1 s up, 0.3 s squeeze, 1.1 s down), step down 1.4 s, right foot down 0.75 s');

const info = Object.fromEntries(['plant', 'pushA', 'drive', 'reach', 'touch', 'back'].map((k) => [k, { kR: Math.round(F.kneeOf(W(k), 'r')), dR: r1(dorsiOf(W(k), 'r')), com: com(W(k)).map(Math.round) }]));
const cr = C.loopCheck(ex, {});
console.log(`curl clearance ${JSON.stringify(cr.body)}`);
console.log(`Dumbbell Step-up Single Leg Balance with Bicep Curl: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(info)}\n  ${JSON.stringify(db)}`);
if (db.dbFloor < 0 || db.dbClear < -0.5 || db.dbBox < 0) { console.error('FAIL: dumbbell passes through the legs, the bench or the floor'); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
