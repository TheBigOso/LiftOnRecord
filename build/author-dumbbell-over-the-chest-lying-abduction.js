// Dumbbell Over the Chest Lying Abduction.
// Lying on the back on a mat, one dumbbell held over the chest at arm's length between the flat palms on its end
// plates (two-hand item, arms vertical). Both legs are raised to about vertical with the knees straight; the legs open out
// to the sides (hip abduction, about 30-35 degrees each) and squeeze back together, with the low back kept on the mat and
// the dumbbell steady over the chest (the held load and the raised legs make the trunk work to stay still). Bilateral.
// Lying base and the two-palm dumbbell hold as author-dumbbell-alternate-v-up.js (core-a lie / setLeg, b6-07 bestArm).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/core-a');
const G = require('./families/b6-07');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-over-the-chest-lying-abduction', name: 'Dumbbell Over the Chest Lying Abduction', url: '',
  aliases: ['Supine leg abduction with dumbbell over the chest', 'Lying legs-up hip abduction and adduction'],
  bodyPart: 'Hips (adductors, abductors)', secondary: ['Core (lower abdominals)', 'Hip flexors'], equipment: ['Dumbbell', 'Mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction and adduction)', plane: 'Frontal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['adductors*', 'glute_med*'], synergist: ['hip_flexors*'], stabilizer: ['core', 'obliques*', 'ant_deltoid*', 'triceps*', 'pec*'], lengthened: ['adductors*'] },
  notes: {
    'adductors*': 'Control the legs as they open (lengthening) and pull them back together; with the legs vertical, gravity pulls them apart (clinical opinion).',
    'glute_med*': 'Open the legs out to the sides near the top of the range (hip abduction).', 'hip_flexors*': 'Hold the straight legs up.',
    core: 'Keeps the low back on the mat while the legs move.', 'obliques*': 'Keep the pelvis level.',
    'ant_deltoid*': 'Hold the dumbbell over the chest.', 'triceps*': 'Keep the elbows straight under the dumbbell.', 'pec*': 'Squeeze the palms into the dumbbell ends.',
  },
  breathing: ['Breathe in as the legs open, breathe out as they close.', 'About 1.5 s each way'],
  rx: ['2-3', '12-20', '1.5-0.3-1.5 (open-hold-close, seconds)', '2-3 times a week', 'More reps, then a heavier dumbbell or ankle weights'],
  phases: [['setup', 'Legs up, dumbbell over the chest', 0, 0.7, 'natural', 0.35, 'Lie on your back, dumbbell held over the chest at arm\'s length between the palms; legs straight up, low back on the mat.'],
    ['open', 'Open the legs', 0.7, 2.2, 'inhale', 0.8, 'Breathe in and let the legs open out to the sides under control, knees straight.'],
    ['wide', 'Wide', 2.2, 2.5, 'hold', 0.85, 'Pause wide, low back still on the mat.'],
    ['close', 'Squeeze together', 2.5, 4.0, 'exhale', 1, 'Breathe out and squeeze the legs back together over the hips.'],
    ['reset', 'Legs together', 4.0, 4.6, 'natural', 0.35, 'Brief pause with the legs together and repeat.']],
  mistakes: [['Low back arching off the mat', 'Brace the abdominals; bend the knees a little or open less.'],
    ['Letting the legs drop forward toward the face or the floor', 'Keep the legs about vertical over the hips.'],
    ['Dumbbell drifting over the face', 'Keep the arms vertical over the chest.']],
  kin: [['Hip abduction', 'About 30-40 degrees each leg (clinical opinion)'],
    ['Hip flexion', 'Legs about vertical, 80-90 degrees of hip flexion, knees straight (clinical opinion)'],
    ['Arms', 'Vertical over the chest, elbows straight (clinical opinion)'],
    ['Tempo', 'Slow and controlled (clinical opinion)']],
  sources: ['escamilla2006'],
  safety: { cautions: ['Lower the dumbbell to the chest and the floor beside you before lowering the legs at the end of the set.', 'Stop if the low back hurts or the hamstrings cramp.'],
    modify: ['Knees slightly bent if the hamstrings are tight.'], regressions: ['No dumbbell, arms on the floor.'], progressions: ['Heavier dumbbell.', 'Slower lowering (3 s open).'] },
  camera: 'front',
});

const GZ = 15;
const B = C.lie({ kneeFlex: 0 });
const lie = B.pose;
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
let gR = { plane: 90, elev: 95, axial: 0, pron: 90, flex: 8 }, gL = { ...gR };
const SEEDS = [{ plane: 90, elev: 95, axial: 0, pron: 90, flex: 8 }, { plane: 85, elev: 85, axial: -10, pron: 90, flex: 10 }, { plane: 95, elev: 100, axial: 10, pron: 90, flex: 10 }];
function hold(p, c) {
  const ax = [0, 0, 1], thumb = [-1, 0, 0];
  let q = G.bestArm(p, [], 'r', { grip: V.add(c, V.scale(ax, GZ)), palm: [0, 0, -1], wPalm: 5, axis: thumb, wGrip: 4 }, gR, SEEDS); const eR = q.__err; delete q.__err;
  q = G.bestArm(q, [], 'l', { grip: V.sub(c, V.scale(ax, GZ)), palm: [0, 0, 1], wPalm: 5, axis: thumb, wGrip: 4 }, gL, SEEDS); const eL = q.__err; delete q.__err;
  gR = G.armGuessOf(q, 'r'); gL = G.armGuessOf(q, 'l');
  return { q, e: [eR.grip, eL.grip] };
}
// legs up (about 85 degrees from the floor), then abducted; dumbbell centre a straight arm above the shoulder line
let legsUp = C.setLegs(lie, { deg: Number(process.env.DEG ?? 84), knee: 3, dorsi: -20, abd: 0 });
legsUp.root.pos[1] = r1(legsUp.root.pos[1] - L.shapeMinY(L.fk(legsUp)).y + 0.15);
legsUp.ch.sc_r = { protract: 8, elevate: 2 }; legsUp.ch.sc_l = clone(legsUp.ch.sc_r);
const W0 = L.fk(legsUp), S = midSh(W0), C0 = V.add(S, [2, L.reach(8) + 3, 0]);
const ABD = Number(process.env.ABD ?? 33), FS = [0, 0.25, 0.5, 0.75, 1], poses = {}, errs = {};
let armed = null;
FS.forEach((f, i) => {
  const k = f * f * (3 - 2 * f), p = clone(legsUp);
  for (const s of ['r', 'l']) p.ch[`hip_${s}`] = Object.assign({}, p.ch[`hip_${s}`], { abd: r1(ABD * k) });
  if (!armed) { const h = hold(p, C0); armed = h.q; errs.hold = h.e; }
  for (const j of ['shoulder', 'elbow', 'wrist']) for (const s of ['r', 'l']) p.ch[`${j}_${s}`] = clone(armed.ch[`${j}_${s}`]);
  p.root.pos[1] = r1(p.root.pos[1] - L.shapeMinY(L.fk(p)).y + 0.15);
  poses[`a${i}`] = p;
});
const T = M.phaseT(meta), D = meta.timeline.duration;
const keyframes = M.upDown(FS.map((_, i) => `a${i}`), { u0: T.open.start, u1: T.open.end, d0: T.close.start, d1: T.close.end, D });
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [{ id: 'db', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
const EQ = require('./families/equip');
let w = [1e9, -1e9], low = 1e9, clr = 1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose(D * i / 200), []); const b = EQ.barAt(W, 'handle').width; w = [Math.min(w[0], b), Math.max(w[1], b)]; low = Math.min(low, L.shapeMinY(W).y);
  const c = V.scale(V.add(W.wrist_r.p, W.wrist_l.p), 0.5); clr = Math.min(clr, c[1] - W.head_c1.p[1]); } }
M.setMeasure(ex, 'hipFlexion', 3);
const Wb = L.fk(poses.a0), Wt = L.fk(poses[`a${FS.length - 1}`]), set = H.setKin(ex);
const legAng = (W) => Math.round(V.angle(V.sub(W.ankle_r.p, W.hip_r.p), V.sub(W.ankle_l.p, W.hip_l.p)));
set('Hip abduction', 'setup', `legs together (${legAng(Wb)}° between them)`); set('Hip abduction', 'peak', `${ABD}° each (${legAng(Wt)}° between the legs)`);
set('Hip flexion', 'setup', `≈${Math.round(poses.a0.ch.hip_r.flex)}°, knees ≈3°`); set('Hip flexion', 'peak', 'unchanged');
set('Arms', 'setup', `dumbbell ${r1(C0[1] - S[1])} cm above the shoulder line, palms on the end plates`); set('Arms', 'peak', 'unchanged');
set('Tempo', 'setup', 'Legs together 0.7 s'); set('Tempo', 'peak', '1.5 s open, 0.3 s hold, 1.5 s close, 0.6 s pause');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errs, grip: w.map(r1), low: r1(low), hipFlex: poses.a0.ch.hip_r.flex })}`);
if (w[1] - w[0] > 1.5 || low < -0.5 || Math.max(...errs.hold) > 1) { console.error('FAIL', JSON.stringify({ w, low, errs })); process.exitCode = 1; }
