// Prone Cervical Extension Isometric Hold:
// lying face down on a mat, arms along the sides with the palms up, the forehead resting on a folded towel. Keeping the
// chin gently tucked and the eyes on the floor, lift the head off the towel by extending the neck (split between the C7
// and C1 channels), hold the lifted position still for 5 s, lower. Only the head moves. A neck-extensor strengthening exercise. Built with b8-57
// proneNeck (g3attach proneLie).
const B = require('./families/b8-57');
const meta = B.bm({
  id: 'prone-cervical-extension-isometric-hold', name: 'Prone Cervical Extension Isometric Hold', url: '',
  aliases: ['Prone neck extension hold', 'Isometric prone head lift', 'Face-down neck extensor hold'], bodyPart: 'Neck', secondary: ['Upper back'],
  mechanics: 'Isolation (isometric cervical extension)', camera: 'side', side: 'bilateral', sources: [],
  muscles: { target: ['upper_traps*'], synergist: ['spinal_extensors*'], stabilizer: ['rhomboids_midtrap*', 'core'] },
  notes: { 'upper_traps*': 'Stands in for the neck extensors (splenius, semispinalis) that lift the head; the rig has no separate neck muscles (clinical opinion).', 'spinal_extensors*': 'Upper fibres help extend the neck (clinical opinion).', 'rhomboids_midtrap*': 'Keep the shoulder blades set (clinical opinion).', core: 'Keeps the trunk still on the mat (clinical opinion).' },
  breathing: ['Exhale as the head lifts, breathe normally through the hold, inhale as it lowers.', 'About 1 s up, 5 s hold, 1.2 s down'],
  rx: ['2-3', '5-10 holds', '5-10 s holds', '3-5 times a week', 'Build to 10 s holds, then add more repetitions'],
  phases: [['setup', 'Lie face down', 0, 0.8, 'natural', 0.1, 'Lie face down, arms by your sides with the palms up, forehead on a folded towel.'],
    ['lift', 'Lift the head', 0.8, 1.8, 'exhale', 1, 'Keep the chin gently tucked and lift the head a few centimetres, eyes on the floor.'],
    ['hold', 'Hold', 1.8, 6.8, 'natural', 1, 'Hold the head still for 5 s and keep breathing; shoulders relaxed.'],
    ['lower', 'Lower', 6.8, 8.0, 'inhale', 0.3, 'Lower the forehead back to the towel.'],
    ['reset', 'Rest', 8.0, 8.7, 'natural', 0.1, 'Relax, then repeat.']],
  mistakes: [['Cranking the head back to look forward', 'Keep the eyes on the floor and the chin gently tucked.'], ['Shrugging the shoulders', 'Let the shoulders relax down toward the hips.'], ['Holding the breath', 'Breathe normally through the hold.']],
  kin: [['Neck extension', 'Small range, about 20 to 30 degrees, held still (clinical opinion)'], ['Head lift', 'Forehead a few centimetres off the towel (clinical opinion)'], ['Trunk', 'Still (clinical opinion)']],
  safety: { cautions: ['Neck pain, dizziness, headache or arm symptoms: stop and get advice.', 'Recent neck injury or surgery: only with clinical guidance.'], modify: ['Smaller lift.'], regressions: ['Prone cervical extension (short holds).'], progressions: ['Longer holds.', 'Prone cervical extension with repetitions.'] },
  still: ['pelvis', 'spine_t6'],
});
B.proneNeckRun(meta, [['rest', 0], ['rest', 0.8], ['e25', 1.05], ['e50', 1.3], ['e75', 1.55], ['top', 1.8], ['topH', 2.4], ['top', 6.8], ['e75', 7.1], ['e50', 7.4], ['e25', 7.7], ['rest', 8.0], ['rest', 8.7]]);
