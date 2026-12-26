// Dumbbell Hip Supported Romanian Deadlift.
// Read as a pad-supported hinge: standing with the feet planted hip width and the knees soft, the front of the
// upper thighs resting against a padded box at upper-thigh height. A dumbbell in each hand, arms long beside the narrow pad, palms facing in.
// The trunk hinges forward over the pad with a flat back (the pelvis folds about the hips; legs and feet stay still) until
// the trunk is close to level, the dumbbells hanging straight down past the sides of the pad; then the hips extend back to
// standing. The pad takes the balance demand, so the hamstrings and glutes can be loaded with less low-back and balance
// work than in a free RDL. Bilateral, handle grip.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const B = require('./families/b3-back');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-hip-supported-romanian-deadlift', name: 'Dumbbell Hip Supported Romanian Deadlift', url: '',
  aliases: ['Pad-supported dumbbell RDL', 'Hip-supported dumbbell hinge', 'Supported Romanian deadlift'],
  bodyPart: 'Hips (hamstrings, glutes)', secondary: ['Lower back (erector spinae)'], equipment: ['Dumbbell', 'Padded box (hip support)'],
  difficulty: 'Beginner', mechanics: 'Compound (hip hinge)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['lats*', 'forearm_flexors*', 'rhomboids_midtrap*', 'core'], lengthened: ['hamstrings*'] },
  notes: {
    'hamstrings*': 'Lengthen as the trunk lowers and pull the trunk back up (hip extension); RDLs load the hamstrings strongly (Lee 2018).',
    'glute_max*': 'Extend the hips back to standing.', 'spinal_extensors*': 'Hold the back flat; the pad and the still legs keep the low back demand moderate (clinical opinion).',
    'adductors*': 'Help extend the hips from the bottom.', 'lats*': 'Keep the arms long and the dumbbells close.', 'forearm_flexors*': 'Grip the dumbbells.',
    'rhomboids_midtrap*': 'Keep the shoulder blades set.', core: 'Holds the trunk rigid.',
  },
  breathing: ['Breathe in and brace before you hinge, breathe out as you rise.', 'About 2 s down, short pause, 1.5 s up'],
  rx: ['2-3', '10-15', '2-0.3-1.5 (down-pause-up, seconds)', '1-2 times a week', 'Add reps, then weight; free-standing dumbbell RDL'],
  phases: [['setup', 'Stand against the pad', 0, 0.8, 'inhale', 0.25, 'Stand with the front of the upper thighs against the pad, feet hip width, knees soft, dumbbells hanging in front, palms facing back.'],
    ['lower', 'Hinge over the pad', 0.8, 3.0, 'hold', 0.85, 'Fold forward at the hips over the pad with a flat back, arms long, until the trunk is close to level.'],
    ['bottom', 'Trunk about level', 3.0, 3.3, 'hold', 0.95, 'Brief pause with a stretch behind the thighs; back flat, neck long.'],
    ['rise', 'Hips extend', 3.3, 4.8, 'exhale', 1, 'Breathe out and squeeze the glutes to bring the trunk back up to standing.'],
    ['reset', 'Stand tall', 4.8, 6.0, 'natural', 0.25, 'Stand tall against the pad and repeat.']],
  mistakes: [['Rounding the back to go lower', 'Stop where the back stays flat.'],
    ['Leaning back at the top', 'Finish tall with the glutes, ribs down; no lean back.'],
    ['Bending the knees to reach lower', 'Keep the knees soft and still; the movement is at the hips.']],
  kin: [['Hip flexion', 'Hinge until the trunk is about level, back flat (clinical opinion)'],
    ['Knee flexion', 'Soft knees, about 5-15 degrees, still (clinical opinion)'],
    ['Lumbar motion', 'Neutral spine; the movement comes from the hips', ['lee2018']],
    ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)']],
  sources: ['lee2018', 'mcallister2014'],
  safety: { cautions: ['Make sure the box or pad is stable and padded and cannot slide forward before leaning on it.'],
    modify: ['Shorter range if the hamstrings feel a strain.'], regressions: ['No dumbbells.', 'Hip hinge with a dowel along the back.'],
    progressions: ['Free-standing dumbbell Romanian deadlift.', 'Slower lowering (3 s).'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'knee_r', 'knee_l'],
  guides: [{ id: 'trunkPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 3.0, label: 'Fold forward over the pad' }],
});

const base = F.standing({ stance: 12, knee: 8 });
const p0 = clone(base.pose);
p0.ch.sc_r = { protract: 2, elevate: -2 }; p0.ch.sc_l = clone(p0.ch.sc_r);
const W0 = L.fk(p0, base.contacts), HIP = W0.hip_r.p.slice(), P0 = (p0.root.rot.pitch || 0);
// pad: a padded box whose back face touches the front of the thighs, top a little below the hip joints
const frontAt = (W, y) => Math.max(...['quad_r', 'quad_l', 'thigh_r', 'thigh_l'].map((id) => { const s = L.rig.shapes.find((x) => x.id === id); let m = -1e9; for (let x = -10; x <= 40; x += 0.25) { const d = F.shapeDist(W, s, [x, y, W[id.endsWith('_r') ? 'hip_r' : 'hip_l'].p[2]]); if (d < 0) m = Math.max(m, x); } return m; }));
const TOPY = r1(HIP[1] - Number(process.env.DROP ?? 9)), PADX = r1(frontAt(W0, TOPY - 6) + 0.3), DEPTH = 16;
const PW = 22; // narrow pad: the dumbbells pass beside it
const pad = { id: 'pad', kind: 'box', center: [r1(PADX + DEPTH / 2), 0, 0], size: [DEPTH, TOPY, PW] };
const padBox = { id: 'pad', c: [PADX + DEPTH / 2, TOPY / 2, 0], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [DEPTH / 2, TOPY / 2, PW / 2] };
function key(h, spine) {
  const q = clone(p0);
  q.root.rot = Object.assign({}, q.root.rot, { pitch: r1(P0 - h) });
  for (const s of ['r', 'l']) q.ch[`hip_${s}`] = Object.assign({}, p0.ch[`hip_${s}`], { flex: r1(p0.ch[`hip_${s}`].flex + h) });
  Object.assign(q.ch, { spine_l5: { rot: 0, flex: spine[0], latFlex: 0 }, spine_t12: { rot: 0, flex: spine[1], latFlex: 0 } });
  const nk = -Math.min(h, 80) * 0.15; q.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.45) }; q.ch.head_c1 = { rot: 0, flex: r1(nk * 0.55) };
  let s = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.pos.2'], [L.obj.at('hip_r', HIP, 3)]).pose;
  s = F.plantLegs(s, base.contacts);
  return s;
}
const HMAX = Number(process.env.HMAX ?? 76), FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, err = {};
let g = { plane: 10, elev: 8, axial: 0, flex: 5, pron: 90 };
FS.forEach((f, i) => {
  const k = f * f * (3 - 2 * f) * 0.35 + f * 0.65, p = key(HMAX * k, [r1(-3 * k), 0]);
  p.ch.sc_r = { protract: r1(2 + 2 * k), elevate: -2 };
  const Sh = L.fk(p, base.contacts).shoulder_r.p;
  // arms hang straight down beside the pad (neutral grip, dumbbells fore-aft), a little out from the thighs
  const wr = V.add(Sh, V.scale(V.norm([0.02, -1, Number(process.env.OUT ?? 0.16)]), L.reach(6)));
  const q = F.solveArm(p, { wrist: wr, palm: [0, 0, -1], thumb: [1, 0, 0], wPalm: 4, wThumb: 3, guess: g });
  err[`h${i}`] = q.__err; g = F.armGuess(q); poses[`h${i}`] = F.mirrorArm(q);
});
const T = M.phaseT(meta), D = meta.timeline.duration, N = FS.length - 1;
const keyframes = M.upDown(FS.map((_, i) => `h${i}`), { u0: T.lower.start, u1: T.lower.end, d0: T.rise.start, d1: T.rise.end, D });
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [pad, ...clone(F.DUMBBELLS)];
const rep = S.scan(ex, { box: { center: pad.center, size: pad.size } });
F.gate(meta.exercise.id, rep);
let bodyPad = { d: 1e9 };
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose(D * i / 200), ex.contacts); const b = B.bodyBoxClear(W, [padBox], ['quad_r', 'quad_l', 'thigh_r', 'thigh_l', 'pelvis', 'buttock_r', 'buttock_l']); if (b.d < bodyPad.d) bodyPad = { ...b, t: +(D * i / 200).toFixed(2) }; } }
if (bodyPad.d < -1) { console.error('FAIL: body into the pad', JSON.stringify(bodyPad)); process.exitCode = 1; }
M.setMeasure(ex, 'hipFlexion', 4);
const Wt = L.fk(poses.h0, base.contacts), Wb = L.fk(poses[`h${N}`], base.contacts), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.h0.ch.hip_r.flex)}°, thighs on the pad (pad top ${TOPY} cm, ${r1(HIP[1] - TOPY)} cm below the hip joints)`); set('Hip flexion', 'peak', `≈${Math.round(poses[`h${N}`].ch.hip_r.flex)}°, trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', 'unchanged (legs still against the pad)');
set('Lumbar motion', 'setup', 'neutral'); set('Lumbar motion', 'peak', `L5 ${poses[`h${N}`].ch.spine_l5.flex}°: neutral`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.2 s down, 0.3 s pause, 1.5 s up, 1.2 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pad ${JSON.stringify(pad)} bodyPad ${JSON.stringify(bodyPad)}\n  ${JSON.stringify({ err, ...rep })}`);
