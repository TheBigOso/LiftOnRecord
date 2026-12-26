// Prone Cervical Extension:
// lying face down on a mat, arms along the sides with the palms up, the forehead resting on a folded towel. Keeping the
// chin gently tucked and the eyes on the floor, lift the head off the towel by extending the neck (split between the C7
// and C1 channels), hold briefly, lower. Only the head moves. A neck-extensor strengthening exercise. Built with b8-57
// proneNeck (g3attach proneLie).
const B = require('./families/b8-57');
const meta = B.bm({
  id: 'prone-cervical-extension', name: 'Prone Cervical Extension', url: '',
  aliases: ['Prone neck extension', 'Prone head lift', 'Face-down neck extension'], bodyPart: 'Neck', secondary: ['Upper back'],
  mechanics: 'Isolation (cervical extension)', camera: 'side', side: 'bilateral', sources: [],
  muscles: { target: ['upper_traps*'], synergist: ['spinal_extensors*'], stabilizer: ['rhomboids_midtrap*', 'core'] },
  notes: { 'upper_traps*': 'Stands in for the neck extensors (splenius, semispinalis) that lift the head; the rig has no separate neck muscles (clinical opinion).', 'spinal_extensors*': 'Upper fibres help extend the neck (clinical opinion).', 'rhomboids_midtrap*': 'Keep the shoulder blades set (clinical opinion).', core: 'Keeps the trunk still on the mat (clinical opinion).' },
  breathing: ['Exhale as the head lifts, inhale as it lowers.', 'About 1 s up, 0.5 s hold, 1.2 s down'],
  rx: ['2-3', '10-15', '1-0.5-1 (up, hold, down)', '3-5 times a week', 'Longer holds, then the isometric hold version'],
  phases: [['setup', 'Lie face down', 0, 0.8, 'natural', 0.1, 'Lie face down, arms by your sides with the palms up, forehead on a folded towel.'],
    ['lift', 'Lift the head', 0.8, 1.8, 'exhale', 1, 'Keep the chin gently tucked and lift the head a few centimetres, eyes on the floor.'],
    ['hold', 'Hold', 1.8, 2.3, 'hold', 1, 'Hold; shoulders relaxed.'],
    ['lower', 'Lower', 2.3, 3.5, 'inhale', 0.3, 'Lower the forehead back to the towel.'],
    ['reset', 'Rest', 3.5, 4.2, 'natural', 0.1, 'Relax, then repeat.']],
  mistakes: [['Cranking the head back to look forward', 'Keep the eyes on the floor and the chin gently tucked.'], ['Shrugging the shoulders', 'Let the shoulders relax down toward the hips.'], ['Lifting the chest too', 'Only the head moves; the chest stays on the mat.']],
  kin: [['Neck extension', 'Small range, about 20 to 30 degrees (clinical opinion)'], ['Head lift', 'Forehead a few centimetres off the towel (clinical opinion)'], ['Trunk', 'Still (clinical opinion)']],
  safety: { cautions: ['Neck pain, dizziness, headache or arm symptoms: stop and get advice.', 'Recent neck injury or surgery: only with clinical guidance.'], modify: ['Smaller lift.'], regressions: ['Chin tucks lying on the back.'], progressions: ['Prone cervical extension isometric hold.'] },
  still: ['pelvis', 'spine_t6'],
});
B.proneNeckRun(meta, [['rest', 0], ['rest', 0.8], ['e25', 1.05], ['e50', 1.3], ['e75', 1.55], ['top', 1.8], ['topH', 2.05], ['top', 2.3], ['e75', 2.6], ['e50', 2.9], ['e25', 3.2], ['rest', 3.5], ['rest', 4.2]]);
