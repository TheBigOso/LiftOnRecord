// Rotate and Leg Lift Crunch.
// Unilateral (authored right leg; the player mirrors): supine on a mat, left knee bent about 90
// degrees with the foot flat (planted), right leg straight on the mat, fingertips behind the head with the elbows wide.
// Curl the head and shoulders off the mat and rotate the trunk to the right (left shoulder and elbow toward the right
// knee) while the straight right leg lifts to about 45 degrees; squeeze, then lower both together. The pelvis stays down.
// Built from author-crunch-with-leg-lift.js (b4-core2 lie, core-a planted foot and leg setters, core-b head cradle) plus
// thoracic rotation.
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const ID = 'rotate-and-leg-lift-crunch';
const meta = K.meta({
  id: ID, name: 'Rotate and Leg Lift Crunch', url: '',
  aliases: ['Twisting crunch with straight-leg lift', 'Cross crunch with leg raise', 'Oblique crunch with leg lift'], bodyPart: 'Waist (obliques)', secondary: ['Waist (rectus abdominis)', 'Hips (hip flexors)'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Isolation (trunk flexion and rotation with a hip flexion)', plane: 'Transverse', side: 'right', laterality: 'Unilateral (right leg lifts, trunk turns right; switch sides)', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } },
  muscles: { target: ['core', 'obliques_l', 'obliques_r'], synergist: ['hip_flexors_r', 'quads_r'], stabilizer: ['hip_flexors_l', 'glute_max_l', 'adductors_r'] },
  act: { core: [0.12, 0.65], obliques_l: [0.1, 0.65], obliques_r: [0.1, 0.45], hip_flexors_r: [0.05, 0.5], quads_r: [0.05, 0.3], hip_flexors_l: [0.05, 0.15], glute_max_l: [0.05, 0.15], adductors_r: [0.05, 0.15] },
  notes: { core: 'Rectus abdominis curls the trunk off the mat (Escamilla 2006).', obliques_l: 'The left external oblique turns the left shoulder toward the right knee (twisting crunch; Andersson 1997).', obliques_r: 'The right internal oblique works with it in the turn.', hip_flexors_r: 'Lift the straight right leg.', quads_r: 'Keeps the lifted knee straight (rectus femoris also flexes the hip).', hip_flexors_l: 'Steady the bent left leg.', glute_max_l: 'Presses the left foot into the floor to anchor the pelvis.', adductors_r: 'Keep the lifting leg in line.' },
  breathing: { pattern: 'Breathe out as you curl, turn and lift; breathe in as you lower.', cadence: 'About 1 s up, 0.5 s squeeze, 1.6 s down' },
  rx: { reps: '8-15 each side', tempo: '1-1-2-1', progression: 'Slower lowering, then hold the top 2 s' },
  phases: [
    { id: 'setup', label: 'Lie down', end: 0.8, cue: 'Lie on your back, left knee bent with the foot flat, right leg straight on the mat, fingertips behind the head, elbows wide.', w: 0.1 },
    { id: 'curl', label: 'Curl, turn and lift', end: 1.8, breath: 'exhale', cue: 'Curl the head and shoulders up and turn the left shoulder toward the right knee as the straight right leg lifts.', w: { c: 0.85, l: 1, r: 0.75 } },
    { id: 'hold', label: 'Squeeze', end: 2.3, breath: 'hold', cue: 'Squeeze; the left hip and foot stay down.', w: { c: 0.9, l: 1, r: 0.8 } },
    { id: 'lower', label: 'Lower', end: 3.9, breath: 'inhale', cue: 'Turn back and lower the shoulders and the leg together.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Heel and shoulders down; repeat, then switch sides.', w: 0.1 },
  ],
  mistakes: [['Pulling the head with the hands', 'Fingertips only support the head; lead with the shoulder.'], ['Turning only the elbow', 'Turn the shoulder and rib cage, not just the arm.'], ['Bending the lifting knee', 'Keep the right leg long.'], ['Pelvis rolling off the mat', 'Keep both hip bones down; the turn is in the upper back.']],
  kin: [['Upper trunk', 'Shoulder blades off the mat (crunch range; Escamilla 2006)', ['escamilla2006']], ['Trunk rotation', 'Upper trunk turns toward the lifted leg (clinical opinion)'], ['Leg lift', 'Straight leg to about 45 degrees from the floor (clinical opinion)'], ['Tempo', 'About 1 s up, 1.6 s down (clinical opinion)']],
  sources: ['escamilla2006', 'andersson1997', 'mcgill1998'],
  safety: { cautions: ['Low back or disc problems: repeated loaded trunk flexion and twisting is not for everyone (McGill 1998).', 'Neck strain: rest the head in the hands without pulling.'], modify: ['Leg stays down (twisting crunch).', 'Smaller turn.'], regressions: ['Crunch with leg lift.', 'Twisting crunch.'], progressions: ['Hold the top.', 'Bicycle crunch.'] },
  checks: { plantedContacts: ['leg_l'] },
});
const lie0 = M.lie({ kneeFlex: 90, headRest: 'hands' });
const PF = CA.plantFeet(lie0, 90);
let lie = CA.setLeg(PF.pose, 'r', { heel: 0.3, knee: 2, dorsi: -22, abd: -2 });
lie.ik = clone(lie.ik); lie.ik.leg_r.weight = 0;
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// rotation sign that lifts the left shoulder across toward +Z (the right leg)
const ROT = (() => { const p = clone(lie); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: 10 }); return L.fk(p).shoulder_l.p[2] > L.fk(lie).shoulder_l.p[2] ? 1 : -1; })();
function key(k, guess) {
  let p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  for (const [j, f] of [['spine_l5', 0.1], ['spine_t12', 0.45], ['spine_t6', 0.45]]) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(ROT * (k.rot || 0) * f) });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(ROT * (k.rot || 0) * 0.2) });
  if (k.leg) p = CA.setLeg(p, 'r', { deg: k.leg, knee: 3, dorsi: -18, abd: -2 });
  const out = CB.cradle(p, { floor: k.floor ? 0.2 : 1.0, elbowAnt: -3, elbowOut: 20, guess, ref: k.floor ? guess : null });
  delete out.__cost; return out;
}
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, floor: true, leg: 0, rot: 0 },
  { name: 'peel', l5: 0.5, t12: 7, t6: 10, neck: 24, leg: 16, rot: 10 },
  { name: 'top', l5: 2, t12: 20, t6: 16, neck: 30, leg: 44, rot: 34 },
  { name: 'topHold', l5: 2.5, t12: 21, t6: 16.5, neck: 30, leg: 46, rot: 36 },
  { name: 'down', l5: 0.5, t12: 4, t6: 6, neck: 22, leg: 12, rot: 8 },
  { name: 'touch', l5: 0, t12: 1, t6: 2, neck: 12, floor: true, leg: 2, rot: 0 },
];
let seed = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) {
  const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };
  const p = CB.cradle(CA.spine(clone(lie), lie, { l5: 2, t12: 20, t6: 16 }), { floor: 1.0, guess: g }); if (!seed || p.__cost < seed.__cost) seed = p;
}
const ARM0 = CB.armOf(seed, 'r');
const poses = {}; let prev = ARM0;
for (const k of KEYS) { const p = key(k, k.floor ? ARM0 : prev); prev = CB.armOf(p, 'r'); poses[k.name] = p; }
poses.lie.ch.hip_r = clone(lie.ch.hip_r);
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'peel' }, { t: 1.8, pose: 'top' }, { t: 2.3, pose: 'topHold' }, { t: 3.3, pose: 'down' }, { t: 3.9, pose: 'touch' }, { t: 4.4, pose: 'lie' }, { t: 5.0, pose: 'lie' }];
const ex = CA.buildModule(meta, poses, keyframes, PF.contacts);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 70] }];
const Wl = L.fk(lie, PF.contacts), Wt = L.fk(poses.topHold, PF.contacts);
const shTurn = (W) => Math.atan2(W.shoulder_r.p[1] - W.shoulder_l.p[1], W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI;
const set = K.F39.setKin(ex);
set('Upper trunk', K.deg(CA.upperFromFloor(Wl)), `${K.deg(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Trunk rotation', 'Shoulders level', `Shoulder line tilted ${K.deg(Math.abs(shTurn(Wt)))} (left shoulder up, turned toward the right leg); left elbow ${Math.round(V.len(V.sub(Wt.elbow_l.p, Wt.knee_r.p)))} cm from the right knee`);
set('Leg lift', 'Right leg on the mat', `${K.deg(CA.legFromFloor(Wt, 'r'))} from the floor (hip ${K.deg(poses.topHold.ch.hip_r.flex)}), knee straight`);
set('Tempo', 'Rest 0.8 s', '1.0 s up, 0.5 s squeeze, 1.6 s down, 1.1 s rest');
K.done(ex, ID, { measure: 'hipFlexion', fns: { lowBack: (W) => CA.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), leg: (W) => CA.legFromFloor(W, 'r') }, bad: (rep) => [rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts'] });
console.log('  ROT', ROT, 'shoulder tilt', shTurn(Wt).toFixed(1));
