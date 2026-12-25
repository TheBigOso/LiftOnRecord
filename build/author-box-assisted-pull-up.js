// Box Assisted Pull-up:
// a pull-up bar with a high box underneath. Overhand grip a little wider than the shoulders, both feet on the
// box; at the bottom the arms are straight and the knees bent. Pull up with the arms while the legs push only as much as
// needed, until the chin is over the bar, then lower slowly back to straight arms. Built by b8-54 boxPull (hands planted
// on the bar, feet planted on the box, root solved per key). Bilateral.
const M = require('./families/b8-54');
const meta = M.meta({
  id: 'box-assisted-pull-up', name: 'Box Assisted Pull-up', url: '',
  aliases: ['Foot-assisted pull-up on a box', 'Box pull-up', 'Leg-assisted pull-up'], bodyPart: 'Back', secondary: ['Upper Arms (biceps)', 'Thighs'], equipment: ['Pull-up bar', 'Plyo box'],
  difficulty: 'Beginner', mechanics: 'Compound (vertical pull with leg assistance)', camera: 'threeQuarter',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*', 'quads*', 'glute_max*'], stabilizer: ['core', 'infraspinatus*', 'calves*'] },
  notes: { lats: 'Pull the upper arms down toward the trunk (Youdas 2010).', biceps: 'Bend the elbows.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the bar.', quads: 'Push through the feet just enough to help.', glute_max: 'Extends the hips as the legs help.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.3 s up, 0.4 s hold, 2 s down'],
  rx: ['3', '6-10', '1-0.4-2-0.5', '2-3 times a week', 'Use the legs less each week, then one foot, then a full pull-up'],
  phases: [
    ['setup', 'Hang on the box', 0, 0.8, 'natural', 0.2, 'Overhand grip a little wider than the shoulders, both feet on the box, knees bent, arms straight.'],
    ['pull', 'Pull up', 0.8, 2.1, 'exhale', 1, 'Pull the elbows down to the ribs, pushing lightly through the feet, until the chin is over the bar.'],
    ['top', 'Top', 2.1, 2.5, 'hold', 0.9, 'Chin over the bar, chest up, shoulders down.'],
    ['lower', 'Lower slowly', 2.5, 4.5, 'inhale', 0.45, 'Lower under control back to straight arms.'],
    ['reset', 'Reset', 4.5, 5.0, 'natural', 0.2, 'Arms straight; repeat.'],
  ],
  mistakes: [['Doing it all with the legs', 'Let the arms lead; the legs only help.'], ['Shrugging at the top', 'Shoulders down, away from the ears.'], ['Dropping into the bottom', 'Lower slowly to straight arms.'], ['Box too far forward', 'Keep the box under the bar so the body moves straight up.']],
  kin: [['Elbow flexion', 'Straight at the bottom, about 130-140 degrees at the top (Youdas 2010)', ['youdas2010']], ['Knee flexion', 'Bent at the bottom; the legs straighten as they help (clinical opinion)', []], ['Chin height', 'Chin over the bar at the top (standard technique)', []], ['Set-up', 'Box under the bar, high enough that the arms are straight with the knees bent (clinical opinion)', []], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)', []]],
  sources: ['youdas2010'],
  safety: { cautions: ['Use a stable box that cannot tip or slide.', 'Shoulder pain at the bottom: do not hang fully relaxed.'], regressions: ['Ring or bar rows.', 'Higher box (more leg help).'], progressions: ['Single-leg box-assisted pull-up.', 'Full pull-up.'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], still: [], measure: 'rootTravel',
});
module.exports = { ex: M.boxPull(meta, { barH: 212, boxH: 67, footX: 14 }) };
