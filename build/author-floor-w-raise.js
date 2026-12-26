// Floor W Raise: prone on a
// mat, forehead just off the mat. Elbows bent about 100 degrees with the upper arms about 55 degrees out from the sides
// and the forearms angled up past the head, so the arms make a W; thumbs up. The shoulder blades squeeze back and down
// and the elbows and hands lift off the mat together (prone W / external rotation with retraction), hold 2 s, lower.
// Chest, pelvis and legs stay on the mat. Bilateral, body weight. Arm keys in the trunk frame (b7-23.js armKey).
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');

const m = F.meta({
  id: 'floor-w-raise', name: 'Floor W Raise', aliases: ['Prone W raise', 'Prone W', 'Lying W raise', 'Prone W retraction'],
  bodyPart: 'Upper back (middle trapezius, rhomboids) and rotator cuff', secondary: ['Rear shoulders'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Isolation (scapular retraction and depression with shoulder external rotation, prone)', plane: 'Transverse', laterality: 'Bilateral',
  muscles: { target: ['rhomboids_midtrap*', 'infraspinatus*'], synergist: ['post_deltoid*', 'lat_deltoid*'], stabilizer: ['spinal_extensors*', 'upper_traps*'], lengthened: ['pec*'] },
  notes: { rhomboids_midtrap: 'Squeeze the shoulder blades back and down to lift the elbows (Ekstrom 2003: prone horizontal abduction with external rotation works the middle trapezius hard).', infraspinatus: 'External rotation keeps the forearms and thumbs lifting with the elbows.', post_deltoid: 'Lifts the upper arm off the mat.', lat_deltoid: 'Helps hold the elbows out from the sides.', spinal_extensors: 'Keep the upper back long; the chest stays down.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe out as the arms lift, steadily in the hold, in as they lower.', 'About 1 s up, 2 s hold, 1 s down'],
  rx: ['2-3', '10-15', 'About 1 s up, 2 s hold, 1 s down', '2-4 times a week', 'Longer holds, then Y to T to W sequences, then light plates in the hands'],
  phases: [['setup', 'Lie face down', 0, 1, 'natural', 0.05, 'Lie face down, forehead just off the mat, elbows bent and out from the sides, hands up past the head in a W, thumbs up.'],
    ['lift', 'Lift into the W', 1, 2, 'exhale', 0.8, 'Squeeze the shoulder blades back and down and lift the elbows and hands off the mat.'],
    ['hold', 'Hold', 2, 4, 'natural', 0.85, 'Hold, elbows and hands level, neck long.'],
    ['lower', 'Lower', 4, 5, 'inhale', 0.3, 'Lower the arms slowly to the mat.'],
    ['reset', 'Relax', 5, 6, 'natural', 0.05, 'Relax for a moment, then repeat.']],
  mistakes: [['Lifting only the hands', 'Lead with the shoulder blades; the elbows lift with the hands.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Lifting the head and chest', 'Keep the forehead near the mat.'], ['Arching the lower back', 'Keep the hips heavy on the mat.']],
  kin: [['Arm position', 'Elbows bent about 90-100 degrees, upper arms out from the sides, forearms angled up past the head (a W) (clinical opinion)'], ['Arm lift', 'Elbows and hands a few cm off the mat (clinical opinion)'], ['Shoulder blade retraction', 'Shoulder blades squeeze back and down; retraction exercises move the clavicle back about 15-20 degrees (Oyama 2010)', ['oyama2010']], ['Trunk', 'Chest and pelvis stay on the mat (clinical opinion)'], ['Tempo', 'About 1 s up, 2 s hold, 1 s down (clinical opinion)']],
  sources: ['ekstrom2003', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Pinching at the front of the shoulder: bring the elbows a little closer to the sides.', 'Neck discomfort: rest the forehead on a folded towel.'], modify: ['Forehead on a folded towel.', 'Smaller lift.'], regressions: ['Seated scapula adduction.', 'Floor T raise.'], progressions: ['Prone Y to T to W.', 'Light plates in the hands.', 'Incline bench W raise.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 2, label: 'Elbows and hands lift' }], still: ['pelvis'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const B = F.prone();
const k = (pl, f) => ({ up: [58, pl], fore: [150, pl * 0.6], thumb: [-1, 0, 0], sc: { protract: r1(2 - 16 * f), elevate: r1(-3 * f) }, guess: { plane: 10, elev: 60, axial: 60, flex: 100, pron: 0 } });
const plRest = F.fitPl(B.pose, (pl) => k(pl, 0), 0.3), plTop = F.fitPl(B.pose, (pl) => k(pl, 1), 7), plHalf = F.fitPl(B.pose, (pl) => k(pl, 0.55), 3.5);
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'],
  keys: { rest: k(plRest, 0), half: k(plHalf, 0.55), top: k(plTop, 1), topHold: k(plTop - 1.5, 1.05) },
  seq: [[0, 'rest'], [1, 'rest'], [1.5, 'half'], [2, 'top'], [4, 'topHold'], [4.5, 'half'], [5, 'rest'], [6, 'rest']],
  measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { arm: (W) => F.lowArm(W), elbow: (W) => 180 - L.V.angle(L.V.sub(W.shoulder_r.p, W.elbow_r.p), L.V.sub(W.wrist_r.p, W.elbow_r.p)) },
});
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const set = F.setKin(ex), W1 = L.fk(poses.topHold);
set('Arm position', 'setup', `Elbows ≈${Math.round(rep.elbow[0])}° bent, upper arms about 58° out from the sides, forearms up past the head`); set('Arm position', 'peak', 'Unchanged W through the lift');
set('Arm lift', 'setup', 'Elbows and hands resting on the mat'); set('Arm lift', 'peak', `Lowest point of the arms ${r1(F.lowArm(W1))} cm off the mat; hands ${r1(P.bottomOf(W1, 'hand_r'))} cm`);
set('Shoulder blade retraction', 'setup', `Clavicle protraction ${poses.rest.ch.sc_r.protract}°`); set('Shoulder blade retraction', 'peak', `${poses.topHold.ch.sc_r.protract}° (${r1(poses.rest.ch.sc_r.protract - poses.topHold.ch.sc_r.protract)}° of retraction), elevation ${poses.topHold.ch.sc_r.elevate}°`);
set('Trunk', 'setup', 'Chest and pelvis on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', '1 s up, 2 s hold, 1 s down, 1 s rest');
F.write(ex);
console.log('  ', JSON.stringify({ plRest, plHalf, plTop, arm: rep.arm, elbow: rep.elbow, floor: rep.floor, jump: rep.jump, err: rep.err }));
