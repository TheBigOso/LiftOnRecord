// 90 degrees Single Knee Crunch.
// Unilateral (authored right; the player mirrors): supine on a mat with both legs in tabletop (hips and knees bent about
// 90 degrees, shins level), fingertips behind the head with the elbows wide. Curl the head, shoulders and shoulder blades
// off the mat while drawing the right knee in toward the chest; the left leg holds the tabletop. Squeeze, then lower the
// trunk and return the right knee over the hip. Built on core-a / b4-core2 (supine lie, spine curl) and core-b cradle
// (hands behind the head, as author-crunch-with-leg-lift.js); legs held in channels (no leg contacts).
const L = require('./lib');
const { r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const F = require('./families/b7-22');

const ID = '90-degrees-single-knee-crunch';
const meta = F.meta({
  id: ID, name: '90 degrees Single Knee Crunch', url: '',
  aliases: ['Tabletop single knee crunch', '90-90 crunch with knee pull', 'Single-leg tuck crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hip flexors', 'Obliques'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (trunk flexion with one-leg hip flexion)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['core', 'hip_flexors_r'], synergist: F.both('obliques'), stabilizer: ['hip_flexors_l', 'quads_l', 'quads_r'], lengthened: [] },
  notes: { core: 'Rectus abdominis curls the ribs toward the pelvis (Escamilla 2016) and the pelvis up toward the ribs with the knee (clinical opinion).', hip_flexors_r: 'Draw the right knee toward the chest (clinical opinion).', obliques_r: 'Assist trunk flexion (Escamilla 2016).', obliques_l: 'Assist trunk flexion (Escamilla 2016).', hip_flexors_l: 'Hold the left thigh vertical (clinical opinion).', quads_l: 'Hold the left knee at 90 degrees (clinical opinion).', quads_r: 'Hold the knee bend (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl up and pull the knee in, breathe in as you lower.', cadence: 'About 1 s up, 1.6 s down' },
  rx: { sets: '2-4', reps: '10-15 each side', tempo: '1-0.5-1.5-0', rest: '30-60 s', load: 'Bodyweight', progression: 'Alternate sides without resting the head' },
  phases: [
    { id: 'setup', label: 'Tabletop', end: 0.8, cue: 'Lie on your back, both legs up in tabletop, fingertips behind the head, elbows wide.', w: 0.35 },
    { id: 'curl', label: 'Curl and pull', end: 1.8, breath: 'exhale', cue: 'Curl the head and shoulders up and draw the right knee in toward the chest.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.3, breath: 'hold', cue: 'Squeeze; the left leg stays in tabletop.', w: 1 },
    { id: 'lower', label: 'Lower', end: 3.9, breath: 'inhale', cue: 'Lower the shoulders and return the right knee over the hip.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 4.6, cue: 'Tabletop again; repeat, then switch sides.', w: 0.35 },
  ],
  mistakes: [['Pulling on the head', 'Hands only cradle the head; lift with the abs.'], ['Left leg drifting', 'Keep the left knee over the hip.'], ['Low back arching', 'Keep the low back pressed into the mat.'], ['Rushing', 'Lower slowly.']],
  kin: [['Upper trunk (T12 to C7) from the floor', 'Head, shoulders and shoulder blades clear the mat (clinical opinion)', []], ['Lumbar flexion', 'Small: about 3 degrees in a crunch, cited by Escamilla 2016', ['escamilla2016']], ['Right hip flexion', 'From about 90 degrees (tabletop) toward the chest (clinical opinion)', []], ['Left leg', 'Tabletop held (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1.5 s down (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Neck strain: rest the head between reps (clinical opinion).', 'Low-back pain with the legs up: keep the left foot on the floor (clinical opinion).'] }, { modify: ['Left foot on the floor, knee bent.'], regressions: ['Crunch with the feet flat.'], progressions: ['Alternate knees each rep (bicycle without the twist).'] }),
  act: { core: [0.15, 0.6], hip_flexors_r: [0.25, 0.55], obliques_r: [0.1, 0.3], obliques_l: [0.1, 0.3], hip_flexors_l: [0.25, 0.3], quads_l: [0.1, 0.12], quads_r: [0.1, 0.12] },
  cite: ['escamilla2016'],
  guides: [{ id: 'knee', kind: 'path', joint: 'knee_r', from: 0.8, to: 1.8, label: 'Knee to chest' }],
  checks: { stillJoints: ['pelvis', 'hip_l', 'knee_l', 'ankle_l'] },
});
meta.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 0.6, 62] }];
require('fs').writeFileSync(require('path').join(__dirname, `meta/${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));

const lie0 = M.lie({ kneeFlex: 90, headRest: 'hands' });
const lie = clone(lie0); delete lie.ik;
{ let a = 40, b = 140; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; for (const s of ['r', 'l']) { lie.ch[`hip_${s}`] = { flex: m, abd: 2, rot: 0 }; lie.ch[`knee_${s}`] = { flex: 90 }; lie.ch[`ankle_${s}`] = { dorsi: -10 }; } if (CA.thighFromFloor(L.fk(lie)) < 90) a = m; else b = m; }
  for (const s of ['r', 'l']) lie.ch[`hip_${s}`].flex = r1((a + b) / 2); }
const HIP0 = lie.ch.hip_r.flex, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex), PULL = +(process.env.PULL || 32);
function key(k, guess) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  p.ch.hip_r = { flex: r1(HIP0 + PULL * k.f), abd: 2, rot: 0 }; p.ch.knee_r = { flex: r1(90 + 15 * k.f) };
  const out = CB.cradle(p, { floor: k.floor ? 0.2 : 1.0, elbowAnt: -3, elbowOut: 20, guess, ref: k.floor ? guess : null });
  delete out.__cost; return out;
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, floor: true, f: 0 },
  { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 24, f: 0.4 },
  { name: 'top', l5: 2, t12: 20, t6: 16, neck: 30, f: 1 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 30, f: 1.04 },
  { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 22, f: 0.3 },
  { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 12, floor: true, f: 0.05 },
];
let seed = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };
  const p = CB.cradle(CA.spine(clone(lie), lie, { l5: 2, t12: 20, t6: 16 }), { floor: 1.0, guess: g }); if (!seed || p.__cost < seed.__cost) seed = p;
}
const ARM0 = CB.armOf(seed, 'r');
const poses = {}; let prev = ARM0;
for (const k of KEYS) { const p = key(k, k.floor ? ARM0 : prev); prev = CB.armOf(p, 'r'); poses[k.name] = p; }
const keyframes = F.kf([['lie', 0], ['lie', 0.8], ['peel', 1.2], ['top', 1.8], ['topHold', 2.3], ['down', 3.3], ['touch', 3.9], ['lie', 4.2], ['lie', 4.6]]);
const ex = CA.buildModule(meta, poses, keyframes, []);
F.setMeasure(ex, 'hipFlexion', 4);
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']) });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topHold), pk = poses.topHold, d = F.deg;
const kneeChest = L.V.len(L.V.sub(Wt.knee_r.p, Wt.spine_t6.p));
const set = (m, a, b) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(m)); k.setup = a; k.peak = b; };
set('Upper trunk', d(CA.upperFromFloor(Wl)), `${d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Lumbar flexion', `${d(lie.ch.spine_l5.flex)} (slight lordosis)`, `${d(pk.ch.spine_l5.flex)} (low back stays on the mat)`);
set('Right hip flexion', `${d(HIP0)} (tabletop)`, `${d(pk.ch.hip_r.flex)}, knee ${d(pk.ch.knee_r.flex)}`);
set('Left leg', `Hip ${d(HIP0)}, knee 90°`, 'Held');
set('Tempo', 'Tabletop 0.8 s', '1 s up, 0.5 s squeeze, 1.6 s down, 0.7 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} kneeToT6 ${r1(kneeChest)} measure ${JSON.stringify(ex.checks.measure)}`);
M.guard(ID, ex, rep, [rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts']);
