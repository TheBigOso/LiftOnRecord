// Machine T-bar Romanian Deadlift: standing facing
// a plate-loaded T-bar lever (prop kind 'lever_machine', type seated_row re-fitted: one arm from a floor pivot in front of
// the athlete rising to a cross handle with two neutral grips beside the thighs, plates on a horn part-way along the arm),
// feet about hip width (planted leg contacts). The body motion is the authored dumbbell Romanian deadlift (hips back,
// soft knees, flat back, hands sliding down the thighs to below the knees and back up), resampled densely; the hands that
// held the dumbbells now hold the lever's handles, and the lever follows the hands' midpoint. The pivot is fitted so the
// handles' arc best matches the free hand path, and each key's root is shifted (a few cm at most) so the handles stay
// exactly on their arc. Bilateral. Family gear-g3lower.js leverFromBase (as author-lever-standing-single-leg-calf-raise.js).
const G = require('./families/gear-g3lower');
const K = require('./families/b7-06');
const { r1 } = require('./lib');

const ID = 'lever-t-bar-romanian-deadlift';
K.writeMeta({
  id: ID, name: 'Machine T-bar Romanian Deadlift', url: '', noCable: true,
  aliases: ['T-bar machine Romanian deadlift', 'Plate-loaded lever RDL', 'Landmine-style T-bar RDL'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Lower back', 'Forearms (grip)'], equipment: ['Plate-loaded T-bar lever', 'Weight plates'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip hinge)', plane: 'Sagittal', camera: 'side',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['core', 'forearm_flexors*', 'lats*', 'rhomboids_midtrap*', 'quads*'], lengthened: ['hamstrings*', 'glute_max*'] },
  notes: { hamstrings: 'Prime movers: lengthen as the hips go back and pull the hips through on the way up (Lee et al. 2018).', glute_max: 'Extends the hips to stand tall (Lee et al. 2018).', spinal_extensors: 'Hold the back flat through the hinge.', adductors: 'Adductor magnus helps extend the hips.', core: 'Braces the trunk.', forearm_flexors: 'Grip the handles.', lats: 'Keep the handles close to the legs.', rhomboids_midtrap: 'Keep the shoulder blades set.', quads: 'Hold the soft knee bend.' },
  breathing: ['Breathe in and brace at the top, lower, breathe out as you stand.', 'About 2.2 s down, short pause, 1.3 s up'],
  rx: ['3', '8-12', '2.2-0.3-1.3-0.8 (down-pause-up-hold, seconds)', '1-2 times a week', 'Add reps, then plates'],
  phases: [
    ['setup', 'Stand tall', 0.8, 'Stand facing the T-bar, feet about hip width, a handle in each hand beside the thighs, chest up, knees soft.'],
    ['lower', 'Hips back', 2.2, 'Push the hips back with a flat back, letting the handles slide down the thighs to just below the knees.'],
    ['bottom', 'Hamstring stretch', 0.3, 'Pause briefly with the hamstrings stretched; back flat.'],
    ['rise', 'Drive the hips through', 1.3, 'Breathe out and drive the hips forward to stand tall.'],
    ['reset', 'Stand tall', 1.4, 'Stand tall without leaning back, then repeat.'],
  ],
  breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], efforts: [0.2, 0.7, 0.9, 1, 0.2],
  mistakes: [['Rounding the back', 'Keep the chest up and the back flat; shorten the range.'], ['Squatting the load down', 'Keep the shins near vertical; push the hips back.'], ['Leaning back at the top', 'Finish tall with the glutes, ribs down.'], ['Handles drifting away from the legs', 'Keep the hands close to the thighs.']],
  kin: [['Hip flexion', 'About 80-100 degrees at the bottom (clinical opinion)', ['lee2018']], ['Knee flexion', 'Soft, about 15-25 degrees (clinical opinion)'], ['Lumbar motion', 'Neutral, flat back (clinical opinion)', ['mcgill1998']], ['Lever', 'Handles ride an arc about the floor pivot in front (machine design)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['lee2018', 'mcgill1998'],
  safety: { cautions: ['Plate load is user-chosen: start light and keep the back flat.', 'Low-back pain: reduce the range or the load.', 'Set the lever on its stop between sets.'], modify: ['Shorter range (to the knees).'], regressions: ['Fewer plates.', 'Dumbbell Romanian deadlift.'], progressions: ['Heavier plates.', 'Pause 1 s at the bottom.'] },
  measure: ['hipFlexion', 80, 110],
});
G.leverFromBase(ID, 'dumbbell-romanian-deadlift', {
  type: 'seated_row', follow: { grip: 'handle' }, fit: { x: [60, 160], y: [-75, -60] },
  params: { arms: 'single', armZ: 0, endKind: 'handles', endSize: [14, 1.8], endRot: [0, 90, 0], handleZ: 21, seat: null, back: null, pads: [], load: 'plates', stack: null, plateAt: 0.55, range: [-60, 60] },
  skipClear: /^(hand|thumb|forearm)_/,
  edit: (ex, { rep, piv, M }) => { const k = ex.exercise.kinematics.find((x) => x.measure === 'Lever'); const T0 = M.P.end; k.setup = `Pivot ${r1(piv[0] - T0[0])} cm ahead of and ${r1(T0[1] - piv[1])} cm below the handles`; k.peak = `Lever swings ${r1(rep.arms.arm.range[1] - rep.arms.arm.range[0])}°; handles within ${rep.arms.arm.offArc} cm of their arc`; },
});
