// Lying Prone A: prone on a mat,
// forehead just off the mat, legs long. The straight arms lie down by the sides about 35 degrees out from the trunk (the
// letter A, hands toward the hips) with the thumbs turned up. The shoulder blades squeeze back and down and the straight
// arms lift off the mat, hold 2 s, lower (the low-arm "A" of the prone Y-T-A series: lower and middle trapezius, rear
// shoulder; Ekstrom 2003). Chest, pelvis and legs stay on the mat (the root is the same in every key). Bilateral, body
// weight. Arm keys in the trunk frame (b7-23 armKey), heights fitted, as author-prone-y-raise.js.
const L = require('./lib');
const { V, R, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');
const K = require('./families/b8-52');

const m = K.proneMeta({
  id: 'lying-prone-a', name: 'Lying Prone A', aliases: ['Prone A raise', 'Prone A', 'Floor A raise', 'Prone low-arm raise (thumbs up)'],
  bodyPart: 'Upper back (middle and lower trapezius, rhomboids) and rear shoulders', secondary: ['Shoulders (rotator cuff)'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation (shoulder extension and slight abduction with scapular retraction and depression, prone)', plane: 'Multiplanar', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lats*', 'triceps*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Middle and lower trapezius and rhomboids squeeze the shoulder blades back and down as the low arms lift (prone arm raises: Ekstrom 2003).', post_deltoid: 'Lifts the straight arm back off the mat.', infraspinatus: 'Holds the thumbs-up arm in external rotation.', lats: 'Help draw the arm back and down toward the hip.', triceps: 'The long head helps extend the straight arm.', spinal_extensors: 'Keep the upper back long; the chest stays down.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe out as the arms lift, steadily in the hold, in as they lower.', 'About 1 s up, 2 s hold, 1 s down'],
  rx: ['2-3', '8-12', 'About 1 s up, 2 s hold, 1 s down', '2-4 times a week', 'Longer holds, then light plates in the hands, then the full prone Y-T-A series'],
  phases: [['setup', 'Lie face down', 0, 1, 'natural', 0.05, 'Lie face down, forehead just off the mat, arms down by the sides in an A, thumbs up.'],
    ['lift', 'Lift the arms', 1, 2, 'exhale', 0.8, 'Squeeze the shoulder blades back and down and lift the straight arms off the mat.'],
    ['hold', 'Hold', 2, 4, 'natural', 0.85, 'Hold, thumbs up, neck long, shoulders away from the ears.'],
    ['lower', 'Lower', 4, 5, 'inhale', 0.3, 'Lower the arms slowly to the mat.'],
    ['reset', 'Relax', 5, 6, 'natural', 0.05, 'Relax for a moment, then repeat.']],
  mistakes: [['Shrugging toward the ears', 'Draw the shoulder blades down toward the back pockets first.'], ['Lifting the head and chest high', 'Keep the forehead near the mat; the arms do the lifting.'], ['Arms drifting in against the sides', 'Keep the arms about a hand span out from the hips, in an A.'], ['Bending the elbows', 'Keep the arms long and the thumbs up.']],
  kin: [['Arm position', 'Arms down by the sides about 30-45 degrees out from the trunk (an A), thumbs up (clinical opinion)'], ['Arm lift', 'Hands a few to about 15 cm off the mat (clinical opinion)'], ['Shoulder blades', 'Squeezed back and down, not shrugged (Ekstrom 2003)', ['ekstrom2003']], ['Trunk', 'Chest and pelvis stay on the mat (clinical opinion)'], ['Tempo', 'About 1 s up, 2 s hold, 1 s down (clinical opinion)']],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Pinching at the front of the shoulder: lift less high.', 'Neck discomfort: rest the forehead on a folded towel.'], modify: ['Forehead on a folded towel.', 'Smaller lift.'], regressions: ['Lying prone arm squeeze with the arms on the mat.'], progressions: ['Light plates in the hands.', 'Prone Y raise.', 'Prone Y to T to W.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 2, label: 'Arms lift in the A' }], still: ['pelvis'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
}, 11770, 'Lying Prone A');
const B = F.prone();
const E = 35; // 35 degrees out from the trunk, toward the feet
const k = (pl, f) => ({ up: [E, pl], fore: [E, pl], thumb: [-1, 0, 0], sc: { protract: r1(2 - 14 * f), elevate: r1(-1 - 4 * f) }, guess: { plane: 0, elev: 40, axial: 0, flex: 5, pron: 0 } });
const plRest = F.fitPl(B.pose, (pl) => k(pl, 0), 0.3), plTop = F.fitPl(B.pose, (pl) => k(pl, 1), 11, { part: 'hand' }), plHalf = F.fitPl(B.pose, (pl) => k(pl, 0.55), 5.5, { part: 'hand' });
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'],
  keys: { rest: k(plRest, 0), half: k(plHalf, 0.55), top: k(plTop, 1), topHold: k(plTop - 1.5, 1.05) },
  seq: [[0, 'rest'], [1, 'rest'], [1.5, 'half'], [2, 'top'], [4, 'topHold'], [4.5, 'half'], [5, 'rest'], [6, 'rest']],
  measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { hand: (W) => P.bottomOf(W, 'hand_r'), armDeg: (W) => { const d = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.atan2(Math.abs(d[2]), d[0]) / R.DEG; } },
});
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const set = F.setKin(ex), W1 = L.fk(poses.topHold);
set('Arm position', 'setup', `Arms down by the sides, ${Math.round(rep.armDeg[0])}-${Math.round(rep.armDeg[1])}° out from the trunk line, thumbs up`); set('Arm position', 'peak', 'Unchanged through the lift');
set('Arm lift', 'setup', 'Hands resting on the mat'); set('Arm lift', 'peak', `Hands ${r1(P.bottomOf(W1, 'hand_r'))} cm off the mat`);
set('Shoulder blades', 'setup', `Clavicle protraction ${poses.rest.ch.sc_r.protract}°, elevation ${poses.rest.ch.sc_r.elevate}°`); set('Shoulder blades', 'peak', `${poses.topHold.ch.sc_r.protract}° and ${poses.topHold.ch.sc_r.elevate}° (squeezed back and down)`);
set('Trunk', 'setup', 'Chest and pelvis on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', '1 s up, 2 s hold, 1 s down, 1 s rest');
F.write(ex);
console.log('  ', JSON.stringify({ plRest, plHalf, plTop, hand: rep.hand, armDeg: rep.armDeg, floor: rep.floor, jump: rep.jump, err: rep.err }));
