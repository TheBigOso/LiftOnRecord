// 45 degrees Single Leg Reverse Hyperextension:
// prone, head down, on the back pad of an adjustable bench set to a 45-degree incline, hips just past
// the raised top end so the legs hang; hands hold the pad edges beside the head. Raise the right leg from hanging until it
// is in line with the trunk (hip extension, knee straightening), pause, lower; the left leg keeps hanging. Built by b8-60
// inclineReverseHyperX (a copy of b7-27.inclineReverseHyper with the incline and single-leg options). Authored on the
// right leg (the player mirrors).
const { derive } = require('./families/b8-60');
const { inclineReverseHyperX } = require('./families/b8-60-rhyper');
const meta = derive('incline-reverse-hyperextension', {
  id: '45-degrees-single-leg-reverse-hyperextension', name: '45 degrees Single Leg Reverse Hyperextension', url: '',
  aliases: ['Single-leg 45-degree reverse hyper', 'One-leg incline reverse hyperextension', 'Single-leg reverse hyper on a 45-degree bench', 'Incline single-leg hip extension'],
  laterality: 'Unilateral', authoredSide: 'right',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'spinal_extensors_r', 'spinal_extensors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'lats_r', 'lats_l', 'forearm_flexors_r', 'forearm_flexors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'] },
  rx: { reps: '10-15 per leg', progression: 'Pause at the top, then an ankle weight' },
  cues: [['setup', 'Lie face down on a bench set to 45 degrees, hips just past the top of the pad, legs hanging, hands holding the pad.'], ['raise', 'Squeeze the right glute and lift that leg until it lines up with the trunk.'], ['hold', 'Pause; keep the hips square on the pad.'], ['lower', 'Lower the leg slowly back to hanging.'], ['rest', 'Repeat, then switch legs.']],
  mistakes: [['Arching the low back to lift higher', 'Stop when the leg lines up with the trunk.'], ['Hips twisting toward the working leg', 'Keep both hip bones on the pad.'], ['Swinging the leg', 'Lift and lower under control.'], ['Bending the knee at the top', 'Straighten the leg as it rises.']],
}, (m) => {
  const a = m.activation;
  a.obliques_r = a.obliques_l = (a.core || []).map(([t, v]) => [t, +(v * 0.8).toFixed(2)]);
  Object.assign(m.exercise.muscleNotes, { obliques_r: 'Keep the pelvis square while one leg works (clinical opinion).', obliques_l: 'Keep the pelvis square while one leg works (clinical opinion).' });
});
module.exports = { ex: inclineReverseHyperX(meta, { angle: 45, single: true, over: 20, hbOff: 14 }) };
