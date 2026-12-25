// Dumbbell Lying Supination: lying
// on the left side on a mat, hips and knees bent and stacked, the left hand under the head. The right upper arm rests
// along the side of the trunk, elbow bent 90 degrees, forearm pointing forward just above horizontal. The right hand holds
// a light dumbbell near one end, with the long, loaded end on the thumb side hanging down below the hand (palm toward
// the feet, thumb down). Turning the thumb back and up (supination) lifts the loaded end up past horizontal;
// pause; lower slowly. Only the forearm turns. Authored on the right. Family b8-47.js lyingRotation (b6-06 sideLie and
// rotKeys, as in the side-lying external rotation).
const X = require('./families/b8-47');
const meta = X.derive({
  base: 'dumbbell-external-rotation', id: 'dumbbell-lying-supination', name: 'Dumbbell Lying Supination', url: '',
  aliases: ['Side-lying dumbbell supination', 'Lying forearm supination', 'Dumbbell supination, side lying', 'Lying supinator lift'],
  bodyPart: 'Forearms (supinators)', secondaryBodyParts: ['Biceps', 'Wrist extensors'], equipment: ['Dumbbell (held off-centre)', 'Exercise mat'], mechanics: 'Isolation (forearm supination)', plane: 'Transverse', difficulty: 'Beginner',
  breathing: { pattern: 'Exhale as the loaded end rises, inhale as it lowers.', cadence: 'About 1.6 s up, 0.5 s hold, 2.2 s down' },
  muscles: { target: ['forearm_extensors_r', 'biceps_r'], synergist: [], stabilizer: ['forearm_flexors_r', 'infraspinatus_r', 'obliques_r', 'core'] },
  act: { forearm_extensors_r: [0.12, 0.6], biceps_r: [0.08, 0.42], forearm_flexors_r: [0.15, 0.3], infraspinatus_r: [0.06, 0.14] },
  notes: { forearm_extensors_r: 'The supinator muscle (grouped with the extensors here) turns the palm up and lifts the loaded end (clinical opinion; Szymanski 2004 for forearm training).', biceps_r: 'A strong supinator with the elbow bent 90 degrees (clinical opinion).', forearm_flexors_r: 'Grip the dumbbell.', infraspinatus_r: 'Holds the upper arm steady against the side (clinical opinion).', obliques_r: 'Keep the body stacked on its side.', core: 'Keeps the trunk still.' },
  phases: [['setup', 'Loaded end down', 0.6, 'natural', 'Lie on your left side, head on the left hand, right upper arm against your side, elbow bent 90 degrees, forearm forward. Hold the dumbbell near one end with the long, loaded end below the thumb, palm toward your feet.', 0.15],
    ['rotate', 'Turn the thumb up', 1.6, 'exhale', 'Breathe out and turn the thumb back and up so the loaded end rises; keep the elbow against your side.', 1],
    ['top', 'Hold', 0.5, 'hold', 'Hold with the loaded end up, palm turned up toward the ceiling.', 1],
    ['lower', 'Lower slowly', 2.2, 'inhale', 'Breathe in and let the forearm turn back slowly until the loaded end hangs down again.', 0.3],
    ['reset', 'Reset', 0.4, 'natural', 'Relax for a moment; repeat, then switch sides.', 0.15]],
  mistakes: [['Lifting the elbow away from the side', 'Keep the upper arm resting on the ribs; only the forearm turns.'], ['Bending the wrist to help', 'Keep the wrist straight and turn the whole forearm.'], ['Holding the dumbbell too far off-centre at first', 'Start with the hand nearer the middle and slide it toward the end as you get stronger.'], ['Dropping the weight on the way down', 'Lower slowly, taking about 2 s.']],
  kin: { 'Forearm rotation': { norm: 'From palm toward the feet (pronated) to palm facing up and back, about 100-120 degrees of rotation; full forearm rotation is about 150-170 degrees (Ryu 1991 for functional ranges; clinical opinion).', sources: ['ryu1991', 'szymanski2004'] } },
  dropKin: ['External rotation'], sources: ['ryu1991', 'szymanski2004'],
  prescription: { reps: '12-20 per side', tempo: '2.2-0.5-1.6-0 (down-hold-up-pause, seconds)', load: 'Light dumbbell held toward one end (or a hammer); slide the grip toward the end to make it harder', progression: 'Grip farther from the loaded end, then a heavier dumbbell' },
  safety: { cautions: ['Use a light load; stop if the elbow or wrist hurts.'], modify: ['Wrist discomfort: smaller range, grip nearer the middle.'], regressions: ['Grip the handle in the middle.', 'Seated forearm-on-thigh supination.'], progressions: ['Grip nearer the far end.', 'Longer hold at the top.'] },
  guides: [{ id: 'wristTurn', kind: 'rotationArc', joint: 'wrist_r', radius: 12, normBand: [100, 120], label: 'Thumb turns up, loaded end rises' }],
  checks: { stillJoints: ['pelvis', 'elbow_r', 'wrist_r'], plantedContacts: [] },
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: -130, pitch: 22, label: '3/4' }, front: { yaw: -90, pitch: 12, label: 'Front' }, side: { yaw: 180, pitch: 10, label: 'Side' }, back: { yaw: 50, pitch: 18, label: 'Back' }, top: { yaw: -110, pitch: 70, label: 'Top' } } },
  replace: [[/dumbbell external rotation/gi, 'lying supination']],
});
X.lyingRotation(meta, { from: 175, to: +(process.env.TO ?? 70), end: 'thumb', label: 'Dumbbell Lying Supination',
  rowText: ['Forearm rotation', (a) => `Palm toward the feet, thumb down (${a}° past the supinated grip); loaded end hanging below the thumb`, (b, arc) => `Palm turned up and back, loaded end up (${arc}° of rotation)`] });
