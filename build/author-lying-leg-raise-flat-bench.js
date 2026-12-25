// Lying Leg Raise Flat Bench:
// lying face up on a flat bench, head at one end, hands gripping the end of the bench either side of the head (planted,
// palms down with the fingers over the end), legs straight and together hovering just above the bench. Raise the straight
// legs to about vertical without lifting the low back, pause, and lower slowly back to the hover. Bilateral. Lying solve
// from author-leg-raise-dragon-flag.js (root placed so the upper back and buttocks rest on the bench and nothing passes
// into it), lying keys only.
const F8 = require('./families/b7-29');
const meta = F8.meta({
  id: 'lying-leg-raise-flat-bench', name: 'Lying Leg Raise Flat Bench', url: '',
  aliases: ['Flat bench leg raise', 'Bench lying leg raise', 'Supine straight leg raise on a bench'],
  bodyPart: 'Waist (lower abdominals)', secondary: ['Hip flexors'], equipment: ['Flat bench', 'Body weight'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip flexion with a braced trunk)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['abs', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['core', 'lats*', 'forearm_flexors*', 'triceps*'] },
  notes: { abs: 'Hold the pelvis and low back down on the bench against the pull of the legs (Escamilla 2006).', 'hip_flexors*': 'Raise the straight legs; iliopsoas and rectus femoris do the lifting (Juker 1998).', 'obliques*': 'Help brace the trunk.', 'quads*': 'Keep the knees straight.', core: 'Bracing keeps the ribs down.', 'lats*': 'Pull on the bench end to anchor the upper body.', 'forearm_flexors*': 'Grip the bench.', 'triceps*': 'Steady the arms.' },
  breathing: ['Breathe out as the legs rise, breathe in as they lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['2-4', '8-15', '1.5-0.5-2', '2-3 times a week', 'Slower lowering, then a pause at the hover'],
  phases: [['setup', 'Legs hovering', 0, 0.6, 'natural', 0.4, 'Lie on the bench, grip the end behind your head, legs straight and together just above the bench.'],
    ['raise', 'Raise', 0.6, 2.1, 'exhale', 1, 'Raise the straight legs to about vertical; low back stays on the bench.'],
    ['hold', 'Pause', 2.1, 2.5, 'hold', 0.9, 'Pause with the legs over the hips.'],
    ['lower', 'Lower', 2.5, 4.5, 'inhale', 0.8, 'Lower slowly back to the hover without the low back arching.'],
    ['reset', 'Hover', 4.5, 5.0, 'natural', 0.4, 'Keep the heels just off the bench and repeat.']],
  mistakes: [['Low back arching as the legs lower', 'Brace the abs and only lower as far as the back stays down.'], ['Swinging the legs up', 'Lift with control; pause at the top.'], ['Bending the knees', 'Keep the legs long (or bend them a little to make it easier).']],
  kin: [['Hip flexion', 'From just above level to about 90 degrees (clinical opinion; leg raises, Escamilla 2006)', ['escamilla2006']], ['Pelvis', 'Stays on the bench (clinical opinion)'], ['Knee', 'Straight (clinical opinion)'], ['Tempo', 'About 1.5 s up and 2 s down (clinical opinion)']],
  sources: ['escamilla2006', 'juker1998'],
  safety: { cautions: ['Low-back pain: bend the knees or shorten the range.'], modify: ['Bent knees.'], regressions: ['Lying knee raise.', 'Lying leg raise on the floor.'], progressions: ['Pause at the hover.', 'Leg raise dragon flag.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 35, pitch: 18, label: '3/4' } }, planted: ['arm_r', 'arm_l'], props: [],
});
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-a');
const H = require('./families/hips');
const F = require('./families/b6-16');
const DB = require('./families/dumbbell');

const BT = 45;                                   // bench top (cm)
const lie0 = C.lie({ kneeFlex: 0 }).pose;        // supine on the floor, head toward -X
const ARMS = /^(deltoid|upperarm|biceps|forearm|hand|thumb)_/;
const BODY = rig.shapes.map((s) => s.id).filter((id) => !ARMS.test(id));
const HEAD = ['head', 'hair', 'jaw', 'nose', 'ear_r', 'ear_l'];
const BACK = ['traps_r', 'traps_l', 'chest'];
const bot = (W, ids) => C.minOf(W, ids);
const W0 = L.fk(lie0);
const headX = Math.min(...['head', 'hair'].map((id) => { const g = R.shapeWorld(W0, rig.shapes.find((s) => s.id === id)); return g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); }));
const END = r1(headX - 3), LEN = 120, bench = DB.bench({ x: r1(END + LEN / 2), seat: LEN, height: BT, width: 30, angle: 0, back: 0 });
const benchBox = { center: [END + LEN / 2, 0, 0], size: [LEN, BT, 30] };
const X6 = W0.spine_t6.p[0];

// body pose for a key: spine flex adds (l5, t12, t6), hip flexion, knee, neck flex
function body(k) {
  const p = clone(lie0);
  C.spine(p, lie0, { l5: k.spine[0], t12: k.spine[1], t6: k.spine[2] });
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: k.hip, abd: -2, rot: 0 }; p.ch[`knee_${s}`] = { flex: k.knee ?? 3 }; p.ch[`ankle_${s}`] = { dorsi: -30 }; }
  C.neck(p, k.neck);
  p.ch.sc_r = { protract: 0, elevate: 6 }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
}
const lineAngle = (W) => Math.atan2(W.ankle_r.p[1] - W.shoulder_r.p[1], W.ankle_r.p[0] - W.shoulder_r.p[0]) / R.DEG; // body line from the shoulders to the ankles, above the bench
function place(k) {
  const objs = [
    (W) => [(bot(W, BACK) - BT) * 4, (W.spine_t6.p[0] - X6) * 0.6],
    (W) => BODY.map((id) => Math.min(0, C.bottomOf(W, id) - BT + 0.2) * 3).concat([Math.min(0, bot(W, HEAD) - BT - 1) * 4, (Math.max(0, bot(W, HEAD) - BT - 8)) * 0.3]),
    (W, q) => [(q.ch.neck_c7.flex + q.ch.head_c1.flex - k.neck) * 0.08, (q.ch.neck_c7.flex - 1.2 * q.ch.head_c1.flex) * 0.1, Math.max(0, q.ch.neck_c7.flex - 39) * 5, Math.max(0, q.ch.head_c1.flex - 29) * 5],
  ];
  if (k.lying) objs.push((W) => [(Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l')) - BT) * 3]);
  else objs.push((W) => [(lineAngle(W) - k.angle) * 1.5]);
  const p = body(k); p.root.pos = [0, BT + 12, 0];
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.neck_c7.flex', 'ch.head_c1.flex'], objs, { iters: 400 });
}
const KEYS = {
  lie: { lying: true, hip: 8, spine: [0, 0, 2], neck: 14 },
  l25: { lying: true, hip: 28, spine: [1, 0.5, 2.5], neck: 15 },
  l50: { lying: true, hip: 48, spine: [2, 1, 3], neck: 16 },
  l75: { lying: true, hip: 68, spine: [3, 1.5, 3.5], neck: 17 },
  up: { lying: true, hip: 86, spine: [4, 2, 4], neck: 18 },
  upHold: { lying: true, hip: 88, spine: [4, 2, 4], neck: 18 },
};
const poses = {}, cost = {};
// in-between keys (solved from blended settings) keep the upper back on the pivot through the roll and the lowering
const _blend = (a, b, f) => { const o = { spine: a.spine.map((v, i) => v + (b.spine[i] - v) * f) }; for (const c of ['hip', 'neck', 'angle']) if (a[c] != null) o[c] = a[c] + ((b[c] ?? a[c]) - a[c]) * f; o.lying = a.lying && b.lying; if (!o.lying && o.angle == null) o.angle = b.angle; return o; };
for (const [n, k] of Object.entries(KEYS)) {
  const s = place(k), W = L.fk(s.pose), low = Math.min(...BODY.map((id) => C.bottomOf(W, id))) - BT;
  if (low < 0.1) s.pose.root.pos[1] = r1(s.pose.root.pos[1] - low + 0.15); // never into the pad
  poses[n] = s.pose; cost[n] = +s.cost.toFixed(3);
}
// hands: palms down on the bench top at the head end, fingers over the end, either side of the head
const rotL = Q.fromBasis([0, -1, 0], [1, 0, 0], [0, 0, 1]), rotR = Q.mirrorZ(rotL);
const HC = ['r', 'l'].map((s) => Object.assign(H.handC(s, [0.3, 1, s === 'r' ? 0.6 : -0.6]), { label: `${s === 'r' ? 'Right' : 'Left'} hand (bench)`, handRot: H.qArr(s === 'r' ? rotR : rotL) }));
const T = { r: [r1(END + 11), r1(BT + 2.7), 15], l: [r1(END + 11), r1(BT + 2.7), -15] };
const ARMG = (s) => [{ [`shoulder_${s}`]: { plane: 60, elev: 150, axial: 0 }, [`elbow_${s}`]: { flex: 100 }, [`wrist_${s}`]: { pron: 0, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: 30, elev: 140, axial: 60 }, [`elbow_${s}`]: { flex: 110 } }];
for (const n of Object.keys(poses)) {
  let q = H.fitArm(poses[n], 'r', HC[0], T.r, ARMG('r')); const cr = q.__cost; delete q.__cost;
  q = H.fitArm(q, 'l', HC[1], T.l, ARMG('l')); delete q.__cost;
  q.ik = { arm_r: { target: T.r, weight: 1 }, arm_l: { target: T.l, weight: 1 } };
  poses[n] = q; cost[n + 'Arm'] = +cr.toFixed(3);
}
const keyframes = [['lie', 0], ['lie', 0.6], ['l25', 1.0], ['l50', 1.35], ['l75', 1.7], ['up', 2.1], ['upHold', 2.3], ['up', 2.5], ['l75', 3.0], ['l50', 3.5], ['l25', 4.0], ['lie', 4.5], ['lie', 5.0]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(meta, HC, poses, keyframes);
ex.props = [bench.prop];
const rep = C.scan(ex, { bench: (W) => F.boxClear(W, benchBox, BODY).d, armBench: (W) => F.boxClear(W, benchBox, rig.shapes.map((s) => s.id).filter((id) => ARMS.test(id) && !/^(hand|thumb)_/.test(id))).d, back: (W) => bot(W, BACK) - BT, pelvis: (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'pelvis')) - BT, heel: (W) => C.bottomOf(W, 'foot_r') - BT });
const set = H.setKin(ex), Wl = L.fk(poses.lie, HC), Wu = L.fk(poses.upHold, HC);
set('Hip flexion', 'setup', `≈${poses.lie.ch.hip_r.flex}° (heels ${r1(C.bottomOf(Wl, 'foot_r') - BT)} cm above the bench)`); set('Hip flexion', 'peak', `≈${poses.upHold.ch.hip_r.flex}° (legs about vertical)`);
set('Pelvis', 'setup', 'Buttocks on the bench'); set('Pelvis', 'peak', `Stays down (${r1(rep.pelvis[1])} cm at most above the pad)`);
set('Knee', 'setup', 'Straight'); set('Knee', 'peak', 'Straight');
set('Tempo', 'setup', 'Hover 0.6 s'); set('Tempo', 'peak', '1.5 s up, 0.4 s pause, 2 s down');
F8.finish(ex, rep, { extra: [rep.bench[0] < -0.6 && `body passes into the bench (${rep.bench[0]} cm)`, rep.armBench[0] < -0.8 && `arms pass into the bench (${rep.armBench[0]})`, rep.heel[0] < 0.5 && `heels touch the bench ${rep.heel[0]}`] });
console.log('  cost', JSON.stringify(cost));
