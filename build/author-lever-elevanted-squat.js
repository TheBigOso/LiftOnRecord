// Machine Elevanted Squat:
// the heels stand on a low block, the machine's shoulder yoke (the lever's end, with handles where the
// hands are) rests on the upper traps and the lever pivots behind the athlete. Squat to full depth with the trunk upright
// (the heel lift lets the knees travel forward), then stand. The body motion is the authored barbell elevated-heel squat,
// resampled densely; the yoke follows the bar position across the back, the pivot is fitted to the bar path and each
// key's root is shifted fore-aft over the planted feet so the yoke stays on its arc. Bilateral. Family gear-g3lower.js
// leverFromBase (as author-lever-full-squat.js).
const B7 = require('./families/b7-03');
const ID = 'lever-elevanted-squat';
B7.meta({
  id: ID, name: 'Machine Elevanted Squat', url: B7.gv(ID, 16536), aliases: ['Lever elevated-heel squat', 'Heels-elevated lever squat', 'Plate-loaded squat machine, heels raised'],
  bodyPart: 'Thighs (quadriceps, glutes)', secondary: ['Hips', 'Lower back'], equipment: ['Lever (plate-loaded squat machine)', 'Heel block (plates or wedge)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle extension)', laterality: 'Bilateral, symmetric',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'obliques*', 'glute_med*', 'upper_traps*', 'forearm_flexors*'] },
  notes: { quads: 'Extend the knees; the heel lift lets the knees travel further forward, so the quads do more.', glute_max: 'Extends the hips out of the bottom.', adductors: 'Adductor magnus helps extend the hips.', hamstrings: 'Help extend the hips.', calves: 'Steady the ankles on the block.', core: 'Braces the trunk under the yoke.', spinal_extensors: 'Hold the back flat.', obliques: 'Brace the trunk.', glute_med: 'Keep the knees in line with the toes.', upper_traps: 'Carry the yoke pads.', forearm_flexors: 'Hold the handles.' },
  breathing: ['Breathe in and brace at the top, hold down and through the bottom, breathe out as you stand.', 'About 2 s down, 1.2 s up'],
  rx: ['3-4', '6-12', '2 s down, brief pause, 1-1.5 s up', '1-2 times a week', 'Add plates; then a pause at the bottom'],
  phases: [['setup', 'Stand tall under the yoke', 0, 0.8, 'inhale', 0.2, 'Heels on the block, feet hip width, yoke pads on the upper back, hands on the handles; brace.'],
    ['lower', 'Squat down', 0.8, 2.8, 'hold', 0.7, 'Sit straight down, knees forward over the toes, trunk upright.'],
    ['bottom', 'Bottom: hips below the knees', 2.8, 3.2, 'hold', 0.9, 'Reach full depth with the heels on the block and the back flat.'],
    ['rise', 'Drive up', 3.2, 4.4, 'exhale', 1, 'Drive up through the whole foot, knees in line with the toes.'],
    ['reset', 'Stand, reset', 4.4, 6, 'natural', 0.2, 'Stand tall and re-brace.']],
  mistakes: [['Heels lifting off the block', 'Keep the whole foot planted on the block.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Rounding the low back at the bottom', 'Stop where the back stays flat.'], ['Rising hips first', 'Drive the chest and hips up together.']],
  kin: [['Heel block', 'A heel lift reduces the ankle dorsiflexion needed and lets the trunk stay more upright (Straub 2024)', ['straub2024']], ['Stance width', 'About hip width with the toes nearly straight (Lorenzetti 2018)', ['lorenzetti2018']],
    ['Knee flexion', 'Full depth, about 120 degrees or more (Straub 2024)', ['straub2024']], ['Hip flexion', 'Less hip flexion for the same depth than with the heels flat (Straub 2024)', ['straub2024']],
    ['Trunk inclination', 'More upright than a flat-footed squat (Larsen 2021)', ['larsen2021']], ['Yoke and lever', 'The yoke swings on the lever arc; the machine sets the path (machine design)'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
  sources: ['straub2024', 'lorenzetti2018', 'larsen2021'],
  safety: { cautions: ['Set the machine stops before loading.', 'Knee pain: shorten the range or lower the heel block.'], modify: ['Shallower depth.', 'Lower heel block.'], regressions: ['Lever full squat.', 'Bodyweight squat with heels raised.'], progressions: ['More load.', 'Pause squats.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion', cameraOver: {},
  extra: (m) => { m.checks.measure.min = 115; m.checks.measure.max = 135; },
});
const G = require('./families/gear-g3lower');
G.leverFromBase(ID, 'barbell-elevated-heel-squat', {
  type: 'calf_raise', follow: { grip: 'bar' }, fit: { x: [-160, -60], y: [-130, -50] },
  params: { armZ: 54, endKind: 'handles', endSize: [12, 1.8], handleZ: 40, pads: [], range: [-60, 60], plateAt: 0.35 },
  skipClear: /^(hand|thumb|forearm)_|^traps_|^neck$|^chest$/,
  edit: (ex, { piv, M, rep }) => { const k = ex.exercise.kinematics.find((x) => x.measure === 'Yoke and lever'); k.setup = `Yoke on the upper traps; lever pivot ${Math.round(piv[0] - M.P.end[0])} cm ahead of and ${Math.round(M.P.end[1] - piv[1])} cm below it`; k.peak = `Lever swings ${Math.round(rep.arms.arm.range[1] - rep.arms.arm.range[0])}° through the squat`; },
});
