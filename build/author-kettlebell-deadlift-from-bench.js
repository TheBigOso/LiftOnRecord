// Kettlebell Deadlift from Bench:
// an elevated kettlebell deadlift. The kettlebell stands on a low bench
// (step) placed between the feet, so the handle starts higher than from the floor and the hinge is shorter. Feet a little
// wider than the hips, toes slightly out. Hinge with soft-to-bent knees and a flat back, grip the handle with both hands
// (overhand, arms straight), drive through the feet to stand tall with the bell hanging in front of the hips, then hinge
// back down and set the bell on the bench. Both feet planted. Bilateral. Body keys from build/families/b4-power.js (as the
// kettlebell swing), arms solved in every key onto one handle (b7-10 twoHands); the deepest key is found so that the bell
// stands on the bench top.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T, EQ } = B;

const meta = D.mkMeta('kettlebell-suitcase-deadlift', {
  id: 'kettlebell-deadlift-from-bench', name: 'Kettlebell Deadlift from Bench', url: '',
  aliases: ['Elevated kettlebell deadlift', 'Kettlebell deadlift from a step', 'Raised kettlebell deadlift'],
  exercise: { equipment: ['Kettlebell', 'Low bench or step'], laterality: 'Bilateral', authoredSide: 'bilateral', secondaryBodyParts: ['Thighs (quadriceps)', 'Lower back', 'Forearms (grip)'],
    muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], synergist: ['quads_r', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l', 'adductors_r', 'adductors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'forearm_flexors_l', 'lats_r', 'lats_l', 'upper_traps_r', 'upper_traps_l'] } },
  guides: [{ id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [60, 100], label: 'Hinge with a flat back' }],
});
for (const s of ['r', 'l']) { B.actFrom(meta, `hamstrings_${s}`, 'glute_max_r', 0.9); B.actFrom(meta, `quads_${s}`, 'glute_max_r', 0.7); B.actFrom(meta, `adductors_${s}`, 'glute_max_r', 0.5); B.actFrom(meta, `spinal_extensors_${s}`, 'glute_max_r', 0.6); B.actFrom(meta, `forearm_flexors_${s}`, 'glute_max_r', 0.5); B.actFrom(meta, `lats_${s}`, 'glute_max_r', 0.4); B.actFrom(meta, `upper_traps_${s}`, 'glute_max_r', 0.4); B.actFrom(meta, `glute_max_l`, 'glute_max_r', 1); }
for (const k of Object.keys(meta.activation)) if (/_l$/.test(k) === false && !/_r$/.test(k) && k !== 'core') delete meta.activation[k];
B.timeline(meta, 5.2, [['setup', 'Hinge, grip the bell on the bench', 0, 0.6], ['lift', 'Stand up', 0.6, 1.9, 'exhale'], ['top', 'Stand tall', 1.9, 2.5, 'hold'], ['lower', 'Hinge back to the bench', 2.5, 4.2, 'inhale'], ['reset', 'Bell on the bench, reset', 4.2, 5.2]], [
  'Kettlebell on a low bench between the feet, feet a little wider than the hips. Hinge with a flat back and soft knees and grip the handle with both hands, arms straight, shoulders over the bell.',
  'Brace and push the floor away; hips and shoulders rise together, the bell travelling straight up close to the body.',
  'Stand tall with the glutes squeezed and the bell hanging in front of the hips; do not lean back.',
  'Push the hips back and bend the knees with a flat back, lowering the bell straight down.',
  'Set the bell softly on the bench; reset the brace and repeat.',
]);
B.actPhases(meta, { setup: 0.35, lift: 1, top: 0.5, lower: 0.7, reset: 0.3 });
meta.exercise.mistakes = [
  ['Rounding the back', 'Keep a long, flat back; the bench shortens the range so you can.'],
  ['Squatting the bell up', 'Push the hips back; the shins stay fairly vertical.'],
  ['Pulling with the arms', 'Arms stay straight like ropes; the legs and hips do the work.'],
  ['Bell drifting forward', 'Keep it close, straight under the shoulders.'],
  ['Leaning back at the top', 'Finish tall with the glutes.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Higher bench.', 'Lighter bell.'], progressions: ['Kettlebell deadlift from the floor.', 'Heavier bell.', 'Single-leg kettlebell deadlift.'] });
meta.exercise.kinematics = [
  { measure: 'Hip flexion', setup: '', peak: '', norm: 'About 70-95° at the bench (shorter than from the floor)', sources: [] },
  { measure: 'Knee flexion', setup: '', peak: '', norm: 'About 30-50° at the bench', sources: [] },
  { measure: 'Bench', setup: '', peak: '', norm: '', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: '', sources: [] },
];
meta.checks = { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'hipFlexion', min: 0, max: 999 } };

const F = P.makeFamily({ toe: 14, half: 21 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const BH = +(process.env.BH ?? 24);               // bench (step) height
const KM = +(process.env.KM ?? 70), PM = +(process.env.PM ?? -52), SX = +(process.env.SX ?? 10);
const state = {};
function keyAt(f) {
  const b = P.body(F, { feet: flat, knee: 4 + (KM - 4) * f, pitch: PM * f, shX: SX * f, spine: { l5: -2 * f, t12: 0, t6: f }, sc: { protract: 4 + 4 * f, elevate: -3 }, neck: [-12 * f, -10 * f] }); delete b.__spec;
  const W = L.fk(b, F.contacts), S = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const fx = 3 + (+(process.env.FX ?? 17)) * (1 - f) * (1 - f), c = [r1(S[0] + fx), S[1] - Math.sqrt(L.reach(6) ** 2 - fx * fx) + 1, 0];
  const q = T.twoHands(b, c, { w: 12, fingers: [0, -1, 0], state });
  return q;
}
const bellBottom = (q) => { const k = EQ.kettlebellAt(L.fk(q, F.contacts), 'r', { two: true }); return k.c[1] - k.r; };
// deepest key: bell bottom on the bench top
let lo = 0.2, hi = 1.0; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (bellBottom(keyAt(m)) > BH + 0.2) lo = m; else hi = m; }
const FB = (lo + hi) / 2;
const fr = [1, 0.8, 0.6, 0.4, 0.2, 0];
const poses = {}; fr.forEach((f, i) => { poses[`k${i}`] = keyAt(FB * f); });
const Wb = L.fk(poses.k0, F.contacts), kb0 = EQ.kettlebellAt(Wb, 'r', { two: true });
const box = { id: 'bench', kind: 'box', center: [r1(kb0.c[0]), 0, 0], size: [34, BH, 22] };
const up = [0.6, 0.85, 1.1, 1.38, 1.65, 1.9], dn = [2.5, 2.85, 3.2, 3.55, 3.88, 4.2];
const keyframes = [{ t: 0, pose: 'k0' }, ...up.map((t, i) => ({ t, pose: `k${i}` })), ...dn.map((t, i) => ({ t, pose: `k${5 - i}` })), { t: 5.2, pose: 'k0' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [box, T.kbTwo('kettlebell')]));
const set = T.setKin(ex), Wt = L.fk(poses.k5, F.contacts);
set('Hip flexion', 'setup', `≈${Math.round(poses.k0.ch.hip_r.flex)}° with the bell on the bench`); set('Hip flexion', 'peak', `≈${Math.round(poses.k5.ch.hip_r.flex)}° standing`);
set('Knee flexion', 'setup', `≈${Math.round(P.kneeOf(Wb, 'r'))}° at the bench`); set('Knee flexion', 'peak', `≈${Math.round(P.kneeOf(Wt, 'r'))}° standing`);
set('Bench', 'setup', `${BH} cm step between the feet, bell standing on it (bell bottom ${r1(kb0.c[1] - kb0.r)} cm)`); set('Bench', 'peak', 'The bell leaves the bench at the start of each rep');
set('Tempo', 'setup', 'Set 0.6 s'); set('Tempo', 'peak', '1.3 s up, 0.6 s tall, 1.7 s down, 1 s reset');
D.measureRange(ex, meta, { pad: 8 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
console.log('depth f', FB.toFixed(3), 'hand err', state.err, 'bell bottom', r1(kb0.c[1] - kb0.r));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], holds: [{ type: 'two' }], boxes: [], extra: state.err > 1.5 ? [`hands off the handle ${state.err}`] : [] });
