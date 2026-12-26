// 45 degrees Lean Back Alternate Knee Raise.
// Seated on a mat, knees bent with the heels on the floor, trunk leaning
// back about 45 degrees with a long back and the arms reaching forward. Lift the right knee toward the chest without leaning
// further back, lower the heel to the floor, then the left. Trunk and pelvis still. Body from the b7-39 supine helpers
// (trunk angle from the floor, legs by heel height or thigh angle).
const L = require('./lib');
const { clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/45-degrees-lean-back-alternate-knee-raise.json');

const DOWN = { heel: 0.3, knee: 95, dorsi: -10, abd: 2 };
const UP = (f) => ({ thigh: 30 + 48 * f, knee: 95 + 22 * f, dorsi: -15, abd: 2 });
const arms = (p) => F.armsAt(p, 8, { out: 0.12, guess: [90, 70, 0] });
const K = { trunk: 45, curl: { l5: 2, t12: 2, t6: 1 }, neck: 8, arms };
const pose = (r, l) => F.body(Object.assign({}, K, { legs: { r, l } }));
const set0 = pose(DOWN, DOWN);
const poses = { set: set0, liftR: pose({ heel: 4, knee: 100, dorsi: -12, abd: 2 }, DOWN), midR: pose(UP(0.5), DOWN), upR: pose(UP(1), DOWN), holdR: pose(UP(1.04), DOWN) };
for (const n of ['liftR', 'midR', 'upR', 'holdR']) { poses[n].root = clone(set0.root); poses[n.replace('R', 'L')] = F.mirrorPose(poses[n]); }
const keyframes = F.byPhases(meta, 'set', [['set', 'set'], ['raiseR', 'upR', 'liftR', 'midR'], ['holdR', 'holdR'], ['lowerR', 'set', 'midR', 'liftR'], ['raiseL', 'upL', 'liftL', 'midL'], ['holdL', 'holdL'], ['lowerL', 'set', 'midL', 'liftL'], ['rest', 'set']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W), pelvisY: (W) => W.pelvis.p[1] });
const Ws = L.fk(poses.set), Wu = L.fk(poses.holdR), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Ws))} from the floor`, 'Unchanged (no extra lean)');
set('Hip flexion', d(poses.set.ch.hip_r.flex), `${d(pk)} (knee toward the chest)`);
set('Knee flexion', d(C.kneeOf(Ws, 'r')), d(C.kneeOf(Wu, 'r')));
set('Tempo', 'Set 0.6 s', '0.6 s up, 0.2 s hold, 0.6 s down per knee');
F.finish('45 degrees Lean Back Alternate Knee Raise', ex, rep, [Math.abs(rep.trunk[1] - 45) > 3 && `trunk ${rep.trunk[1]}`]);
