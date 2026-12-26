// Dumbbell Bent Over Wide Row.
// Feet hip width (planted leg contacts), soft knees, hip hinge with a flat back until the trunk is about 30 degrees above
// horizontal. The dumbbells hang a little wider than the shoulders with a pronated grip (palms facing back, handles in one
// line across the body). The elbows pull up and back, flared about 65-70 degrees from the trunk, until the upper arms are
// about level with the back and the elbows bent about 90 degrees (forearms near vertical), shoulder blades squeezing:
// 1.2 s up, 0.4 s squeeze, 2 s down. Compared with the rear delt row (elbows straight out at about 80 degrees, trunk near
// horizontal) the trunk is higher and the elbows travel back toward the hips more. Bilateral, handle grip.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-bent-over-wide-row', name: 'Dumbbell Bent Over Wide Row', url: '',
  aliases: ['Wide-grip dumbbell bent-over row', 'Dumbbell wide row', 'Elbows-out dumbbell row'],
  bodyPart: 'Shoulders (posterior deltoid) and upper back', secondary: ['Upper back (rhomboids, middle trapezius)', 'Back (latissimus)', 'Upper arms (biceps)'], equipment: ['Dumbbell'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)', plane: 'Transverse', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['lats*', 'infraspinatus*', 'biceps*', 'lat_deltoid*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'forearm_flexors*', 'core'] },
  notes: {
    'post_deltoid*': 'Main mover with the elbows flared: horizontal abduction loads the rear delt more than a close row (Franke 2015).',
    'rhomboids_midtrap*': 'Squeeze the shoulder blades together at the top.', 'lats*': 'Helps pull the elbows back, less than in a close-elbow row (Lehman 2004).',
    'infraspinatus*': 'Rotator cuff: helps move the arm back and keeps the shoulder centred.', 'biceps*': 'Bends the elbow.', 'lat_deltoid*': 'Helps lift the flared elbow.',
    'spinal_extensors*': 'Hold the flat back in the hinge; bent-over rows load the low back (Fenwick 2009).', 'hamstrings*': 'Hold the hip hinge.', 'glute_max*': 'Hold the hip hinge.',
    'forearm_flexors*': 'Grip the dumbbells.', core: 'Keeps the trunk still.',
  },
  breathing: ['Breathe out as you pull, breathe in as you lower.', 'About 1.2 s up, short squeeze, about 2 s down'],
  rx: ['3-4', '8-12', '1-0.5-2 (up-squeeze-down, seconds)', '1-2 times a week', 'Add reps, then weight; chest-supported wide row for heavier loads'],
  phases: [['setup', 'Hinge, arms hanging wide', 0, 0.8, 'inhale', 0.3, 'Hinge at the hips with a flat back, knees soft, trunk about 30 degrees above the floor. Dumbbells hang a little wider than the shoulders, palms facing back.'],
    ['pull', 'Elbows up and out', 0.8, 2.0, 'exhale', 1, 'Breathe out and pull the elbows up and back, flared wide, until the upper arms are level with the back.'],
    ['squeeze', 'Squeeze', 2.0, 2.4, 'hold', 0.9, 'Squeeze the shoulder blades together; forearms near vertical.'],
    ['lower', 'Lower slowly', 2.4, 4.4, 'inhale', 0.7, 'Lower slowly in about 2 s to straight arms; the back stays flat.'],
    ['reset', 'Hang', 4.4, 5.2, 'natural', 0.3, 'Brief pause with the arms long and repeat.']],
  mistakes: [['Standing up as you pull', 'Hold the hinge angle still; lighter dumbbells.'],
    ['Shrugging the shoulders to the ears', 'Pull the elbows back and wide, shoulder blades down and together.'],
    ['Rounding the low back', 'Hinge from the hips, chest long; brace before every rep.']],
  kin: [['Trunk inclination', 'Hip hinge, about 25-40 degrees above horizontal, held still (clinical opinion)'],
    ['Elbow flare', 'Upper arm about 60-75 degrees out from the trunk; flared elbows shift the work toward the rear delt and upper back', ['franke2015']],
    ['Elbow flexion', 'Nearly straight at the bottom, about 90 degrees at the top (clinical opinion)'],
    ['Grip', 'Pronated, palms facing back (clinical opinion)'],
    ['Knee flexion', 'Soft knees, about 15-30 degrees, so the hips can hinge (clinical opinion)'],
    ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion)']],
  sources: ['franke2015', 'lehman2004', 'fenwick2009'],
  safety: { cautions: ['Bent-over rows load the low back; brace and keep the back flat, and stop if the low back hurts (Fenwick 2009).'],
    modify: ['Low back strain: chest-supported row on an incline bench.'], regressions: ['Lighter dumbbells.', 'Chest-supported dumbbell row.'],
    progressions: ['Slower lowering (3 s).', 'Pause 1 s at the top.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 2.0, label: 'Elbows up and wide' }],
});

const TRUNK = 30;
const base = F.hinge({ stance: 13, knee: 22, trunk: TRUNK });
const slerp = (a, b, t) => { const om = Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))); if (om < 1e-4) return a; const s = Math.sin(om); return V.add(V.scale(a, Math.sin((1 - t) * om) / s), V.scale(b, Math.sin(t * om) / s)); };
const DOWN = V.norm([0.06, -1, 0.26]), OUT = V.norm([-0.42, 0.22, 1]);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, err = {};
let g = { plane: 60, elev: 60, axial: 30, flex: 10, pron: 160 };
FS.forEach((f, i) => {
  const p = clone(base.pose);
  p.ch.sc_r = { protract: r1(6 - 22 * f), elevate: r1(-1 + 2 * f) };
  const Sh = L.fk(p, base.contacts).shoulder_r.p;
  const ud = V.norm(slerp(DOWN, OUT, f * f * (3 - 2 * f) * 0.4 + f * 0.6));
  const E = V.add(Sh, V.scale(ud, L.UA - 0.05));
  const fd = V.norm([0.04 - 0.08 * f, -1, 0.1 * (1 - f) - 0.04 * f]);
  const q = F.solveArm(p, { wrist: V.add(E, V.scale(fd, L.FA - 0.3)), elbow: E, palm: [-1, 0, 0], wPalm: 4, guess: g });
  err[`r${i}`] = q.__err; g = F.armGuess(q); poses[`r${i}`] = F.mirrorArm(q);
});
poses.sq = clone(poses.r5); poses.sq.ch.sc_r.protract = poses.sq.ch.sc_l.protract = r1(poses.r5.ch.sc_r.protract - 2);
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4', 'r5'], { u0: T.pull.start, u1: T.pull.end, d0: T.lower.start, d1: T.lower.end, D: meta.timeline.duration });
keyframes.splice(keyframes.findIndex((k) => k.t === T.lower.start), 0, { t: +((T.squeeze.start + T.squeeze.end) / 2).toFixed(3), pose: 'sq' });
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = F.scan(ex);
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'trunkFlexion', 3);
const Wb = L.fk(poses.r0, base.contacts), Wt = L.fk(poses.r5, base.contacts);
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) * 180 / Math.PI;
const flare = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = H.setKin(ex);
set('Trunk inclination', 'setup', `≈${Math.round(trunkUp(Wb))}° above horizontal`); set('Trunk inclination', 'peak', 'unchanged (held)');
set('Elbow flare', 'setup', `hands ${Math.round(2 * Wb.wrist_r.p[2])} cm apart, arms hanging`); set('Elbow flare', 'peak', `upper arm ≈${Math.round(flare(Wt))}° from the trunk line (toward the hips), elbow ${Math.round(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Grip', 'setup', 'pronated, palms facing back'); set('Grip', 'peak', 'pronated (held)');
set('Knee flexion', 'setup', `≈${Math.round(rep.kneeR[0])}°`); set('Knee flexion', 'peak', 'unchanged');
set('Tempo', 'setup', 'Hold the hinge 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s squeeze, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, flare: Math.round(flare(Wt)), ...rep })}`);
