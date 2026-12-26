// Glute Ham Developer Hip Extension:
// horizontal back extension on a glute-ham developer. Soles on the foot plate under the rollers (planted),
// hips on the front of the round pad, legs horizontal, arms crossed on the chest. Hinge at the hips to lower the trunk
// toward the floor with a long spine, then extend the hips to bring the body back level with the legs. Built by b8-60
// hyperX (a copy of g3-benches.hyper45 taking hyperextension_bench params: angle 90, variant 'ghd'). Bilateral.
const { derive } = require('./families/b8-60');
const { hyperX } = require('./families/b8-60-hyper');
const meta = derive('45-degrees-hyperextension-arms-in-front-of-chest', {
  id: 'glute-ham-developer-hip-extension', name: 'Glute Ham Developer Hip Extension', url: '',
  aliases: ['GHD hip extension', 'GHD back extension', 'Horizontal back extension on a GHD', '90-degree hip extension'],
  bodyPart: 'Hips (glutes)', secondaryBodyParts: ['Hamstrings', 'Lower back'],
  equipment: ['Glute-ham developer (GHD)'],
  cues: [['setup', 'Feet against the plate under the rollers, hips on the front of the pad, body level, arms crossed on the chest.'], ['lower', 'Hinge at the hips and lower the trunk toward the floor with a long spine.'], ['bottom', 'Pause with the trunk hanging toward the floor; keep the neck in line.'], ['raise', 'Squeeze the glutes and drive the hips into the pad to bring the body back level.'], ['top', 'Stop level with the legs; no arching past the line.']],
  mistakes: [['Arching the low back at the top', 'Stop when the body is level with the legs.'], ['Rounding the whole spine to get down', 'Hinge from the hips with a long spine.'], ['Pad too far up the thighs or on the belly', 'Set the pad so the hips can fold freely over its front edge.'], ['Swinging up with momentum', 'Rise smoothly and pause at the top.']],
}, (m) => {
  const k = m.exercise.kinematics.find((x) => x.measure === 'Trunk to the leg line'); if (k) k.norm = 'From level with the legs to about 70-80 degrees below them at the bottom (clinical opinion)';
});
module.exports = { ex: hyperX(meta, { angle: 90, bench: { variant: 'ghd' }, arms: 'cross', hipGap: 20 }) };
