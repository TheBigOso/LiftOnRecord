// Dumbbell Incline Single Arm Y Raise:
// adjustable bench with the back pad at 45 degrees. Straddle the seat and lie chest-down on the pad, chin just
// over the top, balls of the feet planted behind (the chest-supported row set-up). One light dumbbell in the right hand,
// arm hanging straight down beside the pad, thumb forward; the left arm hangs still beside the pad. The straight right arm
// (soft elbow) rises forward and up into a Y, about 45 degrees out from the line of the trunk, until it is in line with the
// back, thumb up; short hold, slow lower. The chest stays on the pad. Authored right (the player mirrors). Bench base
// (b4-curls2.js chestOnPad) and arm solve as in author-band-incline-y-raise.js.
const L = require('./lib');
const { V, r1, clone } = L;
const B3 = require('./families/b3-back');
const F3 = require('./families/b3-shoulders');
const K = require('./families/b4-curls2');
const BP = require('./families/b5-bandpull');
const CB = require('./families/eq-cable');
const H = require('./families/hips');
const F = require('./families/b6-11');
const { derive, rightOnly, GV } = require('./families/b8-18');
const meta = derive('band-incline-y-raise', {
  id: 'dumbbell-incline-single-arm-y-raise', name: 'Dumbbell Incline Single Arm Y Raise', url: GV(17582, 'dumbbell-incline-single-arm-y-raise'),
  aliases: ['Chest-supported one-arm dumbbell Y raise', 'Prone incline single-arm Y raise', 'One-arm incline Y raise'],
  ex: { equipment: ['Dumbbell', 'Adjustable bench (45 degrees)'] },
  cues: {
    setup: 'Set the pad to about 45 degrees and lie chest-down, chin over the top, feet planted behind. Hold a light dumbbell in the right hand with the arm hanging, thumb forward; let the left arm hang.',
    raise: 'Breathe out and raise the straight arm forward and up into a Y, thumb leading.',
    top: 'Arm in line with the back, thumb up; draw the shoulder blade back and down. Hold briefly.',
    lower: 'Lower slowly in about 2 s.',
    reset: 'Arm hanging, chest still on the pad; repeat, then switch arms.',
  },
  mistakes: [['Lifting the chest off the pad or twisting', 'Keep the chest and both shoulders square on the pad; move only the arm.'], ['Shrugging the shoulder toward the ear', 'Shoulder blade back and down; use a lighter dumbbell.'], ['Bending the elbow to shorten the lever', 'Keep the arm long, elbow soft.'], ['Swinging the dumbbell up', 'Lift slowly, pause at the top, lower over about 2 s.']],
  kin: { Band: null },
  addSources: [],
  mod: (m) => { rightOnly(m, ['spinal_extensors']); m.exercise.muscles.stabilizer.push('forearm_flexors_r'); m.activation.forearm_flexors_r = m.activation.forearm_extensors_r ? m.activation.forearm_extensors_r.map(([t, v]) => [t, v]) : [[0, 0.2], [m.timeline.duration, 0.2]]; m.exercise.muscleNotes.forearm_flexors_r = 'Grip the dumbbell.'; m.exercise.sources = m.exercise.sources.filter((s) => s.id !== 'andersen2010'); },
});
const ENV = (k, d) => +(process.env[k] ?? d);
const ANG = 45;
const P = K.chestOnPad({ ang: ANG, along: ENV('SA', 22), foot: [ENV('FX', -50), 26], neck: -14, head: -16 });
const { bench, contacts, body } = P;
const W0 = L.fk(body, contacts);
const t = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), nb = V.norm([-t[1], t[0], 0]);
const OUTB = ENV('OUTB', 0.12), YA = ENV('YA', 45) * Math.PI / 180, LIFT = ENV('LIFT', 0.08);
const down = V.norm([0, -1, OUTB]), yDir = V.norm(V.add(V.add(V.scale(t, Math.cos(YA)), [0, 0, Math.sin(YA)]), V.scale(nb, LIFT)));
function arm(d, th, sc, guess) {
  const p = clone(body); p.ch.sc_r = clone(sc);
  const Sh = L.fk(p, contacts).shoulder_r.p, Wt = V.add(Sh, V.scale(d, (L.UA + L.FA) * ENV('REACH', 0.995)));
  const thp = V.norm(V.sub(th, V.scale(d, V.dot(th, d))));
  return F3.solveArm(p, { wrist: Wt, thumb: thp, wThumb: 4, guess });
}
const FS = { bottom: 0, r25: 0.25, r50: 0.5, r75: 0.75, top: 1 }, poses = {}, err = {};
let guess = { plane: 90, elev: 50, axial: 0, flex: 6, pron: 90 }, left = null;
for (const [name, f] of Object.entries(FS)) {
  const d = BP.slerp(down, yDir, f), th = BP.slerp([1, 0, 0], nb, f);
  const q = arm(d, th, { protract: r1(6 - 10 * f), elevate: r1(10 * f * f) }, guess);
  err[name] = q.__err; delete q.__err; guess = F3.armGuess(q);
  if (!left) { const m0 = F3.mirrorArm(clone(q)); left = {}; for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) left[j] = clone(m0.ch[`${j}_l`]); }
  for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(left[j]);
  poses[name] = B3.wrapPose(q);
}
const keyframes = F.raiseFrames(meta);
const ex = H.module_(meta, contacts, poses, keyframes);
const SIZE = [28, 10, 10];
ex.props = [bench.prop, { id: 'dbR', kind: 'dumbbell', size: SIZE, attach: { joint: 'wrist_r', grip: 'handle' } }];
const rep = B3.sweep(ex, { held: [{ side: 'r', grip: 'handle', size: { length: SIZE[0], diameter: SIZE[1] } }], fixed: ['pelvis', 'ankle_r', 'ankle_l'], boxes: P.boxes, bodySkip: ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen'] }, 600);
CB.limits(poses);
if (rep.drift > 0.05) { console.error('FAIL: pelvis or feet drift'); process.exitCode = 1; }
if (rep.bodyBox < -0.5) { console.error(`FAIL: body through the bench ${JSON.stringify(rep.bodyBoxAt)}`); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < 0 || rep.dbBox < 0) { console.error('FAIL: dumbbell clearance'); process.exitCode = 1; }
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
const uaT = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const outOfLine = (W) => { const u = V.norm(V.sub(W.wrist_r.p, W.shoulder_r.p)), tt = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)); return Math.round(Math.acos(Math.max(-1, Math.min(1, V.dot(u, tt)))) / (Math.PI / 180)); };
set('Bench angle', 'setup', `${ANG}° back pad (80 cm), seat 45 cm`); set('Bench angle', 'peak', `Trunk ≈${Math.round(90 - B3.trunkLean(Wb))}° above horizontal, along the pad`);
set('Shoulder elevation', 'setup', `≈${Math.round(uaT(Wb))}° from the trunk line (arm hanging)`); set('Shoulder elevation', 'peak', `≈${Math.round(uaT(Wt))}° (arm ≈${outOfLine(Wt)}° out from the line of the trunk, in a Y)`);
set('Chest on the pad', 'setup', `Chest on the pad; head ${r1(P.along(Wb, 'head_c1') - P.PAD)} cm past the top edge`); set('Chest on the pad', 'peak', 'Unchanged (the trunk does not move)');
set('Tempo', 'setup', 'Arm hanging 0.6 s'); set('Tempo', 'peak', '2.0 s up, 0.4 s hold, 2.2 s down');
const tf = B3.trunkLean(Wb);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Dumbbell Incline Single Arm Y Raise: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
