// Half Jackknife.
// Supine, legs long, arms straight overhead on the mat. Lift both straight legs
// to about 45 degrees while the head and shoulders curl up and the arms swing forward to reach toward the shins; the low
// back and pelvis stay on the mat (half range); lower both under control. Body shapes from the b7-39 V-up body (copied to
// b7-40): trunk angle from the floor, legs by angle, torso grounded.
const L = require('./lib');
const { V } = L;
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/half-jackknife.json');

const REST = { heel: 0.2, knee: 3, dorsi: -20, abd: -2 };
const both = (deg, knee = 3) => ({ r: { deg, knee, dorsi: -15, abd: -1 }, l: { deg, knee, dorsi: -15, abd: -1 } });
const at = (a, g) => (p) => F.armsAt(p, a, { guess: g });
const toShin = (f) => (p) => { const W = L.fk(p), tr = V.add(F.ptOn(W, 'hip_r', 'ankle_r', f), [0, 6, 6]), tl = V.add(F.ptOn(W, 'hip_l', 'ankle_l', f), [0, 6, -6]); return F.armsTo(p, tr, tl, { guess: [90, 80, 0] }); };
const K = {
  lie: { pitch: 0, leg: REST, arms: F.armsOverhead },
  up1: { trunk: 8, curl: { l5: 1, t12: 9, t6: 9 }, neck: 26, legs: both(14), arms: at(115, [90, 150, 0]) },
  up2: { trunk: 18, curl: { l5: 2, t12: 13, t6: 11 }, neck: 26, legs: both(32), arms: at(70, [90, 110, 0]) },
  top: { trunk: 26, curl: { l5: 3, t12: 15, t6: 12 }, neck: 24, legs: both(45, 4), arms: toShin(0.5) },
  topHold: { trunk: 27, curl: { l5: 3, t12: 15.5, t6: 12.5 }, neck: 24, legs: both(46, 4), arms: toShin(0.52) },
  down1: { trunk: 16, curl: { l5: 2, t12: 13, t6: 11 }, neck: 26, legs: both(28), arms: at(66, [90, 110, 0]) },
  down2: { trunk: 6, curl: { l5: 1, t12: 8, t6: 8 }, neck: 22, legs: both(8), arms: at(122, [90, 150, 0]) },
};
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = F.body(k);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'up1', 'up2'], ['hold', 'topHold'], ['down', 'lie', 'down1', 'down2'], ['rest', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 5, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W), legR: (W) => C.legFromFloor(W, 'r') });
const Wt = L.fk(poses.topHold), Wl = L.fk(poses.lie), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(Wl))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor (shoulder blades up)`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} (legs ${d(C.legFromFloor(Wt, 'r'))} from the floor)`);
set('Legs', 'Straight on the mat', 'Straight, lifted together');
set('Tempo', 'Rest 0.6 s', '1 s up, 0.3 s squeeze, 1.2 s down');
F.finish('Half Jackknife', ex, rep, [/^(arm|fore|hand|head|calf|foot)/.test(L.shapeMinY(Wt).id) && 'top not resting on the low back']);
console.log('  min at top', L.shapeMinY(Wt).id);
