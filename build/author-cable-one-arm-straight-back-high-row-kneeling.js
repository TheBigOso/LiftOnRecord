// Cable One Arm Straight Back High Row (Kneeling):
// tall kneeling on a mat facing a cable column, both knees down
// under the hips, toes tucked (planted leg contacts, b5-cablepush tallKneel), trunk tall and straight (no lean, no twist).
// The right hand holds a D-handle on the cable from a HIGH pulley in front and above, in line with the right shoulder; the
// left hand rests on the hip. From the arm reaching up and forward toward the pulley (shoulder blade lifted and forward)
// the elbow drives down and back close to the side until the hand reaches the front of the shoulder, the shoulder blade
// drawn down and back, then the arm reaches up again under control. authoredSide 'right' (the player mirrors). Built with
// b7-03.js oneArmCableRow (forearm in line with the cable) on the tall-kneeling base.
const L = require('./lib');
const B7 = require('./families/b7-03');
const P = require('./families/b5-cablepush');
const ID = 'cable-one-arm-straight-back-high-row-kneeling';
const meta = B7.meta(B7.oneArmRowSpec({
  id: ID, name: 'Cable One Arm Straight Back High Row (Kneeling)', url: '',
  aliases: ['Tall-kneeling one-arm high cable row', 'Kneeling single-arm high-pulley row', 'Kneeling one-arm high row, upright trunk'],
  equipment: ['Cable machine (high pulley)', 'D-handle', 'Mat'],
  muscles: { target: ['lats_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'biceps_r', 'lower_traps_r'], stabilizer: ['forearm_flexors_r', 'core', 'obliques*', 'glute_max*', 'spinal_extensors*'] },
  notes: { lats_r: 'Prime mover: drives the elbow down and back to the side.', rhomboids_midtrap_r: 'Draw the shoulder blade back at the finish.', post_deltoid_r: 'Helps take the arm back.', biceps_r: 'Bends the elbow.', lower_traps_r: 'Draw the shoulder blade down from the reach.', forearm_flexors_r: 'Hold the handle.', core: 'Keeps the trunk tall and straight.', obliques: 'Resist the cable turning the trunk.', glute_max: 'Hold the hips extended over the knees.', spinal_extensors: 'Hold the back straight.' },
  phases: B7.oneArmPhases('Kneel tall on both knees facing the high pulley, hips over the knees; the handle in the right hand, arm reaching up toward the pulley; left hand on the hip.',
    'Breathe out; drive the elbow down and back close to the side until the hand reaches the front of the shoulder.', 'Squeeze the shoulder blade down and back; the trunk stays straight.',
    'Breathe in and let the arm reach up toward the pulley slowly.', 'Brief pause with the arm long.'),
  kin: [['Elbow path', 'Elbow travels down and back close to the side (common coaching)'], ['Elbow flexion', 'From nearly straight to about 100-120 degrees (common coaching)'], ['Shoulder blade', 'Elevated and protracted at the reach, depressed and retracted at the finish (common coaching)'],
    ['Stance', 'Tall kneeling; one-arm cable rows load the trunk against rotation (Fenwick 2009; Saeterbakken 2012)', ['fenwick2009', 'saeterbakken2012']], ['Cable', 'The cable line stays clear of the body'], ['Tempo', 'About 1 s pull and 2 s return (clinical opinion)']],
  measure: 'trunkFlexion',
}));
const kn = P.tallKneel({ width: 11, toePitch: 76 });
const Wk = L.fk(kn.pose, kn.contacts);
B7.oneArmCableRow(meta, { base: kn.pose, contacts: kn.contacts, AX: +(process.env.AX ?? 70), AD: +(process.env.AD ?? -62), U1: [-0.3, -0.92, 0.28],
  props: [{ id: 'mat', kind: 'mat', center: [Math.round(Wk.knee_r.p[0] - 10), 0, 0], size: [90, 0.6, 60] }],
  stanceRow: ['Tall kneeling: both knees under the hips, toes tucked, trunk straight, left hand on the hip', 'Unchanged (trunk straight and square)'] });
