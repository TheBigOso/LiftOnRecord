// Machine Single Leg Extension (plate loaded): seated on a
// plate-loaded iso-lateral leg extension (prop kind 'lever_machine', type leg_extension, load 'plates': plates on a horn on
// the right lever, a short roller on that lever only), back on the pad, hands on the side handles. The lever pivot is put
// on the right knee joint axis, so the roller on the front of the lower right shin swings with the shin. The right knee
// straightens from about 90 degrees to nearly straight, squeezes, and lowers under control; the left leg rests bent.
// Authored on the right side (the player mirrors it). Family build/families/b8-05.js (oneLeg).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-single-leg-extension-plate-loaded', name: 'Machine Single Leg Extension (plate loaded)', base: 'lever-leg-extension-plate-loaded', camera: false,
  url: '',
  aliases: ['Plate-loaded single-leg extension', 'Iso-lateral leg extension, one leg', 'One-leg plate-loaded knee extension'],
  uni: true, addStab: ['obliques_r'],
  equipment: ['Plate-loaded iso-lateral leg extension machine (lever on the knee axis, shin roller, plates on the horn)', 'Weight plates'],
  set: { 'checks.stillJoints': ['pelvis', 'hip_r', 'hip_l', 'knee_l'] },
  cues: ['Sit with the back on the pad, right knee joint in line with the lever axis and the shin under the roller; hold the side handles.', 'Breathe out and straighten the right knee until the leg is nearly straight.', 'Squeeze the front of the thigh for a moment; the left leg rests.', 'Breathe in and lower the lever under control to about 90 degrees.', 'Pause briefly; switch legs after the set.'],
  mistakes: [['Kicking the plates up', 'Lift smoothly and pause at the top.'], ['Hips lifting off the seat', 'Hold the handles and keep the hips down; lighten the plates.'], ['Dropping the lever', 'Lower in about 2 s.'], ['Knee off the lever axis', 'Line the knee joint up with the pivot before starting.']],
});
B.oneLeg(m, { kind: 'ext', k0: 90, k1: 8, plates: true });
