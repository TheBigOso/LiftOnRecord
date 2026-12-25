// Medicine Ball Reverse Wood Chop Squat:
// feet a little wider than shoulder width (planted). Squat down while
// turning to the left so the medicine ball, held in both hands with the arms long, reaches low outside the left knee;
// then drive up out of the squat while the ball sweeps diagonally up across the body to high above the right shoulder,
// the trunk turning to the right (the reverse, low-to-high chop). Return the same way. Authored low-left to high-right;
// the player mirrors for the other side.
// Gear: medicine ball (src/gear/g3attach-balls.js). Builder: b8-50.js standBall (b7-16 standBody + ballRun).
const F = require('./families/b8-50');
const { G } = F;
const ID = 'medicine-ball-reverse-wood-chop-squat';
const meta = F.meta({
  id: ID, name: 'Medicine Ball Reverse Wood Chop Squat', url: '',
  aliases: ['Low-to-high medicine ball chop with squat', 'Squat to diagonal lift', 'Medicine ball squat chop up'], bodyPart: 'Waist (obliques)', secondary: ['Quadriceps', 'Glutes', 'Shoulders'], equipment: ['Medicine ball'],
  mechanics: 'Compound (squat and rotation)', plane: 'Multiplanar', side: 'right', cam: 'front',
  muscles: { target: G.both('obliques'), synergist: [...G.both('quads'), ...G.both('glute_max'), ...G.both('ant_deltoid'), ...G.both('lat_deltoid')], stabilizer: ['core', ...G.both('spinal_extensors'), ...G.both('upper_traps')], lengthened: [] },
  notes: { obliques_r: 'Turn the trunk up and across (Ikeda 2009).', obliques_l: 'Turn the trunk up and across (Ikeda 2009).', quads_r: 'Drive up out of the squat (standard coaching).', quads_l: 'Drive up out of the squat (standard coaching).', ant_deltoid_r: 'Lift the ball overhead (clinical opinion).', ant_deltoid_l: 'Lift the ball overhead (clinical opinion).' },
  breathing: { pattern: 'Inhale down into the squat, exhale as you lift and turn.', cadence: 'About 1.2 s down, 1 s up' },
  rx: { sets: '2-4', reps: '8-12 each side', tempo: '1.2-0-1-0.4', rest: '45-75 s' },
  phases: [
    { id: 'setup', label: 'Low left', end: 0.6, cue: 'Squat and turn left, ball low outside the left knee, arms long, back flat.', w: 0.35 },
    { id: 'lift', label: 'Drive and chop up', end: 1.8, breath: 'exhale', cue: 'Breathe out, drive up and sweep the ball diagonally up across the body to above the right shoulder.', w: 1 },
    { id: 'top', label: 'Tall', end: 2.3, cue: 'Stand tall, arms long overhead to the right, pivot the left heel slightly.', w: 0.75 },
    { id: 'down', label: 'Back down', end: 3.7, breath: 'inhale', cue: 'Breathe in and bring the ball back down across the body into the squat.', w: 0.35 },
    { id: 'reset', label: 'Low left', end: 4.2, cue: 'Touch the low point; repeat, then switch sides.', w: 0.35 },
  ],
  mistakes: [['Rounding the back at the bottom', 'Hinge with a flat back; chest up.'], ['Arms only', 'Drive with the legs and turn the trunk.'], ['Knees caving in', 'Knees track over the toes.'], ['Over-arching at the top', 'Ribs down as the ball goes overhead.']],
  kin: [['Path', 'Diagonal from outside the left knee to above the right shoulder (standard coaching)', []], ['Squat', 'From a half squat to standing (standard coaching)', []], ['Rotation', 'Trunk turns about 70-80 degrees through the lift (standard coaching); trunk muscle activity in rotational medicine ball work (Ikeda 2009)', ['ikeda2009']], ['Ball', 'Held between the hands, arms long', []]],
  safety: { cautions: ['Use a light ball until the pattern is smooth; avoid twisting through a painful back.'], modify: ['Smaller range, no squat.'], regressions: ['Cable reverse woodchop.'], progressions: ['Heavier ball, faster tempo.'] },
  act: { obliques_r: [0.2, 0.62], obliques_l: [0.2, 0.62], quads_r: [0.2, 0.55], quads_l: [0.2, 0.55], glute_max_r: [0.2, 0.5], glute_max_l: [0.2, 0.5], ant_deltoid_r: [0.15, 0.5], ant_deltoid_l: [0.15, 0.5], lat_deltoid_r: [0.1, 0.35], lat_deltoid_l: [0.1, 0.35], core: [0.2, 0.4], spinal_extensors_r: [0.2, 0.35], spinal_extensors_l: [0.2, 0.35], upper_traps_r: [0.1, 0.3], upper_traps_l: [0.1, 0.3] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
// + twist / yaw turn the chest / pelvis to the athlete's left (b7-16 standBody); az: ball direction about +Y
const K = {
  low: { x: -4, y: 72, hinge: 36, spine: 10, neck: -14, elev: 2, prot: 10, twist: 38, yaw: 16, neckRot: 20, ang: 28, reach: 53, az: 100 },
  mid: { x: -2, y: 82, hinge: 14, spine: 2, neck: -4, elev: 6, prot: 6, twist: 0, yaw: 0, neckRot: 0, ang: 80, reach: 52, az: 0 },
  high: { x: 0, y: 89, hinge: 0, spine: -2, neck: 8, elev: 14, prot: 8, twist: -32, yaw: -14, neckRot: -22, ang: 150, reach: 54, az: -55 },
};
F.standBall(meta, K, 'low', 0.6, [['low', 'mid', 0.6, 1.2, 7], ['mid', 'high', 1.2, 1.8, 7], ['high', 'high', 1.8, 2.3, 0], ['high', 'mid', 2.3, 3.0, 7], ['mid', 'low', 3.0, 3.7, 7]], 4.2, { half: 22, toe: 12, BALL: 22, measure: 'kneeFlexion' });
