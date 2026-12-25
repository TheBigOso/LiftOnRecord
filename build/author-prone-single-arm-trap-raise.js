// Prone Single Arm Trap Raise.
// Adjustable bench with the back pad at 45 degrees; straddle the seat and lie chest-down on the pad, chin just over the
// top, balls of the feet planted behind. The right arm hangs straight down beside the pad, thumb forward; the straight arm
// rises forward and out in a Y (about 30 degrees out from the line of the trunk) to about level with the back, thumb
// turning up, shoulder blade drawn down and back (lower trapezius); hold; slow lowering. Body weight (a very light
// dumbbell is the progression). The free left arm hangs still. Authored right. Built like the prone full can exercise
// (b7-14 prone45 and chain helpers), one arm.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-14');
const B8 = require('./families/b8-44');
const meta = B8.meta({
  id: 'prone-single-arm-trap-raise', name: 'Prone Single Arm Trap Raise', url: '',
  aliases: ['Prone one-arm Y raise', 'Incline prone lower-trap raise (one arm)', 'Single-arm prone Y'],
  bodyPart: 'Back (lower and middle trapezius)', secondary: ['Shoulders (rear and middle deltoid)', 'Rotator cuff'], equipment: ['Adjustable bench (45 degrees)', 'Body weight (light dumbbell optional)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder elevation with scapular upward rotation)', plane: 'Frontal',
  muscles: { target: ['upper_traps_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'lat_deltoid_r', 'infraspinatus_r', 'serratus_r'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { upper_traps_r: 'The trapezius (here mainly the lower fibres) draws the shoulder blade down and rotates it up as the arm rises in the Y; the prone Y is a classic lower-trapezius exercise (Ekstrom 2003).', rhomboids_midtrap_r: 'The middle trapezius and rhomboids hold the shoulder blade back.', post_deltoid_r: 'Lifts the arm up away from the floor.', lat_deltoid_r: 'Helps raise the arm in the Y.', infraspinatus_r: 'Rotator cuff: turns the arm out (thumb up).', serratus_r: 'Rotates the shoulder blade up round the rib cage.', core: 'Keeps the body still on the pad.', spinal_extensors_r: 'Keep the back long on the pad.' },
  breathing: ['Breathe out as the arm rises, breathe in as it lowers.', 'About 1.6 s up, short hold, about 2 s down'],
  rx: ['2-3 each arm', '10-15', '2-0.5-1.6-0.6 (down-hold-up-pause, seconds)', '2-3 times a week', 'Longer holds, then a very light dumbbell'],
  phases: [['setup', 'Arm hanging', 0, 0.6, 'natural', 0.2, 'Set the bench to about 45 degrees. Lie chest-down on the pad, chin just over the top, balls of the feet on the floor. Let the right arm hang straight down, thumb forward; the other arm hangs relaxed.'],
    ['raise', 'Raise to a Y', 0.6, 2.2, 'exhale', 1, 'Draw the shoulder blade down and back, then raise the straight arm forward and out in a Y, thumb turning up, until it is level with the back.'],
    ['top', 'Hold', 2.2, 2.7, 'hold', 0.9, 'Hold with the arm in line with the back; shoulder away from the ear, chest on the pad.'],
    ['lower', 'Lower slowly', 2.7, 4.7, 'inhale', 0.5, 'Lower the arm slowly back to hanging.'],
    ['reset', 'Pause', 4.7, 5.3, 'natural', 0.2, 'Brief pause; finish the set, then switch arms.']],
  mistakes: [['Shrugging the shoulder up to the ear', 'Draw the shoulder blade down toward the opposite back pocket before the arm rises.'], ['Lifting the chest off the pad', 'Keep the chest on the pad; only the arm moves.'], ['Bending the elbow', 'Keep the arm long with a soft elbow.']],
  kin: [['Shoulder elevation', 'From hanging to about level with the back (clinical opinion; prone overhead raises recruit the lower trapezius, Ekstrom 2003)', ['ekstrom2003']], ['Plane of elevation', 'About 30 degrees out from the line of the trunk (a Y)', ['ekstrom2003']], ['Humeral rotation', 'Thumb up at the top (clinical opinion)'], ['Bench angle', '45-degree back pad, chest supported (clinical opinion)'], ['Tempo', 'About 1.6 s up, 0.5 s hold, 2 s down (clinical opinion)']],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Stop if sharp pain or a pinching feeling in the shoulder occurs.'], modify: ['Shoulder pain: raise only as high as is pain-free, or turn it into a T.'], regressions: ['Raise only to shoulder height.', 'Prone Y raise on the floor.'], progressions: ['Hold 3 s at the top.', 'Very light dumbbell.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Up and out to a Y' }],
});
const P = B.prone45();
const { t, nb, side } = P;
const OUT = +(process.env.OUT || 32) * B.D2R, LIFT = +(process.env.LIFT || 0.1);
const DOWN = V.norm([0, -1, 0.12]), TOP = V.norm(V.add(V.add(V.scale(t, Math.cos(OUT)), V.scale(side, Math.sin(OUT))), V.scale(nb, LIFT)));
const N = 5;
const keys = B.fsOf(N).map((f, i) => ({ name: `k${i}`, dir: B.slerp(DOWN, TOP, f), flex: 6, thumb: B.slerp([1, 0, 0], nb, f), wElbow: 0, sc: { protract: r1(6 - 16 * f), elevate: r1(2 * f) } }));
const { poses, err } = B.chain(P.body, P.contacts, keys, { guess: { plane: 90, elev: 50, axial: 0, flex: 6, pron: 90 }, mirror: false });
// free left arm: the hanging first key, mirrored
const F3 = require('./families/b3-shoulders');
const hang = F3.mirrorArm(clone(poses.k0));
for (const p of Object.values(poses)) for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) p.ch[j] = clone(hang.ch[j]);
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.protract = r1(poses.hold.ch.sc_r.protract - 2);
const ex = H.module_(meta, P.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
ex.props = [P.bench.prop];
const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
const outOfLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
const thumbUp = (W) => V.angle(L.Q.rot(W.wrist_r.q, [0, 0, 1]), nb);
B.kin(ex, {
  'Shoulder elevation': [`Arm hanging (${B.deg(B.humElev(W0))} from the trunk)`, `${B.deg(B.humElev(W1))} from the trunk, about level with the back`],
  'Plane of elevation': ['Hanging beside the pad', `${B.deg(outOfLine(W1))} out from the line of the trunk (a Y)`],
  'Humeral rotation': ['Thumb forward', `Thumb up (thumb ${B.deg(thumbUp(W1))} from the back normal)`],
  'Bench angle': ['45° back pad (80 cm), seat 45 cm', 'Unchanged; chest on the pad'],
  Tempo: ['Arm hanging 0.6 s', '1.6 s up, 0.5 s hold, 2.0 s down'],
});
B.fitMeasure(ex);
B.proneFinish(meta.exercise.id, ex, P, { held: [], log: { err } });
