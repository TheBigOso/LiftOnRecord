// Lyine Prone Shoulder Extension:
// lying prone shoulder extension. Prone on a mat, forehead just off the mat, legs long, arms
// straight by the sides with the palms facing the thighs. Set the shoulder blades back and down and lift both straight
// arms toward the ceiling (shoulder extension: posterior deltoids, lats, triceps long head), hold 2 s, lower. Chest,
// pelvis and legs stay on the mat (same root in every key). Built on the b7-23 prone arm drill (author-prone-y-raise.js):
// arm keys are world directions in the body's sagittal plane (a little out from the side), angles bisected to heights.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');
const M = require('./families/b8-26');
const m = M.metaFrom('prone-y-raise', {
  id: 'lyine-prone-shoulder-extension', name: 'Lyine Prone Shoulder Extension', url: '',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1, to: 2, label: 'Arms lift toward the ceiling' }],
  aliases: ['Lying prone shoulder extension', 'Prone arm lift (arms by the sides)', 'Prone straight-arm extension'],
  bodyPart: 'Shoulders (rear deltoids)', secondary: ['Back (lats, lower and middle trapezius)', 'Upper arms (triceps long head)'],
  mechanics: 'Isolation (shoulder extension, prone)', plane: 'Sagittal',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l'], synergist: ['lats_r', 'lats_l', 'triceps_r', 'triceps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l'], lengthened: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { post_deltoid_r: 'Lifts the straight arm toward the ceiling (shoulder extension).', post_deltoid_l: 'Lifts the straight arm toward the ceiling (shoulder extension).', lats_r: 'Help extend the shoulder.', lats_l: 'Help extend the shoulder.', triceps_r: 'The long head helps extend the shoulder; the elbow stays straight.', triceps_l: 'The long head helps extend the shoulder; the elbow stays straight.', rhomboids_midtrap_r: 'Hold the shoulder blade back and down.', rhomboids_midtrap_l: 'Hold the shoulder blade back and down.', spinal_extensors_r: 'Keep the upper back long; the chest stays down.', spinal_extensors_l: 'Keep the upper back long; the chest stays down.', upper_traps_r: 'Should stay quiet: shoulders away from the ears.', upper_traps_l: 'Should stay quiet: shoulders away from the ears.', pec_r: 'Lengthens across the front of the shoulder.', pec_l: 'Lengthens across the front of the shoulder.', ant_deltoid_r: 'Lengthens as the arm goes back.', ant_deltoid_l: 'Lengthens as the arm goes back.' },
  labels: { setup: 'Lie face down, arms by the sides', lift: 'Lift the arms' },
  cues: {
    setup: 'Lie face down, forehead just off the mat, arms straight by the sides, palms facing the thighs.',
    lift: 'Set the shoulder blades back and down and lift the straight arms toward the ceiling.',
    hold: 'Hold, arms long, neck long, chest on the mat.',
    lower: 'Lower the arms slowly beside the body.',
    reset: 'Relax for a moment, then repeat.',
  },
  mistakes: [['Lifting the head and chest', 'Keep the forehead near the mat; only the arms lift.'], ['Shrugging', 'Draw the shoulders down toward the back pockets.'], ['Bending the elbows', 'Keep the arms straight.'], ['Swinging up', 'Lift for about 1 s and hold.']],
  kin: { 'Arm position': ['Arm position', 'Arms straight by the sides, a little out from the body, palms facing in (clinical opinion)'], 'Arm lift': ['Arm lift', 'Hands about 10-20 cm off the mat (clinical opinion)'] },
  safety: { modify: ['Forehead on a folded towel.', 'Smaller lift.'], regressions: ['One arm at a time.'], progressions: ['Light dumbbells in the hands.', 'Longer holds.', 'Prone Y Raise.'] },
});
const B = F.prone();
const W0 = L.fk(B.pose);
const FEET = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), UP = [0, 1, 0], LAT = [0, 0, 1];
const OUT = 0.2;
const dirA = (a) => { const r = a * F.D2R; return V.norm(V.add(V.add(V.scale(FEET, Math.cos(r)), V.scale(UP, Math.sin(r))), V.scale(LAT, OUT))); };
const k = (a, f) => ({ upWorld: dirA(a), foreWorld: dirA(a), palm: [0, 0, -1], wPalm: 2, sc: { protract: r1(2 - 9 * f), elevate: r1(2 - 3 * f) }, guess: { plane: -40, elev: 20, axial: 0, flex: 5, pron: 0 } });
const lowA = (W) => F.lowArm(W);
const hand = (W) => P.bottomOf(W, 'hand_r');
const aRest = r1(F.solve1((a) => lowA(L.fk(F.armKey(B.pose, k(a, 0)))), -40, 20, 0.3, 20));
const H0 = hand(L.fk(F.armKey(B.pose, k(aRest, 0))));
const LIFT = +(process.env.LIFT || 16);
const aTop = r1(F.solve1((a) => hand(L.fk(F.armKey(B.pose, k(a, 1)))), aRest, aRest + 60, H0 + LIFT, 20));
const aHalf = r1(aRest + (aTop - aRest) * 0.5);
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'],
  keys: { rest: k(aRest, 0), half: k(aHalf, 0.55), top: k(aTop, 1), topHold: k(aTop + 1.5, 1.05) },
  seq: [[0, 'rest'], [1, 'rest'], [1.5, 'half'], [2, 'top'], [4, 'topHold'], [4.5, 'half'], [5, 'rest'], [6, 'rest']],
  measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { hand: (W) => P.bottomOf(W, 'hand_r') },
});
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const set = F.setKin(ex), W1 = L.fk(poses.top), Wr = L.fk(poses.rest);
set('Arm position', 'setup', `Arms by the sides, palms facing the thighs, hands ${r1(Wr.wrist_r.p[2] - Wr.hip_r.p[2])} cm out from the hip joints`); set('Arm position', 'peak', 'Unchanged in width');
set('Arm lift', 'setup', 'Hands resting on the mat'); set('Arm lift', 'peak', `Hands ${r1(hand(W1))} cm off the mat (arm ${Math.round(aTop)}° above the trunk line)`);
set('Shoulder blades', 'setup', `Clavicle protraction ${poses.rest.ch.sc_r.protract}°`); set('Shoulder blades', 'peak', `${poses.top.ch.sc_r.protract}° (set back and down)`);
set('Trunk', 'setup', 'Chest and pelvis on the mat'); set('Trunk', 'peak', `Unchanged (pelvis moves ${rep.still} cm)`);
set('Tempo', 'setup', 'Rest 1 s'); set('Tempo', 'peak', '1 s up, 2 s hold, 1 s down, 1 s rest');
F.write(ex);
console.log('  ', JSON.stringify({ aRest, aTop, H0: r1(H0), hand: rep.hand, floor: rep.floor, jump: rep.jump, err: rep.err }));
