// Straight Leg Sit-Up. Supine on a
// mat with the legs straight and together, resting on the mat, arms long by the sides. Curl the head and shoulders up and
// keep curling into a full sit-up with the arms reaching forward over the legs, until the trunk is nearly upright and the
// hands are over the knees; roll back down one segment at a time. The legs stay on the mat. Built like
// author-wide-leg-sit-up.js (b7-39 body: trunk angle from the floor) with the legs together.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const P = require('./families/b8-64');
const ID = 'straight-leg-sit-up';
const meta = P.derive('wide-leg-sit-up', ID, {
  url: '', name: 'Straight Leg Sit-Up',
  aliases: ['Straight-leg sit-up', 'Long-leg sit-up', 'Legs-extended full sit-up'],
  difficulty: 'Intermediate', mechanics: 'Compound (trunk flexion and hip flexion with the legs straight)',
  cueText: { c1: 'Lie on your back, legs straight and together on the mat, arms long by the sides.', c2: 'Curl the head and shoulders up and keep rolling up, arms reaching forward over the legs.', c3: 'Sit tall with the hands over the knees, legs still on the mat.', c4: 'Roll back down one segment at a time.', c5: 'Rest the shoulders and head on the mat.' },
  mistakes: [{ id: 'm1', mistake: 'Legs lifting off the mat', fix: 'Press the heels down and roll up slower; anchor the feet if needed.' }, { id: 'm2', mistake: 'Jerking up with the arms', fix: 'Curl up one segment at a time, arms just reaching.' }, { id: 'm3', mistake: 'Dropping back down', fix: 'Lower with control.' }],
  kinNorm: { Legs: 'Straight and together, resting on the mat (clinical opinion)' },
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Full sit-ups with straight legs load the hip flexors and low back more than curl-ups; skip them with low-back pain (McGill 1998).', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Anchor the feet under a strap or bench.', 'Bend the knees a little.'], regressions: ['Bent-knee sit-up.', 'Crunch.'], progressions: ['Arms crossed on the chest.', 'Hands behind the head.'] },
});
const LEG = { heel: 0.2, abd: 3, knee: 3, dorsi: -20 };
const legs = { r: LEG, l: LEG };
const W0 = L.fk(F.body({ legs }));
// arms: lying = along the sides on the mat; then reaching forward; top = hands over the knees
const side = (p) => F.armsDown(p, { out: 0.2 });
const fwd = (a) => (p) => F.armsAt(p, a, { out: 0.18, guess: [90, 60, 0] });
const toKnees = (p) => { const W = L.fk(p), x = W.knee_r.p[0], y = W.knee_r.p[1] + 26; return F.armsTo(p, [x, y, 10], [x, y, -10], { guess: [90, 80, 0] }); };
const K = {
  lie: { pitch: 0, arms: side },
  land: { pitch: 0, curl: { t12: 3, t6: 4 }, neck: 10, arms: (p) => F.armsDown(p, { out: 0.2, clr: 5 }) },
  curl: { trunk: 14, curl: { l5: 2, t12: 12, t6: 12 }, neck: 28, arms: fwd(10) },
  rise: { trunk: 40, curl: { l5: 10, t12: 16, t6: 12 }, neck: 24, arms: fwd(0) },
  top: { trunk: 74, curl: { l5: 10, t12: 8, t6: 6 }, neck: 12, arms: toKnees },
  topHold: { trunk: 75, curl: { l5: 10.5, t12: 8.5, t6: 6.5 }, neck: 12, arms: toKnees },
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
set('Trunk', `${d(C.trunkFromFloor(W0))} (lying)`, `${d(C.trunkFromFloor(Wt))} from the floor, hands over the knees`);
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk)} at the top`);
set('Legs', 'Straight and together, resting on the mat', 'Unchanged');
set('Tempo', 'Rest 0.6 s', '1.3 s up, 0.5 s reach, 1.8 s down, 0.6 s rest');
F.finish('Straight Leg Sit-Up', ex, rep, [rep.heel[1] > 2 && `legs lift ${rep.heel[1]} cm`, rep.trunk[1] < 60 && 'trunk does not sit up']);
for (const n in poses) { const W = L.fk(poses[n]); console.log(`  ${n.padEnd(8)} trunk=${C.trunkFromFloor(W).toFixed(1)} hip=${poses[n].ch.hip_r.flex} min=${L.shapeMinY(W).id} y=${r1(poses[n].root.pos[1])}`); }
