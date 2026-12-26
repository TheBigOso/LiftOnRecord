// Bicycle V-up.
// Supine, legs long, arms overhead on the mat. Sit up into a V while the
// right knee tucks to the chest and the left leg lifts long (about 35 degrees), reaching the hands forward on either side
// of the right knee; lower back to lying; repeat with the left knee tucked (mirror image). Body shapes from the V-up
// author (b7-39 body). Bilateral, alternating.
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/bicycle-v-up.json');

const REST = { heel: 0.2, knee: 3, dorsi: -20, abd: -2 };
const legs = (thigh, knee, deg) => ({ r: { thigh, knee, dorsi: -20, abd: 2 }, l: { deg, knee: 4, dorsi: -15, abd: -2 } });
const at = (a, g) => (p) => F.armsAt(p, a, { guess: g });
const byKnee = (p) => { const W = L.fk(p), k = W.knee_r.p, t = [k[0] + 2, k[1] + 2, 0]; return F.armsTo(p, [t[0], t[1], k[2] + 13], [t[0], t[1], k[2] - 13], { guess: [90, 80, 0] }); };
const K = {
  lie: { pitch: 0, leg: REST, arms: F.armsOverhead },
  up1: { trunk: 13, curl: { l5: 2, t12: 10, t6: 10 }, neck: 26, legs: legs(22, 40, 10), arms: at(112, [90, 150, 0]) },
  up2: { trunk: 32, curl: { l5: 6, t12: 13, t6: 10 }, neck: 24, legs: legs(48, 85, 24), arms: at(70, [90, 110, 0]) },
  top: { trunk: 50, curl: { l5: 10, t12: 13, t6: 9 }, neck: 18, legs: legs(72, 118, 36), arms: byKnee },
  topHold: { trunk: 51, curl: { l5: 10.5, t12: 13.5, t6: 9 }, neck: 18, legs: legs(73, 120, 37), arms: byKnee },
  down1: { trunk: 28, curl: { l5: 7, t12: 13, t6: 10 }, neck: 24, legs: legs(40, 65, 22), arms: at(62, [90, 110, 0]) },
  down2: { trunk: 8, curl: { l5: 2, t12: 8, t6: 8 }, neck: 22, legs: legs(12, 20, 8), arms: at(120, [90, 150, 0]) },
};
const poses = {};
for (const [n, k] of Object.entries(K)) { poses[n] = F.body(k); if (n !== 'lie') poses[n + 'L'] = F.mirrorPose(poses[n]); }
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['upR', 'top', 'up1', 'up2'], ['holdR', 'topHold'], ['downR', 'lie', 'down1', 'down2'],
  ['upL', 'topL', 'up1L', 'up2L'], ['holdL', 'topHoldL'], ['downL', 'lie', 'down1L', 'down2L'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 5, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
const Wt = L.fk(poses.topHold), Wl = L.fk(poses.lie), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Wl))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor, balanced on the ${L.shapeMinY(Wt).id.replace(/_[rl]$/, '')}`);
set('Tucked leg', 'Long on the mat', `Hip ${d(pk)}, knee ${d(C.kneeOf(Wt, 'r'))}`);
set('Long leg', 'On the mat', `${d(C.legFromFloor(Wt, 'l'))} from the floor`);
set('Tempo', 'Rest 0.6 s', '1.0 s up, 0.3 s balance, 1.2 s down per side');
F.finish('Bicycle V-up', ex, rep, [/^(arm|fore|hand|head)/.test(L.shapeMinY(Wt).id) && 'top not balanced on the hips']);
