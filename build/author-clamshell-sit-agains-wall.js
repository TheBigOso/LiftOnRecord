// Clamshell Sit against Wall:
// sitting on the floor with the back upright against a wall, knees bent and together,
// feet flat and together in front, hands clasped in front of the chest. Keeping the feet together on the floor (they roll
// onto their outer edges), open both knees out to the sides like a clamshell (hip abduction and external rotation), pause,
// and close them. Three reps per loop. Bilateral. Legs are FK: each key solves the leg channels so the ankle stays on its
// floor spot, the foot stays on the floor, and the knee reaches a set sideways opening (as author-bridge-hip-abduction.js).
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-30');
const ID = 'clamshell-sit-agains-wall';

const meta = B.meta({
  id: ID, name: 'Clamshell Sit against Wall', aliases: ['Seated clamshell against the wall', 'Wall-sit clamshell (floor)', 'Seated knee opening against a wall'],
  bodyPart: 'Hips (glute medius, hip rotators)', secondary: ['Hips (glutes)'], equipment: ['Body weight', 'Wall', 'Mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction with external rotation)', plane: 'Frontal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['glute_med*'], synergist: ['glute_max*'], stabilizer: ['core', 'spinal_extensors*'], lengthened: ['adductors*'] },
  notes: { 'glute_med*': 'Gluteus medius and the deep hip rotators open the knees (clinical opinion; the clamshell loads the gluteus medius, Distefano 2009, Selkowitz 2013).', 'glute_max*': 'Upper gluteus maximus helps turn the thighs out (Selkowitz 2013 for the clamshell).', 'adductors*': 'The inner thighs lengthen as the knees open (clinical opinion).' },
  breathing: ['Breathe out as the knees open, breathe in as they close.', 'About 1 s open, short pause, 1 s close'],
  rx: ['2-3', '12-20', '1 s open, 0.3 s pause, 1 s close', '3 times a week', 'Slower reps, then a band loop just above the knees'],
  phases: [
    ['setup', 'Sit against the wall', 0, 0.6, 'natural', 0.15, 'Sit tall with the back on the wall, knees bent and together, feet together and flat, hands clasped at the chest.'],
    ['open', 'Open the knees', 0.6, 1.6, 'exhale', 1, 'Keep the feet together and open both knees out to the sides.'],
    ['close', 'Close', 1.6, 2.6, 'inhale', 0.5, 'Bring the knees back together under control.'],
    ['reps', 'Two more reps', 2.6, 6.6, 'natural', 0.9, 'Open and close twice more; the back stays on the wall.'],
    ['reset', 'Reset', 6.6, 7.2, 'natural', 0.15, 'Relax and repeat.'],
  ],
  mistakes: [['Feet sliding apart', 'Keep the feet pressed together; let them roll onto their outer edges.'], ['Slumping off the wall', 'Sit tall with the back and head on the wall.'], ['Flopping the knees open', 'Open and close with control.'], ['Rocking the pelvis', 'Keep the sit bones still on the floor.']],
  kin: [['Knee opening', 'Knees open out to the sides with the feet together (clinical opinion)', []], ['Hip rotation', 'Hip abduction with external rotation; the clamshell targets the gluteus medius (Distefano 2009; Selkowitz 2013)', ['distefano2009', 'selkowitz2013']], ['Feet', 'Together on the floor (clinical opinion)', []], ['Trunk', 'Upright, back on the wall (clinical opinion)', []], ['Tempo', 'About 1 s each way (clinical opinion)', []]],
  sources: ['distefano2009', 'selkowitz2013'],
  safety: { cautions: ['Hip or groin pain: open the knees less.', 'Knee discomfort: move the feet further away.'], modify: ['Cushion under the hips if sitting on the floor is uncomfortable.'], regressions: ['Smaller opening.', 'Side-lying clamshell.'], progressions: ['Band loop above the knees.', 'Hold 3 s open.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 14, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 20, label: '3/4' } }, still: ['pelvis'], measure: 'hipFlexion',
});

const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
let p = clone(L.POSES.standing().pose); delete p.ik;
Object.assign(p.ch, { spine_l5: { ...z0(), flex: 10 }, spine_t12: { ...z0(), flex: 5 }, spine_t6: { ...z0(), flex: 2 }, sc_r: { protract: 2, elevate: 0 }, sc_l: { protract: 2, elevate: 0 }, neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 0 } });
p.root.rot = { pitch: 0 };
for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 72, abd: -2, rot: 2 }; p.ch[`knee_${s}`] = { flex: 105 }; p.ch[`ankle_${s}`] = { dorsi: 5 }; }
const SEAT = ['buttock_r', 'buttock_l', 'pelvis'];
const low = (W) => Math.min(...SEAT.map((id) => H.bottomOf(W, id)));
p.root.pos = [0, 40, 0]; p.root.pos[1] = r1(p.root.pos[1] - low(L.fk(p)));
p.root.rot.pitch = +(process.env.PT || 18); p.root.pos[1] = r1(p.root.pos[1] - low(L.fk(p)));
const TOE_Y = 0;
{ const W = L.fk(p); const FX = +(process.env.FX || 38), T = [r1(W.hip_r.p[0] + FX), L.ANKLE_H, 7];
  const c = H.legC('r', { pole: [0.2, 1, 0.1], rot: H.footQ(0, -4) });
  p = H.fitLeg(p, 'r', c, T, { abd: 0, rot: 0 }); }
for (const c of ['hip', 'knee', 'ankle']) p.ch[`${c}_l`] = clone(p.ch[`${c}_r`]);
// hands clasped in front of the chest
const W0 = L.fk(p);
const q = require('./families/b6-12').claspArms(p);
const base = q;
const Wb = L.fk(base), A0 = Wb.ankle_r.p, K0 = Wb.knee_r.p;
const foot = (W) => R.shapeWorld(W, rig.shapes.find((x) => x.id === 'foot_r'));
function open(dz, prev) {
  const s = L.solvePose(clone(prev || base), H.LEG_PATHS('r'), [
    (W) => [(W.ankle_r.p[0] - A0[0]) * 4, (W.ankle_r.p[2] - A0[2]) * 4, (H.bottomOf(W, 'foot_r') - 0.15) * 4, (W.knee_r.p[2] - (K0[2] + dz)) * 2],
    (W, pp) => [(pp.ch.knee_r.flex - base.ch.knee_r.flex) * 0.02, Math.max(0, pp.ch.hip_r.abd - 44) * 4, Math.max(0, -39 - pp.ch.hip_r.rot) * 4, Math.max(0, -74 - pp.ch.ankle_r.dorsi) * 4],
  ], { iters: 400 });
  const o = s.pose; for (const c of ['flex', 'abd', 'rot']) o.ch.hip_r[c] = r1(o.ch.hip_r[c]); o.ch.knee_r.flex = r1(o.ch.knee_r.flex); o.ch.ankle_r.dorsi = r1(L.wrap(o.ch.ankle_r.dorsi));
  for (const j of ['hip', 'knee', 'ankle']) o.ch[`${j}_l`] = clone(o.ch[`${j}_r`]);
  o.__err = s.cost; return o;
}
const OPEN = 20;
const o33 = open(OPEN * 0.33), o66 = open(OPEN * 0.66, o33), full = open(OPEN, o66), hold = open(OPEN * 1.03, full);
const errs = [o33, o66, full, hold].map((x) => +x.__err.toFixed(3)); for (const x of [o33, o66, full, hold]) delete x.__err;
const poses = { closed: base, o33, o66, full, hold };
const kf = [[0, 'closed'], [0.6, 'closed']];
for (let i = 0; i < 3; i++) { const t0 = 0.6 + i * 2; kf.push([t0 + 0.35, 'o33'], [t0 + 0.65, 'o66'], [t0 + 1.0, 'full'], [t0 + 1.3, 'hold'], [t0 + 1.5, 'o66'], [t0 + 1.75, 'o33'], [t0 + 2.0, 'closed']); }
kf.push([7.2, 'closed']);
const ex = H.module_(meta, [], poses, kf.map(([t, pose]) => ({ t: +t.toFixed(2), pose })));
const WALL = r1(B.backMost(Wb, /^(buttock_[rl]|traps_[rl]|ribcage|chest|pelvis|thigh_[rl]|head|hair)$/));
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(WALL - 5), 0, 0], size: [10, 200, 160] }, { id: 'mat', kind: 'mat', center: [r1(WALL + 50), 0, 0], size: [100, 0.6, 70] }];
let drift = 0, footLow = 1e9, pen = 1e9;
const rep = H.loopReport(ex, { probe: (W) => { drift = Math.max(drift, Math.hypot(W.ankle_r.p[0] - A0[0], W.ankle_r.p[2] - A0[2])); footLow = Math.min(footLow, H.bottomOf(W, 'foot_r')); pen = Math.min(pen, B.backMost(W)); } });
const Wf = L.fk(full);
const set = H.setKin(ex);
set('Knee opening', 'setup', `Knees ${r1(2 * K0[2])} cm apart`); set('Knee opening', 'peak', `${r1(2 * Wf.knee_r.p[2])} cm apart`);
set('Hip rotation', 'setup', `Hip flexion ${B.deg(base.ch.hip_r.flex)}, knees ${B.deg(base.ch.knee_r.flex)}`); set('Hip rotation', 'peak', `Abduction ${B.deg(full.ch.hip_r.abd)}, rotation ${B.deg(full.ch.hip_r.rot)} (turned out)`);
set('Feet', 'setup', `Together, ${r1(2 * A0[2])} cm between the ankles`); set('Feet', 'peak', `Stay on their spots (${r1(drift)} cm), rolling onto the outer edges`);
set('Trunk', 'setup', 'Upright, back on the wall'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1 s open, 0.3 s pause, 0.7 s close; three reps');
B.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errs, drift: r1(drift), footLow: r1(footLow), floor: rep.floor, floorAt: rep.floorAt, wallPen: r1(pen - WALL), WALL, base: [base.ch.hip_r, base.ch.knee_r, base.ch.ankle_r], full: [full.ch.hip_r, full.ch.ankle_r], ankleY: r1(Wb.ankle_r.p[1]), toeY: r1(Wb.toe_r.p[1]), TOE_Y: r1(TOE_Y), pitch: base.root.rot.pitch, lim: B.limits(poses) })}`);
B.fail(ID, [rep.floor < -0.5 && 'floor', drift > 1 && 'feet drift', pen - WALL < -0.6 && 'body into the wall', B.limits(poses).length && 'limits']);
