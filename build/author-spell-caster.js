// Spell Caster: stand with the
// feet wide, a dumbbell in each hand (palms in). Start with both dumbbells beside the left hip, trunk turned to the
// left; keeping the arms long, swing both dumbbells up and across the body to the right side at about shoulder height,
// turning the trunk and hips to the right (thumbs end up, the dumbbells side by side); pause; sweep them back down to the
// left hip under control. Authored this way round (the player mirrors for the other side). Body turn from b6-07
// turnStand (as author-dumbbell-wood-chop.js); each arm solved onto its own grip path with b6-07 bestArm.
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/b6-07');
const K = require('./families/b4-squats2');
const DBH = require('./families/dumbbell');
const BL = require('./families/b3-legs');
const X = require('./families/b8-19');
const m = X.meta({
  id: 'spell-caster', name: 'Spell Caster', url: '',
  aliases: ['Dumbbell spell caster', 'Dumbbell hip-to-shoulder rotational swing', 'Two-dumbbell cross-body sweep'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: ['Shoulders (front deltoid)', 'Hips (glutes)', 'Upper back'], equipment: ['Dumbbell (two, light)'], difficulty: 'Intermediate',
  mechanics: 'Compound (rotation with straight arms)', plane: 'Multiplanar', laterality: 'One side per set (the player mirrors)', side: 'right',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'glute_max_l', 'glute_med_r'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'quads_r', 'quads_l'] },
  notes: { obliques_r: 'Rotate the trunk and control the turn; the obliques are the main trunk rotators (McGill 1998; Konrad 2001 measured rotational trunk work).', obliques_l: 'Rotate the trunk and control the turn (McGill 1998; Konrad 2001).', core: 'Braces the trunk through the turn.', ant_deltoid_r: 'Lifts the straight arm toward shoulder height.', ant_deltoid_l: 'Lifts the crossing arm toward shoulder height.', lat_deltoid_r: 'Holds the arm out at the top.', glute_max_l: 'Drives the hip turn from the back leg.', glute_med_r: 'Steadies the pelvis as the hips turn.', spinal_extensors_r: 'Keep the spine tall.', spinal_extensors_l: 'Keep the spine tall.', upper_traps_r: 'Steady the shoulder girdle.', upper_traps_l: 'Steady the shoulder girdle.', forearm_flexors_r: 'Grip.', forearm_flexors_l: 'Grip.', quads_r: 'Hold the soft knee bend.', quads_l: 'Hold the soft knee bend.' },
  breathing: ['Breathe out as you swing up and across, in as you lower.', 'About 1 s up, short pause, 1.4 s down'],
  rx: ['2-3', '8-12 per side', '1-0.3-1.5-0', '2 times a week', 'Light dumbbells only; add reps, then a small step in load.'],
  phases: [['setup', 'Dumbbells at the left hip', 0, 0.5, 'inhale', 0.25, 'Stand with the feet wide, knees soft, a dumbbell in each hand. Turn to the left and hold both dumbbells beside the left hip, arms long.'],
    ['swing', 'Swing up and across', 0.5, 1.5, 'exhale', 0.9, 'Keeping the arms long, swing both dumbbells up and across the body to the right side at about shoulder height, turning the trunk and hips to the right.'],
    ['top', 'Pause', 1.5, 1.8, 'hold', 0.8, 'Pause with the dumbbells side by side at shoulder height; ribs down.'],
    ['lower', 'Sweep back down', 1.8, 3.2, 'inhale', 0.55, 'Sweep the dumbbells back down and across to the left hip under control.'],
    ['reset', 'Reset', 3.2, 3.6, 'natural', 0.25, 'Reset the brace and repeat; switch sides each set.']],
  mistakes: [['Yanking with the lower back', 'Turn from the hips and mid back together; brace first.'], ['Bending the elbows into a curl', 'Keep the arms long; the trunk turn moves the weights.'], ['Heavy dumbbells and fast momentum', 'Go light and control the way down.'], ['Feet sliding or twisting', 'Wide stance, feet planted; let the back heel turn a little if needed.']],
  kin: [['Trunk rotation', 'About 40-60 degrees each way between the hip and the shoulder (clinical opinion; McGill 1998 on trunk rotation loading)', ['mcgill1998']], ['Dumbbell path', 'Diagonal from beside one hip to about shoulder height on the other side (clinical opinion)', []], ['Elbows', 'Long arms, elbows soft (clinical opinion)', []], ['Knee flexion', 'Soft knees through the turn (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1.5 s down (clinical opinion)', []]],
  sources: ['mcgill1998', 'konrad2001'],
  safety: { cautions: ['Low back pain with rotation: shorten the arc or skip.', 'Swing only as fast as you can stop.'], modify: ['One dumbbell held in both hands.'], regressions: ['Standing trunk rotation with no weight.', 'Cable or band woodchop.'], progressions: ['Slower lowering (3 s).', 'Slightly heavier dumbbells.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.5, label: 'Hip to the opposite shoulder' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'kneeFlexion',
});
const YAW = +(process.env.YAW ?? 18), ROT = +(process.env.ROT ?? 30);
const ease = (f) => f * f * (3 - 2 * f), lerp = (a, b, f) => a + (b - a) * f;
function bodyAt(u) {
  return G.turnStand({ stance: 22, toe: 12, knee: lerp(+(process.env.KL ?? 18), 6, u), kneeSide: 'min', yaw: lerp(-YAW, YAW, u), pitch: lerp(-8, 0, u), rot: lerp(-ROT, ROT, u), lat: lerp(4, -4, u), flex: lerp(4, 0, u), shiftZ: lerp(-3, 3, u), sc: { protract: r1(lerp(8, 6, u)), elevate: r1(lerp(0, 8, u)) } });
}
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d), sn = Math.sin(th); return sn < 1e-6 ? a : V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
const LOW = V.norm(JSON.parse(process.env.LOWD || '[30, -50, -20]')), HIGH = V.norm(JSON.parse(process.env.HIGHD || '[46, -2, 34]'));
const RAD = (u) => lerp(+(process.env.RL ?? 50), +(process.env.RH ?? 46), u), SEP = +(process.env.SEP ?? 9);
const SEEDS = [{ plane: 90, elev: 30, axial: 0, pron: 90, flex: 10 }, { plane: 120, elev: 40, axial: -20, pron: 120, flex: 10 }, { plane: 60, elev: 80, axial: -40, pron: 150, flex: 10 }, { plane: 130, elev: 80, axial: 0, pron: 170, flex: 10 }, { plane: 20, elev: 20, axial: 20, pron: 60, flex: 10 }];
const N = 8, poses = {}, err = {};
let gR = { plane: 120, elev: 30, axial: -20, pron: 150, flex: 8 }, gL = { plane: 40, elev: 15, axial: 0, pron: 150, flex: 8 };
for (let i = 0; i <= N; i++) {
  const u = i / N, k = ease(u), b = bodyAt(k), W = L.fk(b.pose, b.contacts), dir = slerp(LOW, HIGH, k);
  // neutral grip: thumbs forward beside the hip, turning to thumbs up at the top; the hands sit side by side, square to
  // the arms and the handles, so the two dumbbells stay parallel
  const thumb0 = slerp([1, 0, 0], [0, 1, 0], k), thumb = V.norm(V.sub(thumb0, V.scale(dir, V.dot(thumb0, dir))));
  const sep = V.norm(V.cross(dir, thumb)), c = V.add(midSh(W), V.scale(dir, RAD(k)));
  const gripR = V.add(c, V.scale(sep, SEP)), gripL = V.sub(c, V.scale(sep, SEP));
  const axis = thumb;
  let p = G.bestArm(b.pose, b.contacts, 'r', { grip: gripR, axis, wGrip: 4 }, gR, SEEDS); const eR = p.__err; delete p.__err;
  gR = { plane: p.ch.shoulder_r.plane, elev: p.ch.shoulder_r.elev, axial: p.ch.shoulder_r.axial, pron: p.ch.wrist_r.pron, flex: p.ch.elbow_r.flex };
  p = G.bestArm(p, b.contacts, 'l', { grip: gripL, axis, wGrip: 4 }, gL, SEEDS); const eL = p.__err; delete p.__err;
  gL = { plane: p.ch.shoulder_l.plane, elev: p.ch.shoulder_l.elev, axial: p.ch.shoulder_l.axial, pron: p.ch.wrist_l.pron, flex: p.ch.elbow_l.flex };
  poses[`k${i}`] = p; err[`k${i}`] = [+eR.grip.toFixed(2), +eL.grip.toFixed(2)];
}
poses.hold = clone(poses[`k${N}`]);
const names = Array.from({ length: N + 1 }, (_, i) => `k${i}`);
const keyframes = [{ t: 0, pose: 'k0' }, ...G.timesEven(0.5, 1.5, names), { t: 1.8, pose: 'hold' }, ...G.timesEven(1.8, 3.2, ['hold', ...names.slice(0, N).reverse()]).slice(1), { t: 3.6, pose: 'k0' }];
const contacts = bodyAt(0).contacts;
const ex = X.H.assemble(m, { contacts, poses, keyframes, props: [BL.heldProp('r'), BL.heldProp('l')] });
// dumbbell-to-dumbbell clearance (segment distance minus the plate radii)
const segD = (a0, a1, b0, b1) => { let best = 1e9; for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) best = Math.min(best, V.len(V.sub(V.add(a0, V.scale(V.sub(a1, a0), i / 10)), V.add(b0, V.scale(V.sub(b1, b0), j / 10))))); return best; };
let pair = 1e9;
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'], probe: (W) => { const a = DBH.dumbbellAt(W, 'r', 'handle'), b = DBH.dumbbellAt(W, 'l', 'handle'); pair = Math.min(pair, segD(a.ends[0], a.ends[1], b.ends[0], b.ends[1]) - a.r - b.r); } });
const W0 = L.fk(poses.k0, contacts), W1 = L.fk(poses[`k${N}`], contacts);
const shTurn = (W) => { const d = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-d[0], d[2]) / G.D2R; };
const db = (W) => DBH.dumbbellAt(W, 'r', 'handle').c;
X.H.kin(ex, {
  'Trunk rotation': [`Shoulders turned ${G.deg(-shTurn(W0))} to the left`, `${G.deg(shTurn(W1))} to the right at the top`],
  'Dumbbell path': [`Beside the left hip, ${Math.round(db(W0)[1])} cm up`, `Right side at about shoulder height, ${Math.round(db(W1)[1])} cm up (shoulders at ${Math.round(W1.shoulder_r.p[1])} cm)`],
  Elbows: [`${G.deg(G.elbowAng(W0, 'r'))} R / ${G.deg(G.elbowAng(W0, 'l'))} L`, `${G.deg(G.elbowAng(W1, 'r'))} R / ${G.deg(G.elbowAng(W1, 'l'))} L (arms long)`],
  'Knee flexion': [`${G.deg(BL.kneeOf ? BL.kneeOf(W0, 'r') : 0)}`, 'Knees straighten slightly as you turn up'],
  Tempo: ['Hold 0.5 s at the hip', '1 s up and across, 0.3 s pause, 1.4 s down'],
});
const fails = [];
if (rep.clear.d < -0.5 || rep.dbFloor < 0) fails.push(`dumbbell clearance ${JSON.stringify(rep.clear)}`);
if (pair < 0) fails.push(`dumbbells touch ${pair.toFixed(1)}`);
if (rep.jump.v > 6) fails.push(`jump ${JSON.stringify(rep.jump)}`);
const bigErr = Object.entries(err).filter(([, e]) => e[0] > 2 || e[1] > 2); if (bigErr.length) fails.push(`grip err ${JSON.stringify(bigErr)}`);
X.H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, pair: +pair.toFixed(1), jump: rep.jump, err }, fails });
