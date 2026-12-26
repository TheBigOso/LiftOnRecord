// Glute Ham Twist: twisting
// back extension on a glute-ham developer set up as a horizontal back-extension bench: soles on the foot plate (planted),
// hips just past the pad, legs horizontal, arms crossed on the chest. The trunk hinges down over the pad, then rises and
// turns the chest about 30 degrees to the right as it comes level with the legs; the next rep turns to the left. Pelvis
// square on the pad. Bilateral (both twists in one loop). Built by families/b8-62 hyperXAngle (b7-27 hyper45x with the
// bench angle set to 90: legs horizontal; g3-benches body and pad fit).
const F = require('./families/b7-22');
const C = require('./families/b8-62');

const ID = 'glute-ham-twist';
const meta = F.meta({
  id: ID, name: 'Glute Ham Twist', url: '',
  aliases: ['GHD twist', 'Glute-ham developer twisting back extension', 'Horizontal twisting hyperextension'], bodyPart: 'Waist (obliques, lower back)', secondary: ['Lower back (erectors)', 'Glutes', 'Hamstrings'],
  equipment: ['Glute-ham developer (horizontal back-extension set-up)', 'Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (hip and spine extension with trunk rotation)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: [...F.both('obliques', 'spinal_extensors')], synergist: F.both('glute_max', 'hamstrings'), stabilizer: ['core', ...F.both('calves', 'rhomboids_midtrap')], lengthened: [] },
  notes: F.notes2({ obliques: 'Turn the trunk to each side at the top (Konrad 2001).', spinal_extensors: 'Lift the trunk against gravity from the horizontal (Konrad 2001).', glute_max: 'Extend the hips (clinical opinion).', hamstrings: 'Extend the hips and hold the legs on the pad (clinical opinion).', core: 'Controls the twist (clinical opinion).', calves: 'Press the feet into the foot plate (clinical opinion).', rhomboids_midtrap: 'Hold the shoulders back with the arms crossed (clinical opinion).' }),
  breathing: { pattern: 'Breathe in as you lower, breathe out as you rise and turn.', cadence: 'About 1.8 s down, 1.6 s up per rep' },
  rx: { sets: '2-3', reps: '6-10 per side', tempo: '2-0-2-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Hold a light plate on the chest' },
  phases: [
    { id: 'setup', label: 'Body level', end: 0.6, cue: 'Hips just past the pad, feet on the plate, body level, arms crossed.', w: 0.4 },
    { id: 'lower', label: 'Lower', end: 2.4, breath: 'inhale', cue: 'Hinge down over the pad with a long spine.', w: 0.6 },
    { id: 'bottom', label: 'Bottom', end: 2.7, cue: 'Brief pause.', w: 0.6 },
    { id: 'raiseR', label: 'Rise and turn right', end: 4.3, breath: 'exhale', cue: 'Rise to level and turn the chest to the right.', w: 1 },
    { id: 'lower2', label: 'Lower', end: 6.1, breath: 'inhale', cue: 'Turn back to the middle as you lower.', w: 0.6 },
    { id: 'bottom2', label: 'Bottom', end: 6.4, cue: 'Brief pause.', w: 0.6 },
    { id: 'raiseL', label: 'Rise and turn left', end: 8.0, breath: 'exhale', cue: 'Rise and turn to the left.', w: 1 },
    { id: 'top', label: 'Level', end: 8.6, cue: 'Back to the middle, body level.', w: 0.4 },
  ],
  mistakes: [['Arching above level', 'Stop with the body in line with the legs.'], ['Twisting from the hips', 'Keep the pelvis square on the pad; turn the chest.'], ['Jerking up', 'Rise smoothly.'], ['Rounding hard at the bottom', 'Hinge with a long spine.']],
  kin: [['Hip flexion', 'Level to about 70 degrees at the bottom (clinical opinion)', []], ['Trunk rotation', 'About 30 degrees each way at the top (clinical opinion)', []], ['Trunk to the leg line', 'In line at the top (clinical opinion)', []], ['Hip pad', 'Hips just past the pad (clinical opinion)', []], ['Arms', 'Crossed on the chest (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: skip the twist and keep the range small (clinical opinion).', 'Set the pad so the hips, not the belly, are past it.'], modify: ['Smaller twist.'], regressions: ['45 degrees twisting hyperextension.', 'Prone back extension on the floor.'], progressions: ['Plate held on the chest.'] },
  act: F.act2({ obliques: [0.15, 0.6], spinal_extensors: [0.3, 0.75], glute_max: [0.15, 0.5], hamstrings: [0.15, 0.45], core: [0.15, 0.35], calves: [0.1, 0.2], rhomboids_midtrap: [0.1, 0.2] }),
  cite: ['konrad2001'],
  guides: [{ id: 'chest', kind: 'path', joint: 'neck_c7', from: 2.7, to: 4.3, label: 'Rise and turn' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: [] },
});
module.exports = { ex: C.hyperXAngle(meta, { angle: 90, twist: 30, hmax: 70 }) };
