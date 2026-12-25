// Power Sled Drag: forward sled drag. Facing away from a
// power sled (prop kind 'sled', type power_sled, style drag, turned round with rotY 180 so the sled sits behind), holding
// the strap handle bar behind the hips with long arms, palms back, and walking forward with a slight forward lean, driving
// through the whole foot; the straps run back and down to the sled's ring and the sled follows the hands along the floor.
// Bilateral. Family build/families/b8-05.js (sledDragForward, gear-g3lower sledTrack).
const B = require('./families/b8-05');
B.meta({
  id: 'power-sled-drag', name: 'Power Sled Drag', base: 'power-sled-rear-drag',
  camera: Object.assign({}, require('./meta/power-sled-rear-drag.json').camera, { default: 'side' }), // side on: the sled behind the athlete stays in view
  url: '',
  aliases: ['Forward sled drag', 'Sled pull walking forward', 'Strap sled drag'], bodyPart: 'Weightlifting',
  muscles: { target: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l', 'hip_flexors_r', 'hip_flexors_l'], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l', 'lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'spinal_extensors_r', 'spinal_extensors_l'] },
  set: { 'exercise.equipment': ['Power sled (plate-loaded)', 'Drag straps with a handle bar'] },
  cues: ['Stand facing away from the sled holding the strap handle behind the hips, arms long, palms back; step forward until the straps are taut and lean slightly forward.', 'Walk forward with steady steps, driving through the whole foot and pushing the ground back; arms stay long, chest proud, trunk braced.', 'Stop with the feet together, straps still taut.'],
  mistakes: [['Bending the arms to pull', 'Keep the arms long; the legs move the sled.'], ['Rounding the back', 'Chest up, trunk braced, slight lean from the ankles.'], ['Overstriding', 'Take steady, medium steps under the hips.'], ['Letting the straps go slack', 'Keep constant tension from the first step.']],
  kin: [['Step length', 'Medium steps landing under or just ahead of the hips (common coaching)'], ['Cadence', 'Steady, about 1.5 steps per second (common coaching)'], ['Body lean', 'Slight forward lean, arms long behind the hips on the straps (common coaching)'], ['Sled', 'The sled slides on its runners, pulled through the straps (machine design)']],
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.6, to: 4.2, label: 'Hips travel forward' }],
});
B.sledDragForward('power-sled-drag', { step: 40, period: 0.62, pitch: -12, knee: 22, back: 30, handY: 96, out: -6 });
