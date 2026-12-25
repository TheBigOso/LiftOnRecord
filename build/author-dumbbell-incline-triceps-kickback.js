// Dumbbell Incline Triceps Kickback: adjustable bench with the back pad at 45
// degrees; straddle the seat and lie chest-down on the pad, balls of the feet planted behind (the chest-supported setup of
// author-dumbbell-prone-incline-curl.js, b4-curls2 chestOnPad). Upper arms held back beside the trunk (elbows a little out), elbows bent
// about 90 degrees with the forearms hanging, neutral grip. Extend both elbows until the arms are straight in line with
// the trunk, squeeze, lower slowly. Upper arms stay still. Bilateral. Arms solved with the b7-15 armTo.
const L = require('./lib');
const { V, rig, r1, clone } = L;
const C = require('./families/b3-curls');
const B3 = require('./families/b3-back');
const K = require('./families/b4-curls2');
const D = require('./families/dumbbell');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-incline-triceps-kickback', name: 'Dumbbell Incline Triceps Kickback', url: '',
  aliases: ['Chest-supported triceps kickback', 'Prone incline kickback', 'Incline bench dumbbell kickback'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (rear deltoid, isometric)'], equipment: ['Dumbbell (two)', 'Adjustable bench (45 degrees)'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['triceps*'], synergist: ['post_deltoid*'], stabilizer: ['lats*', 'rhomboids_midtrap*', 'forearm_flexors*', 'core'] },
  notes: { triceps: 'Extend the elbow against gravity; hardest with the arm straight at the end (Boehler 2011 kickback EMG; Kholinne 2018 on the heads).', post_deltoid: 'Holds the upper arm back along the trunk (clinical opinion).',
    lats: 'Keep the upper arm pinned beside the trunk (clinical opinion).' },
  breathing: ['Breathe out as you extend, in as you lower.', 'About 1 s out, 2 s back'],
  rx: ['3', '12-15', '1-1-2-0', '2 times a week', 'Light dumbbells; add reps, then load. The chest support removes the low-back demand of the bent-over kickback.'],
  phases: [['setup', 'Chest on the pad, elbows bent', 0, 0.6, 'natural', 0.2, 'Chest on the incline pad, upper arms along the sides, elbows bent about 90 degrees, palms in.'],
    ['lift', 'Extend', 0.6, 1.6, 'exhale', 0.85, 'Keep the upper arms still and straighten the elbows until the arms line up with the trunk.'],
    ['top', 'Squeeze', 1.6, 1.9, 'hold', 1, 'Arms straight, squeeze the triceps.'],
    ['lower', 'Lower', 1.9, 3.9, 'inhale', 0.5, 'Bend the elbows slowly back to about 90 degrees.'],
    ['reset', 'Reset', 3.9, 4.5, 'natural', 0.2, 'Upper arms still, reset.']],
  mistakes: [['Upper arms dropping as the elbows bend', 'Keep the elbows high, upper arms along the trunk.'], ['Swinging the dumbbells', 'Pause at the top and lower over about 2 s.'],
    ['Lifting the chest off the pad', 'Keep the chest on the pad throughout.'], ['Bending the wrists', 'Keep the wrists straight.']],
  kin: [['Bench angle', 'Pad at about 30-45 degrees (common coaching)', []], ['Elbow flexion (forearm to upper arm)', 'From about 90 degrees to nearly straight (Boehler 2011)', ['boehler2011']],
    ['Upper arm', 'Held back beside the trunk, elbows a little out so the dumbbells pass outside the thighs (common coaching)', []], ['Tempo', 'About 1 s out, 2 s back (clinical opinion)', []]],
  sources: ['boehler2011', 'kholinne2018'],
  safety: { cautions: ['Elbow pain: lighter dumbbells and a smaller range.'], regressions: ['Standing cable or band pushdown.'], progressions: ['Heavier dumbbells.', 'One arm at a time with a pause.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 18, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 20], label: 'Arm nearly straight at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['pelvis', 'ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});

const P = K.chestOnPad({ ang: 45, along: 22, foot: [-50, 26] });
const { bench, contacts, body } = P;
const base = clone(body); for (const s of ['r', 'l']) base.ch[`sc_${s}`] = { protract: -4, elevate: 0 };
const UA = V.len(rig.byId.elbow_r.offset), FA = V.len(rig.byId.wrist_r.offset);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, u = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p));
const E = V.add(S, V.scale(V.norm(V.add(u, [0, 0, 0.6])), UA)); // upper arm along the trunk, a little out
const down = [0, -1, 0];
let g = { plane: -40, elev: 40, axial: 0, flex: 90, pron: 90 }, armErr = 0;
const arm = (flex) => { // elbow flexion: forearm between hanging (≈90) and in line with the upper arm (0)
  const ua = V.norm(V.sub(E, S)), perp = V.norm(V.sub(down, V.scale(ua, V.dot(down, ua)))); // in the plane of the upper arm and vertical, toward the floor
  const a = flex * Math.PI / 180, d = V.norm(V.add(V.scale(ua, Math.cos(a)), V.scale(perp, Math.sin(a))));
  const q = H.armTo(base, { wrist: V.add(E, V.scale(d, FA)), elbow: E, wElbow: 1.5, palm: [0, 0, -1], thumb: V.norm(V.cross(d, [0, 0, -1])) }, g);
  armErr = Math.max(armErr, q.__err.wrist); g = H.guessOf(q);
  return H.mirrorRL(q);
};
// bottom: forearm hanging straight down (elbow angle between the upper arm and vertical)
const flexB = Math.max(85, r1(V.angle(V.sub(E, S), down)));
const poses = { bottom: arm(flexB) };
for (const [k, f] of [['e1', 0.25], ['e2', 0.5], ['e3', 0.75], ['top', 1]]) poses[k] = arm(r1(flexB + (6 - flexB) * f));
poses.sq = arm(3);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: 0.6, pose: 'bottom' }, { t: 0.85, pose: 'e1' }, { t: 1.1, pose: 'e2' }, { t: 1.35, pose: 'e3' }, { t: 1.6, pose: 'top' }, { t: 1.9, pose: 'sq' },
  { t: 2.4, pose: 'e3' }, { t: 2.9, pose: 'e2' }, { t: 3.4, pose: 'e1' }, { t: 3.9, pose: 'bottom' }, { t: 4.5, pose: 'bottom' }];
const props = [bench.prop, ...C.dumbbells(['r', 'l'])];
const ex = H.assemble(m, { contacts, poses, keyframes, props });
const rep = K.report(ex, { boxes: P.boxes });
const sw = B3.sweep(ex, { held: [{ side: 'r', grip: 'handle', size: D.DB }, { side: 'l', grip: 'handle', size: D.DB }], fixed: ['pelvis', 'ankle_r', 'ankle_l'], boxes: P.boxes, bodySkip: ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen'] }, 400);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.sq, contacts);
H.kin(ex, {
  'Bench angle': ['45° back pad (80 cm), seat 45 cm', `Trunk ≈${Math.round(90 - B3.trunkLean(Wb))}° above horizontal, along the pad`],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (forearm hanging)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`],
  'Upper arm': [`Along the trunk (≈${Math.round(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), u))}° from the trunk line)`, 'Unchanged: pure elbow hinge'],
  Tempo: ['Elbows bent 0.6 s', '1.0 s out, 0.3 s squeeze, 2.0 s back, 0.6 s reset'],
});
H.finish(ex, m, { pad: 3, extra: { body: rep.body, dbBox: rep.dbBox, armBox: rep.armBox, armBoxAt: rep.armBoxAt, dbFloor: rep.dbFloor, armErr: r1(armErr), flexB, drift: sw.drift },
  fails: rep.body.d < -0.3 || rep.dbBox < 0 || rep.dbFloor < 0 || armErr > 1.5 ? ['dumbbell or arm clearance / arm solve'] : [] });
