// Machine One Leg Extension: seated on a selectorized
// leg extension (prop kind 'lever_machine', type leg_extension, iso-lateral: a short roller on the right lever only), back
// on the pad, hands on the side handles. The lever pivot is put on the right knee joint axis, so the roller on the front of
// the lower right shin swings with the shin and never slides. The right knee straightens from about 90 degrees to nearly
// straight, squeezes, and lowers under control; the left leg rests bent. Authored on the right side (the player mirrors
// it). Family build/families/b8-05.js (oneLeg).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-one-leg-extension', name: 'Machine One Leg Extension', base: 'lever-leg-extension', camera: false,
  url: '',
  aliases: ['Single-leg machine leg extension', 'One-leg leg extension', 'Unilateral knee extension machine'],
  uni: true, addStab: ['obliques_r'],
  equipment: ['Leg extension machine (selectorized lever, one leg under the roller)'],
  set: { 'checks.stillJoints': ['pelvis', 'hip_r', 'hip_l', 'knee_l'] },
  cues: ['Sit with the back on the pad, knee joint in line with the machine axis, the right shin under the roller; hold the side handles.', 'Breathe out and straighten the right knee until the leg is nearly straight.', 'Squeeze the front of the thigh for a moment; the left leg rests.', 'Breathe in and lower the roller under control to about 90 degrees.', 'Pause briefly; switch legs after the set.'],
  mistakes: [['Swinging the leg up', 'Lift smoothly and pause at the top.'], ['Hips lifting off the seat', 'Hold the handles and keep the hips down; lighten the load.'], ['Dropping the weight', 'Lower in about 2 s.'], ['Knee off the machine axis', 'Line the knee joint up with the pivot before starting.']],
});
B.oneLeg(m, { kind: 'ext', k0: 90, k1: 8 });
