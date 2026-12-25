// Bodyweight Single Leg Kas Glute Bridge:
// the Kas glute bridge (a short-range hip thrust) on one leg with no load. Upper back across the edge of a 42 cm bench
// (a little higher on the back than a hip thrust), right foot flat with the knee over the ankle at the top, the left knee
// held up bent about 90 degrees over the hip, hands resting on the front of the hips. The trunk barely moves on the bench:
// the hips travel only from a little below level to level (about 20 degrees of trunk pivot on the edge), finishing with the
// pelvis tucked (posterior tilt) and a squeeze. Trunk pivot and the planted foot as author-barbell-kas-glute-bridge.js
// (copied, not shared); the left leg is FK; both wrists are solved onto the front of the hips per key. Authored on the right.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const S5 = require('./families/b5-bbsquat');
const P = require('./families/b8-56');
const ID = 'bodyweight-single-leg-kas-glute-bridge';
const meta = P.meta({
  id: ID, name: 'Bodyweight Single Leg Kas Glute Bridge', url: '',
  aliases: ['Single-leg Kas bridge', 'One-leg short-range hip thrust', 'Bodyweight single-leg Kas glute bridge'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings, quadriceps)', 'Core'], equipment: ['Body weight', 'Flat bench (about 42 cm)'],
  difficulty: 'Intermediate', mechanics: 'Isolation (short-range hip extension), single leg', laterality: 'Unilateral', side: 'right', camera: 'threeQuarter',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r', 'quads_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'hip_flexors_l', 'adductors_r'] },
  notes: { glute_max_r: 'Extends the hip of the planted leg through the short top range where the glute works hardest (Contreras 2015).', hamstrings_r: 'Assist hip extension.', glute_med_r: 'Keeps the pelvis level on one leg.', quads_r: 'Hold the knee over the ankle.', core: 'Holds the pelvis tucked and stops it dropping on the free side.', obliques: 'Resist the pelvis rotating.', spinal_extensors: 'Hold the trunk on the bench.', hip_flexors_l: 'Hold the left knee up.', adductors_r: 'Steady the thigh.' },
  breathing: ['Breathe out as the hips rise, breathe in as they lower.', 'About 1 s up, 0.8 s squeeze, 1.5 s down'],
  rx: ['2-3', '8-12 per side', '1-0.8-1.5-0', '2-3 times a week', 'Longer squeezes, then a dumbbell on the hip or the barbell Kas bridge'],
  phases: [['setup', 'Hips a little low', 0, 0.6, 'natural', 0.5, 'Upper back on the bench edge (just below the shoulder blades), right foot flat, left knee up over the hip, hands on the hips; hips a little below level.'],
    ['up', 'Hips up', 0.6, 1.6, 'exhale', 0.95, 'Drive through the right heel and lift the hips to level; the trunk only pivots a little on the bench.'],
    ['squeeze', 'Squeeze', 1.6, 2.4, 'hold', 1, 'Tuck the pelvis, ribs down, chin tucked; squeeze the right glute with the hips level.'],
    ['down', 'Lower', 2.4, 3.9, 'inhale', 0.7, 'Lower only a short way, to a little below level; do not sit down.'],
    ['reset', 'Reset', 3.9, 4.5, 'natural', 0.5, 'Keep the tension; repeat, then switch legs.']],
  mistakes: [['Lowering all the way to the floor', 'Keep the range short: just below level to level.'], ['Arching the low back at the top', 'Tuck the pelvis and keep the ribs down.'], ['Pelvis dropping on the free side', 'Keep both hip bones level; brace.'], ['Pushing through the toes', 'Drive through the heel with the shin vertical at the top.']],
  kin: [['Bench height', 'Knee height, about 40-45 cm (Contreras 2015)', ['contreras2015']], ['Hip flexion', 'Short range near full hip extension (clinical opinion)'], ['Knee flexion', 'About 90 degrees at the top (Contreras 2015)', ['contreras2015']], ['Trunk inclination', 'About level at the top (clinical opinion)'], ['Free leg', 'Knee held up, bent about 90 degrees (clinical opinion)'], ['Tempo', 'Controlled with a squeeze at the top (clinical opinion)']],
  sources: ['contreras2015'], measure: 'rootTravel', planted: ['leg_r'],
  safety: { cautions: ['Use a stable bench that cannot slide; pad the edge for the upper back.', 'Hamstring cramp: move the foot a little further away.'], modify: ['Both feet down (bodyweight Kas bridge).'], regressions: ['Kas glute bridge on two legs.', 'Single-leg glute bridge on the floor.'], progressions: ['Dumbbell on the working hip.', 'Barbell Kas glute bridge.'] },
});
const BENCH_H = 42, BENCH_D = 36, EDGE = [0, BENCH_H, 0];
const CHEST = rig.shapes.find((x) => x.id === 'chest');
const BACK_PT = [r1(CHEST.c[0] - CHEST.r[0] * Math.sqrt(1 - ((8 - CHEST.c[1]) / CHEST.r[1]) ** 2)), 8, 0];
const base = (() => { const p = H.lieBase(); p.root.pos = [40, 50, 0]; Object.assign(p.ch, { spine_l5: { rot: 0, flex: -3, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: { rot: 0, flex: 3, latFlex: 0 } }); p.ch.sc_r = { protract: 4, elevate: 2 }; p.ch.sc_l = { protract: 4, elevate: 2 }; return p; })();
function trunk(pitch, l5 = null) {
  const p = clone(base); p.root.rot = { pitch: r1(pitch) }; if (l5 != null) p.ch.spine_l5 = { rot: 0, flex: l5, latFlex: 0 };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => V.sub(V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BACK_PT)), EDGE).map((v) => v * 3)]).pose;
  const tilt = pitch - 90;
  s.ch.neck_c7 = { rot: 0, flex: r1(18 + 0.15 * tilt) }; s.ch.head_c1 = { rot: 0, flex: r1(12 + 0.1 * tilt) };
  return s;
}
const trunkTilt = (W) => Math.atan2(W.hip_r.p[1] - W.shoulder_r.p[1], W.hip_r.p[0] - W.shoulder_r.p[0]) / R.DEG;
let lo = 60, hi = 120, P_TOP = 90;
for (let i = 0; i < 40; i++) { P_TOP = (lo + hi) / 2; if (trunkTilt(L.fk(trunk(P_TOP))) < 0) lo = P_TOP; else hi = P_TOP; }
P_TOP = r1(P_TOP);
const STANCE = 11, RANGE = 20, HF = +(process.env.HF ?? 85), KF = +(process.env.KF ?? 90);
const contacts = [H.legC('r', { pole: [1, 0.3, 0.15] }), H.legC('l', { pole: [1, 0.3, -0.15] })];
const Wtop = L.fk(trunk(P_TOP));
const FOOT = (() => { let a = Wtop.hip_r.p[0] + 20, b = Wtop.hip_r.p[0] + 60, x = 0; for (let i = 0; i < 40; i++) { x = (a + b) / 2; const p = trunk(P_TOP); p.ik = { leg_r: { target: [x, L.ANKLE_H, STANCE], weight: 1 } }; if (H.kneeOf(L.fk(p, [contacts[0]]), 'r') > 90) a = x; else b = x; } return [r1(x), L.ANKLE_H, STANCE]; })();
let armSeed = null;
function poseAt(f) {
  const pitch = P_TOP - RANGE + RANGE * f, g = Math.max(0, Math.min(1, f)), p = trunk(pitch, r1(-3 + 5 * g));
  p.ik = { leg_r: { target: FOOT.slice(), weight: 1 }, leg_l: { target: [0, 0, 0], weight: 0 } };
  let q = H.fitLeg(p, 'r', contacts[0], FOOT); delete q.__cost;
  q.ch.hip_l = { flex: HF, abd: 4, rot: 0 }; q.ch.knee_l = { flex: KF }; q.ch.ankle_l = { dorsi: -10 };
  // hands on the front of the hips (wrist just above the hip joint, toward the thigh)
  const W = L.fk(q, contacts), u = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm(V.cross(u, [0, 0, 1]));
  const tgt = V.add(W.hip_r.p, V.add(V.scale(n, +(process.env.HN ?? 13)), V.add(V.scale(u, 4), [0, 0, 4])));
  q = L.armToTarget(q, tgt, { wrist: { pron: 90, flex: 10, dev: 0 }, axial: 0, axialW: 0.01, guess: armSeed || [40, 40, 0] });
  armSeed = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  q.__armErr = V.len(V.sub(L.fk(q, contacts).wrist_r.p, tgt));
  return q;
}
const FS = [1, 0.875, 0.75, 0.625, 0.5, 0.375, 0.25, 0.125, 0];
const all = {}; let armErr = 0; for (const f of FS) { all[f] = poseAt(f); armErr = Math.max(armErr, all[f].__armErr); delete all[f].__armErr; }
const sq = poseAt(1.015); delete sq.__armErr;
const poses = { bottom: all[0], top: all[1], squeeze: sq };
for (const f of FS.slice(1, -1)) poses[`k${Math.round(f * 1000)}`] = all[f];
const up = FS.slice(1, -1).reverse();
const keyframes = [{ t: 0, pose: 'bottom' }, { t: 0.6, pose: 'bottom' }];
up.forEach((f) => keyframes.push({ t: +(0.6 + 1.0 * f).toFixed(3), pose: `k${Math.round(f * 1000)}` }));
keyframes.push({ t: 1.6, pose: 'top' }, { t: 2.0, pose: 'squeeze' }, { t: 2.4, pose: 'top' });
up.slice().reverse().forEach((f) => keyframes.push({ t: +(2.4 + 1.5 * (1 - f)).toFixed(3), pose: `k${Math.round(f * 1000)}` }));
keyframes.push({ t: 3.9, pose: 'bottom' }, { t: 4.5, pose: 'bottom' });
const ex = H.module_(meta, contacts, poses, keyframes);
const bench = { id: 'bench', kind: 'bench', center: [r1(EDGE[0] - BENCH_D / 2), 0, 0], size: [BENCH_D, BENCH_H, 150] };
ex.props = [bench];
let pivot = 0, buttMin = 1e9, freeFoot = 1e9;
const rep = P.check(ex, { planted: ['leg_r'] });
H.loopReport(ex, { probe: (W) => { buttMin = Math.min(buttMin, H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'pelvis')); freeFoot = Math.min(freeFoot, H.bottomOf(W, 'foot_l')); pivot = Math.max(pivot, V.len(V.sub(V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BACK_PT)), EDGE)));
} });
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Bench height', 'setup', `${BENCH_H} cm`); set('Bench height', 'peak', 'Upper back (just below the shoulder blades) pivots on the edge through about 20°');
set('Hip flexion', 'setup', `${d(poses.bottom.ch.hip_r.flex)} at the bottom of the short range (buttocks ${r1(buttMin)} cm off the floor)`); set('Hip flexion', 'peak', `${d(poses.top.ch.hip_r.flex)} at the top, pelvis tucked`);
set('Knee flexion', 'setup', `${d(H.kneeOf(Wb, 'r'))} at the bottom`); set('Knee flexion', 'peak', `${d(H.kneeOf(Wt, 'r'))} (knee over the ankle)`);
set('Trunk inclination', 'setup', `${d(-trunkTilt(Wb))} below level`); set('Trunk inclination', 'peak', `${d(Math.abs(trunkTilt(Wt)))} (level)`);
set('Free leg', 'setup', `Left hip ${HF}°, knee ${KF}°`); set('Free leg', 'peak', 'Unchanged; the knee stays over the hip');
set('Tempo', 'setup', 'Hips a little below level 0.6 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s squeeze, 1.5 s down, 0.6 s reset');
const pk = P.measureRange(ex, meta, { name: 'rootTravel', pad: 2 });
console.log(`Bodyweight Single Leg Kas Glute Bridge: pitch ${P_TOP - RANGE}..${P_TOP}, foot ${FOOT}, wrote ${L.write(ex)}\n  floor ${rep.floor} slide ${rep.slide} jump ${JSON.stringify(rep.jump)} pivotErr ${pivot.toFixed(2)} buttMin ${r1(buttMin)} freeFoot ${r1(freeFoot)} armErr ${r1(armErr)} peak ${pk}`);
P.gate(ID, [...rep.bad.filter((b) => !/^peak/.test(b)), armErr > 2 && `hands off the hips ${r1(armErr)}`, freeFoot < 5 && 'free foot low', buttMin < 3 && 'buttocks on the floor']);
