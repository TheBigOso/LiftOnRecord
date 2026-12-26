// Wide Leg Sit-up.
// Supine on a mat with the straight legs spread wide (straddle) and resting on the mat, arms long by
// the sides. Curl the head and shoulders up and keep curling into a full sit-up, arms reaching forward, until the hands
// reach toward the floor between the legs; roll back down one segment at a time. The legs stay on the mat (hip flexion
// grows as the pelvis rolls toward the thighs). Body shapes from the V-up author (b7-39 body: trunk angle from the floor).
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/wide-leg-sit-up.json');

const ABD = 26;
const LEG = { heel: 0.2, abd: ABD, knee: 3, dorsi: -20 };
const legs = { r: LEG, l: LEG };
const W0 = L.fk(F.body({ legs }));
// arms: lying = along the sides on the mat; then reaching forward; top = hands toward the floor between the legs
const side = (p) => F.armsDown(p, { out: 0.2 });
const fwd = (a) => (p) => F.armsAt(p, a, { out: 0.18, guess: [90, 60, 0] });
const toFloor = (p) => { const W = L.fk(p), x = W.hip_r.p[0] + 52; return F.armsTo(p, [x, 13, 9], [x, 13, -9], { guess: [90, 70, 0] }); };
const K = {
  lie: { pitch: 0, arms: side },
  land: { pitch: 0, curl: { t12: 3, t6: 4 }, neck: 10, arms: (p) => F.armsDown(p, { out: 0.2, clr: 5 }) },
  curl: { trunk: 14, curl: { l5: 2, t12: 12, t6: 12 }, neck: 28, arms: fwd(10) },
  rise: { trunk: 40, curl: { l5: 10, t12: 16, t6: 12 }, neck: 24, arms: fwd(0) },
  top: { trunk: 72, curl: { l5: 10, t12: 8, t6: 6 }, neck: 14, arms: toFloor },
  topHold: { trunk: 73, curl: { l5: 10.5, t12: 8.5, t6: 6.5 }, neck: 14, arms: toFloor },
  lower: { trunk: 42, curl: { l5: 14, t12: 16, t6: 12 }, neck: 20, arms: fwd(-4) },
  lowBack: { trunk: 12, curl: { l5: 6, t12: 14, t6: 14 }, neck: 26, arms: fwd(12) },
};
const poses = {};
for (const [n, k] of Object.entries(K)) poses[n] = F.body(Object.assign({ legs }, k));
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['up', 'top', 'curl', 'rise'], ['reach', 'topHold'], ['down', 'lowBack', 'top', 'lower'], ['rest', 'lie', 'land']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = F.hipMeasure(ex, 5, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W), heel: (W) => C.minOf(W, ['foot_r', 'calf_r']), arms: (W) => C.minOf(W, ['hand_r', 'hand_l', 'forearm_r']) });
const Wt = L.fk(poses.topHold), set = F.setKin(ex), d = F.deg;
set('Trunk', `${d(C.trunkFromFloor(W0))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor, hands reaching toward the floor between the legs`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} at the top`);
set('Legs', `Straight, each ${ABD}° out from the midline, resting on the mat`, 'Unchanged');
set('Tempo', 'Rest 0.6 s', '1.3 s up, 0.5 s reach, 1.8 s down, 0.6 s rest');
F.finish('Wide Leg Sit-up', ex, rep, [rep.heel[1] > 2 && `legs lift ${rep.heel[1]} cm`, rep.trunk[1] < 60 && 'trunk does not sit up']);
for (const n in poses) { const W = L.fk(poses[n]); console.log(`  ${n.padEnd(8)} trunk=${C.trunkFromFloor(W).toFixed(1)} hip=${poses[n].ch.hip_r.flex} min=${L.shapeMinY(W).id} y=${r1(poses[n].root.pos[1])}`); }
