// Prone Y Raise: prone on a
// mat, forehead just off the mat, legs long. The straight arms lie overhead at about 45 degrees out from the head line (a
// Y) with the thumbs pointing up. The shoulder blades set back and down and the arms lift a hand's height off the mat
// (prone full-can / Y raise, Ekstrom 2003), hold 2 s, lower. Chest, pelvis and legs stay on the mat (the root is the
// same in every key). Bilateral, body weight. Arm keys in the trunk frame (b7-23.js armKey), heights fitted.
const L = require('./lib');
const { V, R, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');

const m = F.meta({
  id: 'prone-y-raise', name: 'Prone Y Raise', aliases: ['Floor Y raise', 'Prone Y', 'Lying Y raise', 'Prone full-can raise'],
  bodyPart: 'Upper back (lower and middle trapezius) and rear shoulders', secondary: ['Shoulders (rotator cuff)'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation (shoulder flexion-abduction with scapular upward rotation and depression, prone)', plane: 'Multiplanar', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'serratus*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*', 'lats*'] },
  notes: { rhomboids_midtrap: 'Middle and lower trapezius hold the shoulder blade back and down as the arm lifts in the Y (the prone arm raise above the head was the best lower-trapezius exercise in Ekstrom 2003).', post_deltoid: 'Lifts the straight arm off the mat.', infraspinatus: 'Holds the thumbs-up arm in external rotation.', lat_deltoid: 'Helps hold the arm up in the Y.', serratus: 'Rotates the shoulder blade upward under the overhead arm.', spinal_extensors: 'Keep the upper back long; the chest stays down.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe out as the arms lift, steadily in the hold, in as they lower.', 'About 1 s up, 2 s hold, 1 s down'],
  rx: ['2-3', '8-12', 'About 1 s up, 2 s hold, 1 s down', '2-4 times a week', 'Longer holds, then light plates in the hands, then the incline-bench Y raise'],
  phases: [['setup', 'Lie face down', 0, 1, 'natural', 0.05, 'Lie face down, forehead just off the mat, arms overhead in a Y at about 45 degrees, thumbs up.'],
    ['lift', 'Lift the arms', 1, 2, 'exhale', 0.8, 'Set the shoulder blades down and back and lift the straight arms off the mat.'],
    ['hold', 'Hold', 2, 4, 'natural', 0.85, 'Hold, thumbs up, neck long, shoulders away from the ears.'],
    ['lower', 'Lower', 4, 5, 'inhale', 0.3, 'Lower the arms slowly to the mat.'],
    ['reset', 'Relax', 5, 6, 'natural', 0.05, 'Relax for a moment, then repeat.']],
  mistakes: [['Shrugging toward the ears', 'Draw the shoulder blades down toward the back pockets first.'], ['Lifting the head and chest', 'Keep the forehead near the mat; only the arms lift.'], ['Arms drifting into a narrow I', 'Keep the arms about 45 degrees out from the head.'], ['Bending the elbows', 'Keep the arms long and the thumbs up.']],
  kin: [['Arm position', 'Arms about 45 degrees out from the head line (a Y), thumbs up (Ekstrom 2003 prone arm raise in line with the lower trapezius fibres)', ['ekstrom2003']], ['Arm lift', 'Hands a few to about 10 cm off the mat (clinical opinion)'], ['Shoulder blades', 'Set back and down, not shrugged (clinical opinion)'], ['Trunk', 'Chest and pelvis stay on the mat (clinical opinion)'], ['Tempo', 'About 1 s up, 2 s hold, 1 s down (clinical opinion)']],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Pinching at the front or top of the shoulder: lower the arms a little toward a T or shorten the range.', 'Neck discomfort: rest the forehead on a folded towel.'], modify: ['Forehead on a folded towel.', 'Smaller lift.'], regressions: ['Floor T raise.', 'Lying front raise with bent elbows.'], progressions: ['Light plates in the hands.', 'Incline bench Y raise.', 'Prone Y to T to W.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 2, label: 'Arms lift in the Y' }], still: ['pelvis'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const B = F.prone();
const E = 135; // 45 degrees out from the head line
const k = (pl, f) => ({ up: [E, pl], fore: [E, pl], thumb: [-1, 0, 0], sc: { protract: r1(2 - 8 * f), elevate: r1(6 + 4 * f) } });
const plRest = F.fitPl(B.pose, (pl) => k(pl, 0), 0.3), plTop = F.fitPl(B.pose, (pl) => k(pl, 1), 9, { part: 'hand' }), plHalf = F.fitPl(B.pose, (pl) => k(pl, 0.55), 4.5, { part: 'hand' });
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'],
  keys: { rest: k(plRest, 0), half: k(plHalf, 0.55), top: k(plTop, 1), topHold: k(plTop - 1.5, 1.05) },
  seq: [[0, 'rest'], [1, 'rest'], [1.5, 'half'], [2, 'top'], [4, 'topHold'], [4.5, 'half'], [5, 'rest'], [6, 'rest']],
  measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { hand: (W) => P.bottomOf(W, 'hand_r'), armDeg: (W) => { const d = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.atan2(Math.abs(d[2]), d[0]) / R.DEG; } },
});
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const set = F.setKin(ex), W1 = L.fk(poses.topHold);
set('Arm position', 'setup', `Arms overhead in a Y, ${Math.round(rep.armDeg[0])}-${Math.round(rep.armDeg[1])}° out from the head line, thumbs up`); set('Arm position', 'peak', 'Unchanged through the lift');
set('Arm lift', 'setup', 'Hands resting on the mat'); set('Arm lift', 'peak', `Hands ${r1(P.bottomOf(W1, 'hand_r'))} cm off the mat`);
set('Shoulder blades', 'setup', `Clavicle protraction ${poses.rest.ch.sc_r.protract}°, elevation ${poses.rest.ch.sc_r.elevate}°`); set('Shoulder blades', 'peak', `${poses.topHold.ch.sc_r.protract}° and ${poses.topHold.ch.sc_r.elevate}° (set back; upward rotation with the overhead arm)`);
set('Trunk', 'setup', 'Chest and pelvis on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', '1 s up, 2 s hold, 1 s down, 1 s rest');
F.write(ex);
console.log('  ', JSON.stringify({ plRest, plHalf, plTop, hand: rep.hand, armDeg: rep.armDeg, floor: rep.floor, jump: rep.jump, err: rep.err }));
