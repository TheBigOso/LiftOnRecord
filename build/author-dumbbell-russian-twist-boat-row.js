// Dumbbell Russian Twist Boat Row: boat (V-sit) position on the mat, trunk
// leaned back about 45 degrees with a long spine, knees bent and both feet off the floor, one dumbbell held by its ends in
// both hands. Press the dumbbell straight out from the chest and row it back in, then turn the trunk to the right with the
// dumbbell at the chest and back to the middle; row again and turn to the left. Bilateral loop. Seated lean, legs and the
// two-hand dumbbell hold from author-dumbbell-russian-twist-with-legs-floor-off.js (core-b, b6-06 twoHands); the row
// changes the hold distance in front of the chest.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-b');
const M = require('./families/b5-misc');
const G = require('./families/b6-06');
const H = require('./families/b7-15');
const ENV = {};

const m = H.meta({
  id: 'dumbbell-russian-twist-boat-row', name: 'Dumbbell Russian Twist Boat Row', url: '',
  aliases: ['Boat row with Russian twist', 'V-sit dumbbell row and twist', 'Dumbbell boat pose row twist'],
  bodyPart: 'Waist (abdominals, obliques)', secondary: ['Hips (hip flexors, isometric)', 'Back (mid back)', 'Upper arms'], equipment: ['Dumbbell (one)', 'Mat'], difficulty: 'Advanced',
  mechanics: 'Compound (isometric V-sit with a row and trunk rotation)', plane: 'Multiplanar', laterality: 'Bilateral, alternating turns', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'hip_flexors*'], synergist: ['rhomboids_midtrap*', 'lats*', 'biceps*', 'post_deltoid*', 'quads*'], stabilizer: ['spinal_extensors*', 'ant_deltoid*', 'triceps*', 'pec*', 'forearm_flexors*'] },
  notes: { core: 'Holds the leaned-back V-sit (Escamilla 2006 on abdominal exercises).', obliques: 'Turn the trunk side to side (Escamilla 2006; clinical opinion).',
    hip_flexors: 'Hold the legs up off the floor (Andersson 1997).', rhomboids_midtrap: 'Pull the shoulder blades back in the row (clinical opinion).', lats: 'Assist the row (clinical opinion).' },
  breathing: ['Breathe out as you row in and as you turn; keep breathing steadily, do not hold the breath.', 'About 0.7 s out, 0.8 s in, about 1 s per turn'],
  rx: ['3', '6-8 rounds (row, turn right, row, turn left)', 'Controlled', '2 times a week', 'Heavier dumbbell, or straighter legs. Keep the spine long.'],
  phases: [['setup', 'Boat position, dumbbell at the chest', 0, 0.6, 'natural', 0.4, 'Sit, lean back about 45 degrees with a long spine, feet off the floor, dumbbell held by the ends at the chest.'],
    ['row1', 'Press out and row in', 0.6, 2.1, 'exhale', 0.8, 'Push the dumbbell straight out, then row it back to the chest, shoulder blades back.'],
    ['turnR', 'Turn right and back', 2.1, 4.0, 'exhale', 0.85, 'Turn the chest to the right with the dumbbell, then back to the middle; legs still.'],
    ['row2', 'Press out and row in', 4.0, 5.5, 'exhale', 0.8, 'Push out and row back in.'],
    ['turnL', 'Turn left and back', 5.5, 7.4, 'exhale', 0.85, 'Turn to the left and back to the middle.'],
    ['reset', 'Reset', 7.4, 8.0, 'natural', 0.4, 'Hold the boat position, breathe.']],
  mistakes: [['Rounding the back', 'Keep the chest up and the spine long; bend the knees more if needed.'], ['Feet touching down', 'Keep the feet up; lean back less if you cannot.'],
    ['Turning only the arms', 'Turn the chest with the dumbbell.'], ['Shrugging during the row', 'Pull the elbows back with the shoulders down.']],
  kin: [['Trunk lean', 'About 45 degrees back from vertical (clinical opinion)', []], ['Trunk rotation', 'About 40-45 degrees each way, mostly thoracic (Marshall 2010 on axial torque)', ['marshall2010']],
    ['Legs', 'Knees bent, feet off the floor (common coaching)', []], ['Dumbbell', 'Held by the ends, pressed out and rowed back to the chest (common coaching)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006', 'andersson1997', 'marshall2010'],
  safety: { cautions: ['Low back pain with rotation or the V-sit: skip.'], regressions: ['Feet on the floor.', 'Boat hold without the dumbbell.'], progressions: ['Heavier dumbbell.', 'Legs straighter.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 18, label: '3/4' }, front: { yaw: 90, pitch: 12, label: 'Front' } },
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.1, label: 'Out and back in' }],
  planted: [], still: ['pelvis'], measure: 'trunkFlexion',
});

const LEAN = 45, KNEE = +(ENV.KNEE || 70), FEET_UP = +(ENV.FU || 14), GAP = +(ENV.GAP || 23), ELV = +(ENV.ELV || 45), REACH = +(ENV.REACH || 40);
const sitBottom = (W) => Math.min(C.bottomOf(W, 'pelvis'), C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'));

let base = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
Object.assign(base.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 10 }, spine_t12: { rot: 0, latFlex: 0, flex: 6 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 } });
C.neck(base, 6);
const setPitch = (p, P) => { p.root.rot = { pitch: r1(P) }; return p; };
{ let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, a = C.trunkFromVertical(L.fk(setPitch(clone(base), m))); if (a < LEAN) lo = m; else hi = m; } setPitch(base, (lo + hi) / 2); }
// legs: knees bent, hips flexed until the heels sit FEET_UP cm above the floor, knees a few cm apart
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 90, abd: 3, rot: 0 }; base.ch[`knee_${s}`] = { flex: KNEE }; base.ch[`ankle_${s}`] = { dorsi: -15 }; }
base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);
for (let it = 0; it < 3; it++) {
  const heel = (W) => Math.min(C.bottomOf(W, 'foot_r'), C.bottomOf(W, 'calf_r'), C.bottomOf(W, 'shank_r'));
  let lo = 40, hi = 140; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, q = clone(base); q.ch.hip_r.flex = m; if (heel(L.fk(q)) < FEET_UP) lo = m; else hi = m; }
  base.ch.hip_r.flex = r1((lo + hi) / 2); base.ch.hip_l = clone(base.ch.hip_r);
  base.root.pos[1] = r1(base.root.pos[1] - sitBottom(L.fk(base)) + 0.2);
}
base.ch.sc_r = { protract: 8, elevate: 2 }; base.ch.sc_l = { protract: 8, elevate: 2 };

// Dumbbell centre in the upper-back (T6) frame, forward of the sternum, swung `extra` degrees further about the trunk
// axis and dropped `drop` cm toward the hip; its axis runs across the chest (turned with it).
let prev = null;
function hold(pose, extra = 0, drop = 0, reach = REACH) {
  const W = L.fk(pose), fr = W.spine_t6.q, org = W.spine_t6.p, a = extra * R.DEG;
  const c = V.add(org, Q.rot(fr, [reach * Math.cos(a), -8 - drop * 0.7 + (reach - REACH) * 0.15, reach * Math.sin(a)]));
  const ax = Q.rot(fr, [-Math.sin(a), 0, Math.cos(a)]);
  if (!prev) { for (const s of ['r', 'l']) { pose.ch[`shoulder_${s}`] = { plane: 95, elev: 60, axial: 20 }; pose.ch[`elbow_${s}`] = { flex: 70 }; pose.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; } }
  const q = G.twoHands(pose, c, ax, GAP, { up: Q.rot(fr, [0, 1, 0]), wUp: 1, guess: prev, extra: [L.obj.reg('ch.shoulder_r.elev', ELV, 0.08), L.obj.reg('ch.shoulder_l.elev', ELV, 0.08)], seedArms: [[95, 60, 20, 70, 0], [80, 50, 0, 90, 90], [100, 70, 40, 60, -60], [60, 40, -30, 100, 60]] });
  prev = q;
  return q;
}
const IN = 26, OUT = 44;
const center = hold(clone(base), 0, 0, IN);
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
function turn(theta, k = {}) {
  const p = clone(center);
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(theta * SPLIT[j]), latFlex: r1((k.lat || 0) * (j === 'spine_l5' ? 0.2 : 0.4)) });
  C.neck(p, 6, theta * 0.45);
  return hold(p, k.extra || 0, k.drop || 0, IN);
}
const poses = { center };
// row: the hold distance from the chest goes IN -> OUT -> IN, the shoulder blades protract on the way out
prev = center;
[0.33, 0.66, 1].forEach((f, i) => { const p = clone(center); p.ch.sc_r = p.ch.sc_l = { protract: r1(8 + 10 * f), elevate: 2 }; poses[`o${i + 1}`] = hold(p, 0, 0, r1(IN + (OUT - IN) * f)); });
prev = center;
const FR = [0.25, 0.5, 0.75, 1];
FR.forEach((f, i) => { poses[`R${i + 1}`] = turn(42 * f, { extra: 14 * f, drop: 0, lat: 4 * f }); });
for (const k of Object.keys(poses)) G.strip(poses[k]);
for (const k of ['R1', 'R2', 'R3', 'R4']) poses[k.replace('R', 'L')] = C.mirror(poses[k]);
const rowKeys = (t0) => [{ t: t0 + 0.25, pose: 'o1' }, { t: t0 + 0.5, pose: 'o2' }, { t: t0 + 0.7, pose: 'o3' }, { t: t0 + 0.85, pose: 'o3' }, { t: t0 + 1.1, pose: 'o2' }, { t: t0 + 1.3, pose: 'o1' }, { t: t0 + 1.5, pose: 'center' }];
const turnKeys = (s, t0) => [...[1, 2, 3, 4].map((i) => ({ t: t0 + 0.22 * i, pose: `${s}${i}` })), { t: t0 + 1.1, pose: `${s}4` }, ...[3, 2, 1].map((i, j) => ({ t: t0 + 1.1 + 0.2 * (j + 1), pose: `${s}${i}` })), { t: t0 + 1.9, pose: 'center' }];
const keyframes = [{ t: 0, pose: 'center' }, { t: 0.6, pose: 'center' }, ...rowKeys(0.6), ...turnKeys('R', 2.1), ...rowKeys(4.0), ...turnKeys('L', 5.5), { t: 8.0, pose: 'center' }];
keyframes.forEach((k) => { k.t = +k.t.toFixed(3); });
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'db', kind: 'dumbbell', size: [28, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }] });
let clr = { d: 1e9 }, gap = [1e9, -1e9], dbY = 1e9;
{ const tl = R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const t = (i / 600) * 8, W = R.evalPose(rig, tl.pose(t), []); const c = M.twoHandDbClear(W, { len: 28 }); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; dbY = Math.min(dbY, c.minY); const g = G.gapOf(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } }
const Wc = L.fk(center), Wo = L.fk(poses.o3), rh = poses.R4.ch;
const rotSum = rh.spine_l5.rot + rh.spine_t12.rot + rh.spine_t6.rot;
const heel = Math.min(C.bottomOf(Wc, 'foot_r'), C.bottomOf(Wc, 'calf_r'));
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
H.kin(ex, {
  'Trunk lean': [`${Math.round(C.trunkFromVertical(Wc))}° back from vertical (pelvis to C7)`, 'Held through the rows and turns'],
  'Trunk rotation': ['Facing the knees', `${Math.round(rotSum)}° each way, head turning with the dumbbell`],
  Legs: [`Knees ${Math.round(C.kneeOf(Wc, 'r'))}°, hips ${Math.round(center.ch.hip_r.flex)}°, heels ${r1(heel)} cm off the floor`, 'Legs do not move'],
  Dumbbell: [`Held by the ends ${Math.round(gap[0])} cm apart at the chest (elbows ≈${Math.round(elb(Wc))}°)`, `Pressed out to elbows ≈${Math.round(elb(Wo))}°, rowed back in; ${r1(dbY)} cm above the floor at the lowest`],
  Tempo: ['Sit 0.6 s', 'Row 1.5 s (0.7 s out, 0.15 s pause, 0.65 s in), turn 1.9 s each side'],
});
H.finish(ex, m, { pad: 4, extra: { clr, gap: gap.map(r1), dbY: r1(dbY), heel: r1(heel) }, fails: clr.d < 0 || dbY < 0 || gap[1] - gap[0] > 1.2 || heel < 3 ? ['dumbbell clearance, grip gap or feet down'] : [] });
