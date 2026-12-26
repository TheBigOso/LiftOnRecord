// Lying Bench Crunch with Leg Adduction:
// lying on the back along a flat bench, fingertips lightly behind the head with the elbows wide, hips and knees
// bent about 90 degrees (tabletop) with the knees opened wide. Curl the head, shoulders and shoulder blades up while the
// knees squeeze together (hip adduction); squeeze briefly, then lower and let the knees open again. The low back and
// pelvis stay on the pad. Bilateral. The crunch is author-crunch-on-bench.js (core-a lie / spine / cradle, lifted onto a
// 45 cm bench); the legs are channel-driven (b7-39 legThigh) and the pad runs from the head to just past the buttocks.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const H = require('./families/hips');
const F = require('./families/b7-39');
const F7 = require('./families/b7-22');
const B5 = require('./families/b5-cablepull');
const K = require('./families/b8-52');
const ID = 'lying-bench-crunch-with-leg-adduction', BH = 45;
const meta = F7.meta({
  id: ID, name: 'Lying Bench Crunch with Leg Adduction', url: K.GV(21733, 'lying-bench-crunch-with-leg-adduction-female'), refTitle: 'Lying Bench Crunch with Leg Adduction (female)',
  aliases: ['Bench crunch with knee squeeze', 'Tabletop bench crunch with adduction', 'Flat bench crunch, knees open and close'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (adductors, hip flexors)'],
  equipment: ['Flat bench'], difficulty: 'Beginner', mechanics: 'Compound (trunk flexion with hip adduction, legs held in tabletop)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' }, front: { yaw: 90, pitch: 16, label: 'Front' } },
  muscles: { target: ['core', ...F7.both('adductors')], synergist: F7.both('obliques', 'hip_flexors'), stabilizer: F7.both('glute_med', 'quads'), lengthened: [] },
  notes: { core: 'Rectus abdominis curls the head and shoulders up (crunch: Escamilla 2006).', adductors_r: 'Squeeze the knees together from the open position (clinical opinion).', adductors_l: 'Squeeze the knees together from the open position (clinical opinion).', hip_flexors_r: 'Hold the thighs up in tabletop (clinical opinion).', hip_flexors_l: 'Hold the thighs up in tabletop (clinical opinion).', obliques_r: 'Help curl the trunk (Escamilla 2006).', obliques_l: 'Help curl the trunk (Escamilla 2006).', glute_med_r: 'Control the knees opening (clinical opinion).', glute_med_l: 'Control the knees opening (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl up and squeeze the knees, in as you lower and open them.', cadence: 'About 1 s up, 1.5 s down' },
  rx: { sets: '2-3', reps: '10-15', tempo: '1-1-2-0', rest: '45-60 s', load: 'Bodyweight', progression: 'A small ball or pillow squeezed between the knees' },
  phases: [
    { id: 'setup', label: 'Lie on the bench', end: 0.8, cue: 'Lie along the bench, fingertips behind the head, elbows wide, hips and knees at 90 degrees with the knees open.', w: 0.25 },
    { id: 'up', label: 'Curl and squeeze', end: 1.8, breath: 'exhale', cue: 'Curl the head and shoulders up and squeeze the knees together.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.3, breath: 'hold', cue: 'Hold the curl and the knee squeeze.', w: 1 },
    { id: 'down', label: 'Lower', end: 3.8, breath: 'inhale', cue: 'Lower slowly and let the knees open again.', w: 0.3 },
    { id: 'reset', label: 'Rest', end: 4.4, cue: 'Head down, knees open; repeat.', w: 0.25 },
  ],
  mistakes: [['Pulling on the head', 'Fingertips only; elbows stay wide.'], ['Legs dropping off tabletop', 'Keep the hips and knees at 90 degrees.'], ['Low back arching off the pad', 'Keep the low back pressed into the bench.'], ['Letting the knees flop open', 'Open them under control.']],
  kin: [['Upper trunk (T12 to C7) from the bench', 'Shoulder blades curl off the pad (clinical opinion)', ['escamilla2006']], ['Hip adduction', 'Knees from open (about 30 degrees each side) to together (clinical opinion)', []], ['Hips and knees', 'About 90 degrees each, shins level (clinical opinion)', []], ['Tempo', 'About 1 s up, a short squeeze, 1.5 s down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench; sit on it first, then lie back, and roll to the side to get up.', 'Neck strain: rest the head between reps.'], modify: ['Feet on the bench, knees squeezing together.'], regressions: ['Crunch on the floor.'], progressions: ['Squeeze a small ball between the knees.'] },
  act: Object.assign({ core: [0.1, 0.6] }, F7.act2({ adductors: [0.08, 0.45], obliques: [0.05, 0.3], hip_flexors: [0.2, 0.35], glute_med: [0.05, 0.15], quads: [0.05, 0.12] })),
  cite: ['escamilla2006'],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 1.8, label: 'Knees squeeze together' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: [] },
});
const B = C.lie({ kneeFlex: 0, headRest: 'hands' });
let lie = clone(B.pose);
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const ABD = 30, ROT = 10;
const legs = (p, f) => { let q = p; for (const s of ['r', 'l']) q = F.legThigh(q, s, { thigh: 90, knee: 90, dorsi: -10, abd: r1(ABD * (1 - f) - 1.5 * f), rot: r1(-ROT * (1 - f)) }); return q; };
lie = legs(lie, 0);
function curl(k, guess) {
  let p = C.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  C.neck(p, k.neck == null ? NECK0 : k.neck);
  p = legs(p, k.f);
  return C.cradle(p, { floor: k.floor, elbowAnt: k.elbowAnt, guess, wristRef: k.floor && guess ? guess.wrist_r : null });
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, floor: true, elbowAnt: -3, f: 0 },
  { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 24, f: 0.4 },
  { name: 'top', l5: 2, t12: 20, t6: 16, neck: 30, f: 1 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 30, f: 1.02 },
  { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 22, f: 0.3 },
  { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 12, floor: true, elbowAnt: -2, f: 0.05 },
];
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder_r: { plane: -5, elev: 126, axial }, elbow_r: { flex: 136 }, wrist_r: { pron, flex: 16, dev: -20 }, sc_r: { protract: -2, elevate: 2 } };
  const p = curl(KEYS[2], g); if (!best || p.__cost < best.__cost) best = p;
}
const arm = (p) => ({ shoulder_r: p.ch.shoulder_r, elbow_r: p.ch.elbow_r, wrist_r: p.ch.wrist_r, sc_r: p.ch.sc_r });
const ARM0 = arm(best);
const poses = {}; let prev = ARM0;
for (const k of KEYS) { const p = curl(k, k.floor ? ARM0 : prev); prev = arm(p); delete p.__cost; poses[k.name] = p; }
for (const p of Object.values(poses)) p.root.pos[1] = +(p.root.pos[1] + BH).toFixed(2);
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'peel' }, { t: 1.8, pose: 'top' }, { t: 2.3, pose: 'topHold' }, { t: 3.3, pose: 'down' }, { t: 3.9, pose: 'touch' }, { t: 4.4, pose: 'lie' }];
const ex = C.buildModule(meta, poses, keyframes, []);
const Wl = L.fk(poses.lie), Wt = L.fk(poses.top);
// pad from behind the head to just past the buttocks
const minX = Math.min(...['hair', 'head'].map((id) => B5.extreme(Wl, id, [-1, 0, 0])[0])), maxX = Math.max(...['buttock_r', 'buttock_l'].map((id) => B5.extreme(Wl, id, [1, 0, 0])[0])) + 6;
ex.props = [{ id: 'bench', kind: 'bench', center: [r1((minX + maxX) / 2), 0, 0], size: [r1(maxX - minX + 6), BH, 30] }];
const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) };
const rep = C.scan(ex, { upper: (W) => C.upperFromFloor(W), lowBack: (W) => C.minOf(W, ['abdomen', 'pelvis', 'buttock_r']) - BH });
let pad = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), []); pad = Math.min(pad, ...['pelvis', 'buttock_r', 'buttock_l', 'abdomen', 'chest', 'traps_r'].map((id) => H.bottomOf(W, id) - BH)); } }
const set = F.setKin(ex), d = F.deg;
set('Upper trunk', d(C.upperFromFloor(Wl)), `${d(C.upperFromFloor(Wt))} (upper back ${r1(C.bottomOf(Wt, 'chest') - BH)} cm off the pad)`);
set('Hip adduction', `Knees open: ${d(ABD)} abduction each side, knees ${r1(V.len(V.sub(Wl.knee_r.p, Wl.knee_l.p)))} cm apart`, `Knees together (${r1(V.len(V.sub(Wt.knee_r.p, Wt.knee_l.p)))} cm between the knee joints)`);
set('Hips and knees', `Hip ${d(lie.ch.hip_r.flex)} (thighs vertical), knee ${d(C.kneeOf(Wl, 'r'))}`, 'Unchanged');
set('Tempo', 'Rest 0.8 s', '1.0 s up, 0.5 s squeeze, 1.6 s down, 0.5 s rest');
F.finish(meta.exercise.name, ex, rep, [pad < -1.5 && `body into the pad ${r1(pad)}`, rep.lowBack[1] > 1.5 && `low back lifts ${rep.lowBack[1]}`]);
console.log('  pad', r1(pad), JSON.stringify(ex.props[0]));
