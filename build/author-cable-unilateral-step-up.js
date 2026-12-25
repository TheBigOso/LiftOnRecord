// Cable Unilateral Step-up: stand facing the end
// of a flat 45 cm bench with a cable tower beyond it. The left hand holds a D-handle on the cable from a low pulley past
// the far end of the bench (offset, one-sided load, arm hanging long; the right arm hangs free). Lift the right foot onto
// the bench, drive through it to stand up (the left heel peels up and the left foot follows), stand tall, then step the
// left foot down behind (the right leg lowers the body) and bring the right foot down beside it. The right leg leads the
// whole loop (authored right; the player mirrors). The leg motion is the dumbbell step-up's (author-dumbbell-step-up.js,
// build/families/single.js); the load is a single cable handle (EQ.cableTower) instead of two dumbbells.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const B = require('./families/b3-legs');
const EQ = require('./families/equip');
const HP = require('./families/hips');
const M = require('./families/b7-05');
const ID = 'cable-unilateral-step-up';
const meta = M.meta({
  id: ID, name: 'Cable Unilateral Step-up', url: '',
  aliases: ['Single-arm cable step-up', 'Offset cable step-up', 'One-hand cable bench step-up'], bodyPart: 'Hips and thighs (gluteus maximus, quadriceps)', secondary: ['Hamstrings', 'Calves', 'Core (anti-lateral flexion)'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Compound', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_l', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'obliques_r', 'obliques_l', 'forearm_flexors_l', 'upper_traps_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Extend the lead knee to lift the body onto the bench (hiplunge2009; Smutnick 2009).', glute_max_r: 'Extends the lead hip; more with a forward trunk lean (hiplunge2009).', hamstrings_r: 'Assist hip extension (clinical opinion).', adductors_r: 'Assist hip extension from deep flexion (clinical opinion).', calves_l: 'Push off from the floor foot (clinical opinion).', calves_r: 'Steady the lead foot (clinical opinion).', glute_med_r: 'Holds the pelvis level over the lead leg (hiplunge2009).', core: 'Keeps the trunk upright against the one-sided cable (clinical opinion).', obliques_r: 'Resist the pull to the left (clinical opinion).', obliques_l: 'Resist the pull to the left (clinical opinion).', forearm_flexors_l: 'Grip the handle (clinical opinion).', upper_traps_l: 'Hold the loaded shoulder level (clinical opinion).', hip_flexors_l: 'Lengthen at the bottom of the step down (clinical opinion).' },
  breathing: { pattern: 'Exhale as you drive up, inhale as you step down.', cadence: 'About 1.7 s up, 0.75 s tall, 2.3 s down' },
  rx: { sets: '3-4', reps: '8-12 per leg', tempo: '1-1-2-0', rest: '60-90 s', progression: 'Add a plate on the stack, or raise the step a little' },
  phases: [
    { id: 'setup', label: 'Stand facing the bench', end: 0.8, cue: 'Stand facing the bench, the cable handle in the left hand, arm long, shoulders level.', w: 0.15 },
    { id: 'stepUp', label: 'Right foot onto the bench', end: 1.5, cue: 'Place the whole right foot on the bench.', w: 0.3 },
    { id: 'drive', label: 'Drive up', end: 2.55, breath: 'exhale', cue: 'Breathe out and drive through the right heel to stand tall on the bench; do not push off the back foot.', w: 1 },
    { id: 'top', label: 'Stand tall on the bench', end: 3.3, cue: 'Stand tall, shoulders level against the cable.', w: 0.5 },
    { id: 'lower', label: 'Left foot steps down', end: 4.85, breath: 'inhale', cue: 'Breathe in and lower the left foot to the floor slowly with the right leg.', w: 0.8 },
    { id: 'stepDown', label: 'Right foot steps down', end: 5.6, cue: 'Bring the right foot down beside the left.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 7.0, cue: 'Reset tall; repeat, then switch legs and hands.', w: 0.15 },
  ],
  mistakes: [['Leaning toward the cable', 'Keep the shoulders level; brace the trunk.'], ['Pushing off the floor foot', 'Let the lead leg do the work.'], ['Knee caving in', 'Keep the knee over the middle toes.'], ['Dropping down fast', 'Lower in about 1.5 s.']],
  kin: [['Bench height', 'Knee-height step, about 40-50 cm (clinical opinion; Smutnick 2009)', ['smutnick2009']], ['Lead knee flexion (foot on bench)', 'About 90-110 degrees at foot strike on a knee-height step (Smutnick 2009)', ['smutnick2009']], ['Lead hip flexion (foot on bench)', 'About 70-90 degrees at foot strike (Smutnick 2009)', ['smutnick2009']], ['Lead knee while stepping down', 'Bends deepest as the floor foot touches down (clinical opinion)', []], ['Trunk inclination', 'Slight forward lean favours the glutes (hiplunge2009)', ['hiplunge2009']], ['Tempo', 'Controlled up and down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench that will not tip or slide.', 'Keep the cable path clear of the bench edge.'], modify: ['Knee discomfort: lower step.'], regressions: ['Bodyweight step-up.'], progressions: ['Heavier stack.', 'Higher step.'] },
  act: { quads_r: [0.08, 0.72], glute_max_r: [0.06, 0.62], hamstrings_r: [0.05, 0.3], adductors_r: [0.04, 0.25], calves_l: [0.08, 0.3], calves_r: [0.08, 0.25], glute_med_r: [0.1, 0.42], core: [0.12, 0.3], obliques_r: [0.1, 0.34], obliques_l: [0.1, 0.26], forearm_flexors_l: [0.2, 0.32], upper_traps_l: [0.15, 0.28] },
  props: [{ id: 'bench', kind: 'bench', center: [62, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: 1 }],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 2.55, label: 'Lead knee' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 100, max: 140 } },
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
for (const [k, out] of [['rUp', 11], ['rHigh', 11], ['rPrePlant', 11], ['rLift', 11], ['rBack', 11], ['rPre', 10]]) { poses[k] = B.armsHang(poses[k], { out }); delete poses[k].__armCost; }
const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 0.98, pose: 'rUp' }, { t: 1.16, pose: 'rHigh' }, { t: 1.32, pose: 'rPrePlant' }, { t: 1.45, pose: 'plant' },
  { t: 1.6, pose: 'plant' }, { t: 1.66, pose: 'pushRoll' }, { t: 1.72, pose: 'pushRoll2' }, { t: 1.78, pose: 'pushRoll3' }, { t: 1.84, pose: 'pushA' }, { t: 2.0, pose: 'drive' }, { t: 2.22, pose: 'leftUp' }, { t: 2.42, pose: 'leftPre' }, { t: 2.55, pose: 'top' },
  { t: 3.3, pose: 'top' }, { t: 3.45, pose: 'shiftR' }, { t: 3.75, pose: 'leftBack' }, { t: 4.3, pose: 'reach' }, { t: 4.5, pose: 'touch' }, { t: 4.58, pose: 'roll1' }, { t: 4.66, pose: 'roll2' }, { t: 4.74, pose: 'roll3' },
  { t: 4.85, pose: 'back' }, { t: 5.05, pose: 'rLift' }, { t: 5.27, pose: 'rBack' }, { t: 5.45, pose: 'rPre' }, { t: 5.6, pose: 'stand' }, { t: 7.0, pose: 'stand' }];
const ex = HP.module_(meta, F.contacts, poses, keyframes);
// low pulley past the far end of the bench (seat 40 + back pad 80), in line with the left hand
const Wst = F.fk(poses.stand), PULLEY = [r1(EDGE + 120 + 30), 20, r1(Wst.wrist_l.p[2] - 4)];
ex.props = [benchProp, EQ.cableTower(PULLEY, { offset: [12, 0], id: 'tower' }), { id: 'handle_l', kind: 'cable', attachment: 'handle', anchor: PULLEY, attach: { joint: 'wrist_l' } }];
// cable clear of the body and of the bench (the pad as a box)
let benchGap = 1e9;
const lr = M.lineChecks(ex, [{ anchor: PULLEY, side: 'l' }], { planted: ['leg_r', 'leg_l'], extra: (Wx) => {
  const g = EQ.gripPoint(Wx, 'l').p; for (let i = 0; i <= 30; i++) { const q = V.add(g, V.scale(V.sub(PULLEY, g), i / 30)); if (q[0] > EDGE && q[0] < EDGE + 120) benchGap = Math.min(benchGap, Math.max(q[1] - H, Math.abs(q[2]) - benchProp.size[2] / 2)); }
} });
const db = { line: lr.lines[0], benchGap: +benchGap.toFixed(2) };
const rep = F.report(ex);
const W = (k) => F.fk(poses[k]), Wp = W('plant'), Wt = W('top'), Wr = W('touch'), Ws = W('stand');
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Bench height', 'setup', `${H} cm flat bench, near end ${EDGE} cm in front of the ankles`); set('Bench height', 'peak', 'Whole foot on the bench pad');
set('Lead knee flexion (foot on bench)', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Lead knee flexion (foot on bench)', 'peak', `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wt, 'r'))}° standing on top`);
set('Lead hip flexion (foot on bench)', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Lead hip flexion (foot on bench)', 'peak', `≈${Math.round(poses.plant.ch.hip_r.flex)}° (joint channel, as in the HUD)`);
set('Lead knee while', 'setup', '–'); set('Lead knee while', 'peak', `≈${Math.round(F.kneeOf(Wr, 'r'))}° when the left toes touch down`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wp))}° at the start of the drive, ≈${Math.round(F.trunkLean(Wr))}° at the left touch-down`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step up 0.65 s, drive 1.0 s, stand 0.75 s, step down 1.55 s, right foot down 0.75 s');
const info = Object.fromEntries(['plant', 'pushA', 'drive', 'reach', 'touch', 'back'].map((k) => [k, { kR: Math.round(F.kneeOf(W(k), 'r')), dR: r1(dorsiOf(W(k), 'r')), com: com(W(k)).map(Math.round) }]));
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(info)}\n  ${JSON.stringify(db)}`);
if (db.line.d < 0.8) M.fail(ID, 'cable passes through the body');
if (db.benchGap < 1) M.fail(ID, 'cable passes through the bench');
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
