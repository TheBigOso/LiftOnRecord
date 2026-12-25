// Chinese Plank: the bench-
// bridged supine plank. Face up between two benches of the same height: the upper back (shoulder blades) rests across one
// bench, the calves and heels across the other, and the body is held straight and level in the air between them, hands
// resting on the fronts of the thighs. Brace and hold, breathing in short breaths (small chest settles). Bilateral
// isometric. Body: the straight-legged lying base (core-a lie) lifted onto the bench tops; no planted contacts (the
// body rests on the props); arms solved onto the thighs (b6-17 armReach).
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F6 = require('./families/b6-17');
const B = require('./families/b7-36');

const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'chinese-plank', name: 'Chinese Plank', url: '',
  aliases: ['Bench-bridged supine plank', 'Two-bench reverse plank', 'Supine bridge between benches'], bodyPart: 'Waist (core) and posterior chain', secondary: ['Glutes', 'Hamstrings', 'Lower back'], equipment: ['Two flat benches (same height)'],
  mechanics: 'Isometric (whole-body anti-extension and anti-sag hold)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'spinal_extensors_r', 'spinal_extensors_l'], synergist: ['core', 'obliques_r', 'obliques_l'], stabilizer: ['calves_r', 'calves_l', 'upper_traps_r', 'upper_traps_l'], lengthened: [] },
  notes: { glute_max_r: NOTE('Hold the hips up level between the benches'), glute_max_l: NOTE('Hold the hips up level between the benches'), hamstrings_r: NOTE('Hold the hips extended with the heels on the far bench'), hamstrings_l: NOTE('Hold the hips extended with the heels on the far bench'), spinal_extensors_r: NOTE('Keep the trunk from sagging'), spinal_extensors_l: NOTE('Keep the trunk from sagging'), core: NOTE('Braces the trunk into one rigid line'), obliques_r: NOTE('Brace the trunk'), obliques_l: NOTE('Brace the trunk'), calves_r: NOTE('Steady the heels on the bench'), calves_l: NOTE('Steady the heels on the bench'), upper_traps_r: NOTE('Steady the upper back on the bench'), upper_traps_l: NOTE('Steady the upper back on the bench') },
  breathing: { pattern: 'Brace and keep breathing in short breaths through the hold; do not hold the breath.', cadence: 'Short breaths, about one every 2-3 s' },
  rx: { sets: '2-4', reps: '1 hold of 10-30 s', tempo: 'Isometric hold', rest: '60-90 s', progression: 'Longer holds, then benches farther apart' },
  phases: [
    { id: 'setup', label: 'Hold, body straight', end: 1.0, cue: 'Upper back across one bench, calves and heels across the other; lift the hips until the body is one straight line. Hands on the thighs.', w: 0.85 },
    { id: 'breathIn', label: 'Breathe in, stay braced', end: 2.5, breath: 'inhale', cue: 'Short breath in; ribs stay down, hips stay up.', w: 0.9 },
    { id: 'breathOut', label: 'Breathe out, squeeze', end: 4.0, breath: 'exhale', cue: 'Breathe out and squeeze the glutes; no sag.', w: 1 },
    { id: 'breathIn2', label: 'Breathe in', end: 5.5, breath: 'inhale', cue: 'Keep the line from the shoulders to the heels.', w: 0.9 },
    { id: 'reset', label: 'Hold', end: 6.5, cue: 'Hold to time, then lower the hips to the floor between the benches.', w: 0.85 },
  ],
  mistakes: [['Hips sagging between the benches', 'Squeeze the glutes and brace; shorten the hold if the hips drop.'], ['Arching the low back (ribs flaring)', 'Ribs down; tuck the pelvis slightly.'], ['Benches too far apart for your level', 'Start with the benches closer (calves rather than heels on the bench).'], ['Holding the breath', 'Short breaths through the brace.']],
  kin: [['Body line', 'Shoulders, hips and heels in one straight, level line (clinical opinion)', []], ['Supports', 'Upper back on one bench, calves and heels on the other (clinical opinion)', []], ['Hips', 'Hips extended to neutral, knees straight (clinical opinion)', []], ['Tempo', 'Isometric hold, about 10-30 s (clinical opinion)', []]],
  safety: { cautions: ['Advanced: the whole body is suspended; set two sturdy benches of the same height that cannot slide apart.', 'Have the floor clear under you so you can lower the hips down safely.', 'Neck discomfort: support the head with the upper back further onto the bench.', 'High blood pressure: keep breathing; long breath-held efforts raise blood pressure.'], modify: ['Benches closer together (support under the calves).', 'Shorter holds.'], regressions: ['Glute bridge hold on the floor.', 'Single-bench hip thrust hold (feet on the floor).'], progressions: ['Longer holds.', 'Benches farther apart.', 'Single-leg hold.'] },
  act: { glute_max_r: [0.4, 0.55], glute_max_l: [0.4, 0.55], hamstrings_r: [0.35, 0.5], hamstrings_l: [0.35, 0.5], spinal_extensors_r: [0.35, 0.5], spinal_extensors_l: [0.35, 0.5], core: [0.3, 0.45], obliques_r: [0.25, 0.35], obliques_l: [0.25, 0.35], calves_r: [0.15, 0.2], calves_l: [0.15, 0.2], upper_traps_r: [0.15, 0.2], upper_traps_l: [0.15, 0.2] },
  props: [],
  guides: [{ id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [-5, 5], label: 'Hips level with the body line' }],
  checks: { stillJoints: ['pelvis', 'ankle_r', 'ankle_l'], plantedContacts: [] },
});

const BH = 45;                                   // bench height (cm)
const base = CA.lie({ kneeFlex: 0, headRest: 'floor' }).pose;
const P0 = clone(base);
P0.root.pos[1] = r1(P0.root.pos[1] + BH);
// head in line with the trunk (no mat to rest on): neutral neck
P0.ch.neck_c7 = { rot: 0, flex: -2 }; P0.ch.head_c1 = { rot: 0, flex: -2 };
const W0 = L.fk(P0);
// hands resting on the front of the thighs, arms long
function arms(p) {
  let q = p;
  for (const s of ['r', 'l']) {
    const W = L.fk(q), sg = s === 'r' ? 1 : -1;
    const wrist = V.add(W[`hip_${s}`].p, [12, 11, 4 * sg]);
    q = F6.armReach(q, s, { wrist, palm: [0, -1, 0], fingers: [1, -0.1, 0], elbow: 10, extra: [(Wx) => [`forearm_${s}`, `hand_${s}`].map((id) => Math.min(0, F6.gapTo(Wx, `thigh_${s}`, Wx[`wrist_${s}`].p) - 0) * 0)] });
    delete q.__cost;
  }
  return q;
}
const hold = arms(P0);
function breath(d) { const p = clone(hold); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { flex: r1(hold.ch.spine_t6.flex - d) }); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { flex: r1(hold.ch.spine_t12.flex - d * 0.5) }); return p; }
const poses = { hold, inhale: breath(1.5), exhale: breath(-0.8) };
const keyframes = [{ t: 0, pose: 'hold' }, { t: 1.0, pose: 'hold' }, { t: 2.5, pose: 'inhale' }, { t: 4.0, pose: 'exhale' }, { t: 5.5, pose: 'inhale' }, { t: 6.5, pose: 'hold' }];
const ex = H.module_(meta, [], poses, keyframes);
// benches crosswise under the shoulder blades and under the calves / heels
const shX = r1((W0.spine_t6.p[0] + W0.neck_c7.p[0]) / 2 - 2), heelX = r1(W0.ankle_r.p[0] - +(process.env.HB || 18));
ex.props = [{ id: 'benchA', kind: 'bench', center: [shX, 0, 0], size: [30, BH, 110] }, { id: 'benchB', kind: 'bench', center: [heelX, 0, 0], size: [30, BH, 110] }];
// support check: lowest body point over each bench sits on (not in) the bench top
const overBench = (W, b) => { let lo = 1e9; for (const s of L.rig.shapes) { const g = L.R.shapeWorld(W, s); const pts = g.kind === 'capsule' ? [g.a, g.b] : [g.c]; for (const pt of pts) if (Math.abs(pt[0] - b.center[0]) < b.size[0] / 2) lo = Math.min(lo, CA.bottomOf(W, s.id)); } return lo; };
let supA = [1e9, -1e9], supB = [1e9, -1e9];
const rep = H.loopReport(ex, { probe: (W) => { const a = overBench(W, ex.props[0]) - BH, b = overBench(W, ex.props[1]) - BH; supA = [Math.min(supA[0], a), Math.max(supA[1], a)]; supB = [Math.min(supB[0], b), Math.max(supB[1], b)]; } });
const sc = CA.scan(ex);
const line = 180 - V.angle(V.sub(W0.shoulder_r.p, W0.hip_r.p), V.sub(W0.ankle_r.p, W0.hip_r.p));
B.kinRow(ex, 'Body line', `${line.toFixed(0)}° shoulder-hip-ankle (straight), level at ${BH} cm`, 'Held; the chest rises about a centimetre with each breath');
B.kinRow(ex, 'Supports', `Upper back across bench A (centre ${shX} cm), calves and heels across bench B (centre ${heelX} cm)`, `${Math.round(heelX - shX)} cm between the bench centres`);
B.kinRow(ex, 'Hips', `Hip ≈${Math.round(hold.ch.hip_r.flex)}° (neutral), knees ≈${Math.round(hold.ch.knee_r.flex)}°`, 'Held');
B.kinRow(ex, 'Tempo', 'Hold', '6.5 s loop of a continuous hold with breathing');
ex.checks.measure = { name: 'hipFlexion', min: -4, max: 8 };
console.log(`Chinese plank: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} scan ${JSON.stringify(sc)} supportA ${supA.map((v) => v.toFixed(2))} supportB ${supB.map((v) => v.toFixed(2))}`);
if (sc.floor < -0.5 || sc.limits.length || supA[0] < -0.6 || supB[0] < -0.6 || supA[0] > 2.5 || supB[0] > 2.5) { console.error('FAIL chinese-plank'); process.exitCode = 1; }
