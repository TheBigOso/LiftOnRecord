// Alternating Leg V-up.
// Supine, legs long, arms straight overhead on the mat. Lift the trunk and the straight right
// leg together, folding at the hip, and reach both hands toward the right shin while the left leg stays long on the mat;
// lower both under control; repeat with the left leg (mirror image). Body shapes from the V-up author (b7-39 body).
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/alternating-leg-v-up.json');

const REST = { heel: 0.2, knee: 3, dorsi: -20, abd: -2 };
const up = (deg, knee = 3) => ({ r: { deg, knee, dorsi: -15, abd: 0 }, l: REST });
const at = (a, g) => (p) => F.armsAt(p, a, { guess: g });
const toShin = (f) => (p) => { const W = L.fk(p), t = V.add(F.ptOn(W, 'hip_r', 'ankle_r', f), [0, 4, 0]); return F.armsTo(p, [t[0], t[1], t[2] + 9], [t[0], t[1], t[2] - 9], { guess: [90, 80, 0] }); };
const K = {
  lie: { pitch: 0, leg: REST, arms: F.armsOverhead },
  up1: { trunk: 12, curl: { l5: 2, t12: 10, t6: 10 }, neck: 26, legs: up(16), arms: at(112, [90, 150, 0]) },
  up2: { trunk: 30, curl: { l5: 6, t12: 13, t6: 10 }, neck: 24, legs: up(38), arms: at(72, [90, 110, 0]) },
  top: { trunk: 46, curl: { l5: 9, t12: 13, t6: 9 }, neck: 20, legs: up(64, 5), arms: toShin(0.6) },
  topHold: { trunk: 47, curl: { l5: 9.5, t12: 13.5, t6: 9 }, neck: 20, legs: up(65, 5), arms: toShin(0.62) },
  down1: { trunk: 28, curl: { l5: 7, t12: 13, t6: 10 }, neck: 24, legs: up(34), arms: at(64, [90, 110, 0]) },
  down2: { trunk: 8, curl: { l5: 2, t12: 8, t6: 8 }, neck: 22, legs: up(9), arms: at(120, [90, 150, 0]) },
};
const poses = {};
for (const [n, k] of Object.entries(K)) { poses[n] = F.body(k); if (n !== 'lie') poses[n + 'L'] = F.mirrorPose(poses[n]); }
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['upR', 'top', 'up1', 'up2'], ['holdR', 'topHold'], ['downR', 'lie', 'down1', 'down2'],
  ['upL', 'topL', 'up1L', 'up2L'], ['holdL', 'topHoldL'], ['downL', 'lie', 'down1L', 'down2L'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 5, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W), legR: (W) => C.legFromFloor(W, 'r') });
const Wt = L.fk(poses.topHold), Wl = L.fk(poses.lie), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Wl))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} (lifting leg ${d(C.legFromFloor(Wt, 'r'))} from the floor; other leg on the mat)`);
set('Arms', 'Straight overhead on the mat', `Both hands reaching to the shin (fingertips ${Math.round(F.handToSeg(Wt, 'hip_r', 'ankle_r', 'handtip_r'))} cm from the shin line)`);
set('Tempo', 'Rest 0.6 s', '1.1 s up, 0.3 s touch, 1.3 s down per leg');
F.finish('Alternating Leg V-up', ex, rep, [/^(arm|fore|hand|head)/.test(L.shapeMinY(Wt).id) && 'top not balanced on the hips']);
