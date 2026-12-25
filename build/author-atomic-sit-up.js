// Atomic Sit-up.
// Supine, legs long, arms straight overhead on the mat. Sit up and pull both knees
// in to the chest at the same time, balancing on the buttocks, the arms coming over to either side of the shins; then
// lower the trunk and push the legs back out long together, arms back overhead. Body shapes from the V-up author (b7-39
// body: trunk angle from the floor, thigh angle and knee flexion per key). Bilateral.
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/atomic-sit-up.json');

const LONG = { heel: 0.2, knee: 3, dorsi: -20, abd: -2 };
const tuck = (thigh, knee) => ({ r: { thigh, knee, dorsi: -20, abd: 3 }, l: { thigh, knee, dorsi: -20, abd: 3 } });
const shins = (f) => (p) => { const W = L.fk(p), t = V.add(F.ptOn(W, 'knee_r', 'ankle_r', f), [0, 3, 0]); return F.armsTo(p, [t[0], t[1], W.knee_r.p[2] + 12], [t[0], t[1], -(W.knee_r.p[2] + 12)], { guess: [90, 80, 0] }); };
const at = (a, g) => (p) => F.armsAt(p, a, { guess: g });
const K = {
  lie: { pitch: 0, leg: LONG, arms: F.armsOverhead },
  up1: { trunk: 14, curl: { l5: 2, t12: 10, t6: 10 }, neck: 26, legs: tuck(18, 35), arms: at(112, [90, 150, 0]) },
  up2: { trunk: 34, curl: { l5: 6, t12: 13, t6: 10 }, neck: 24, legs: tuck(45, 85), arms: at(70, [90, 110, 0]) },
  top: { trunk: 52, curl: { l5: 10, t12: 13, t6: 9 }, neck: 18, legs: tuck(70, 122), arms: shins(0.4) },
  topHold: { trunk: 53, curl: { l5: 10.5, t12: 13.5, t6: 9 }, neck: 18, legs: tuck(71, 124), arms: shins(0.42) },
  down1: { trunk: 30, curl: { l5: 7, t12: 13, t6: 10 }, neck: 24, legs: tuck(38, 60), arms: at(62, [90, 110, 0]) },
  down2: { trunk: 8, curl: { l5: 2, t12: 8, t6: 8 }, neck: 22, legs: { r: { deg: 7, knee: 8, dorsi: -20 }, l: { deg: 7, knee: 8, dorsi: -20 } }, arms: at(120, [90, 150, 0]) },
};
const poses = {};
for (const [n, k] of Object.entries(K)) poses[n] = F.body(k);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['tuck', 'top', 'up1', 'up2'], ['hold', 'topHold'], ['extend', 'down2', 'down1'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 5, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const Wt = L.fk(poses.topHold), Wl = L.fk(poses.lie), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Wl))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor, balanced on the ${L.shapeMinY(Wt).id.replace(/_[rl]$/, '')}`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} (knees to the chest)`);
set('Knee flexion', d(C.kneeOf(Wl, 'r')), d(C.kneeOf(Wt, 'r')));
set('Tempo', 'Rest 0.6 s', '1.0 s tuck, 0.4 s hug, 1.2 s extend, 0.6 s rest');
F.finish('Atomic Sit-up', ex, rep, [/^(arm|fore|hand|head)/.test(L.shapeMinY(Wt).id) && 'top not balanced on the hips']);
for (const n in poses) { const W = L.fk(poses[n]); console.log(`  ${n.padEnd(8)} trunk=${C.trunkFromFloor(W).toFixed(1)} hip=${poses[n].ch.hip_r.flex} min=${L.shapeMinY(W).id} knee-chest=${V.len(V.sub(W.knee_r.p, W.spine_t6.p)).toFixed(1)}`); }
