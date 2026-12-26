// Box Single Leg Assisted Pull-up:
// a pull-up bar with a high box underneath. Overhand grip a little wider than the shoulders, only the
// right foot on the box, the left leg bent and hanging free behind; at the bottom the arms are straight and the right knee
// bent. Pull up with the arms while the one leg pushes only as much as needed, until the chin is over the bar, then lower
// slowly. Built by b8-54 boxPull (opt single: hands planted on the bar, right foot planted on the box, left leg FK).
// Authored with the right foot on the box; the player mirrors.
const M = require('./families/b8-54');
const meta = M.meta({
  id: 'box-single-leg-assisted-pull-up', name: 'Box Single Leg Assisted Pull-up', url: '', side: 'right', laterality: 'Bilateral arms, one-leg assist (switch legs)',
  aliases: ['One-leg box-assisted pull-up', 'Single-leg assisted pull-up', 'Box pull-up, one foot'], bodyPart: 'Back', secondary: ['Upper Arms (biceps)', 'Thighs'], equipment: ['Pull-up bar', 'Plyo box'],
  difficulty: 'Intermediate', mechanics: 'Compound (vertical pull with one-leg assistance)', camera: 'threeQuarter',
  muscles: { target: ['lats*', 'biceps*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*', 'quads_r', 'glute_max_r'], stabilizer: ['core', 'infraspinatus*', 'calves_r', 'hip_flexors_l'] },
  notes: { lats: 'Pull the upper arms down toward the trunk (Youdas 2010).', biceps: 'Bend the elbows.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the bar.', quads_r: 'The one leg pushes just enough to help.', glute_max_r: 'Extends the hip as the leg helps.', hip_flexors_l: 'Hold the free leg off the box.' },
  breathing: ['Breathe out as you pull up, breathe in as you lower.', 'About 1.3 s up, 0.4 s hold, 2 s down'],
  rx: ['3', '6-10', '1-0.4-2-0.5', '2-3 times a week', 'Use the leg less each week, then a full pull-up'],
  phases: [
    ['setup', 'Hang on the box', 0, 0.8, 'natural', 0.2, 'Overhand grip a little wider than the shoulders, right foot on the box with the knee bent, left leg bent behind, arms straight.'],
    ['pull', 'Pull up', 0.8, 2.1, 'exhale', 1, 'Pull the elbows down to the ribs, pushing lightly through the right foot, until the chin is over the bar.'],
    ['top', 'Top', 2.1, 2.5, 'hold', 0.9, 'Chin over the bar, chest up, shoulders down.'],
    ['lower', 'Lower slowly', 2.5, 4.5, 'inhale', 0.45, 'Lower under control back to straight arms.'],
    ['reset', 'Reset', 4.5, 5.0, 'natural', 0.2, 'Arms straight; repeat.'],
  ],
  mistakes: [['Doing it all with the leg', 'Let the arms lead; the leg only helps.'], ['Twisting toward the standing leg', 'Keep the hips and shoulders square to the bar.'], ['Shrugging at the top', 'Shoulders down, away from the ears.'], ['Dropping into the bottom', 'Lower slowly to straight arms.'], ['Box too far forward', 'Keep the box under the bar so the body moves straight up.']],
  kin: [['Elbow flexion', 'Straight at the bottom, about 130-140 degrees at the top (Youdas 2010)', ['youdas2010']], ['Knee flexion', 'Standing knee bent at the bottom; it straightens as it helps (clinical opinion)', []], ['Chin height', 'Chin over the bar at the top (standard technique)', []], ['Set-up', 'Box under the bar, high enough that the arms are straight with the knees bent (clinical opinion)', []], ['Tempo', 'About 1.3 s up, 2 s down (clinical opinion)', []]],
  sources: ['youdas2010'],
  safety: { cautions: ['Use a stable box that cannot tip or slide.', 'Shoulder pain at the bottom: do not hang fully relaxed.'], regressions: ['Box-assisted pull-up with both feet.', 'Ring or bar rows.'], progressions: ['Slower lowering.', 'Full pull-up.'] },
  planted: ['arm_r', 'arm_l', 'leg_r'], still: [], measure: 'rootTravel',
});
module.exports = { ex: M.boxPull(meta, { barH: 212, boxH: 67, footX: 14, single: true }) };
