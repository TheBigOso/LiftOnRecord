// Dumbbell Sumo Squat (back on stability ball wall):
// the ball wall squat of author-dumbbell-squat-back-on-stability-ball-wall.js with a wide stance (ankle
// centres about 56 cm, toes out 30 degrees) and one dumbbell hanging upright between the legs, its top plate squeezed
// between the palms (b4-squats2.js sumoArms, as author-dumbbell-sumo-squat.js). Knees push out over the toes as the ball
// rolls down the wall to thighs about level. Feet planted. Bilateral.
const make = require('./author-dumbbell-squat-back-on-stability-ball-wall');
make({
  id: 'dumbbell-sumo-squat-back-on-stability-ball-wall', name: 'Dumbbell Sumo Squat (back on stability ball wall)', aliases: ['Stability ball wall sumo squat with a dumbbell', 'Swiss ball plie squat', 'Ball wall sumo squat'],
  ref: ['', '', 'Dumbbell Sumo Squat (back on stability ball wall)', false],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (glutes)'], equipment: ['Dumbbell', 'Stability ball (65 cm)', 'Wall'], difficulty: 'Beginner', mechanics: 'Compound (knee and hip)', plane: 'Sagittal',
  muscles: { target: ['quads*', 'adductors*'], synergist: ['glute_max*'], stabilizer: ['glute_med*', 'calves*', 'core', 'forearm_flexors*', 'upper_traps*'], lengthened: [] },
  notes: { quads: 'Main knee extensors through the squat.', adductors: 'The wide, toes-out stance loads the inner thighs as the hips extend.', glute_max: 'Extend the hips out of the bottom.', glute_med: 'Keep the knees pushed out over the toes.' },
  breathing: ['Breathe in on the way down, out on the way up.', 'About 2 s down, 0.5 s pause, 1.3 s up'],
  rx: ['2-4', '10-15', '2-0.5-1.3', '2-3 times a week', 'Heavier dumbbell, slower descent, or a pause at the bottom'],
  phases: [['setup', 'Stand against the ball', 0, 0.8, 'natural', 0.15, 'Ball between your lower back and the wall, feet wide and turned out, one dumbbell hanging between the legs, top plate in both palms.'],
    ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.75, 'Bend the knees out over the toes and roll the ball down the wall until the thighs are about level.'],
    ['bottom', 'Pause', 2.8, 3.3, 'hold', 0.85, 'Pause; trunk upright, dumbbell hanging straight down.'],
    ['rise', 'Stand up', 3.3, 4.6, 'exhale', 0.6, 'Squeeze the glutes and inner thighs and roll back up.'],
    ['reset', 'Reset', 4.6, 5.4, 'natural', 0.15, 'Stand tall, keep the ball pinned, repeat.']],
  mistakes: [['Knees caving in', 'Push the knees out in line with the toes.'], ['Feet too close to the wall', 'Walk the feet out so the shins stay about vertical.'], ['Dumbbell touching the floor', 'Stop when the thighs are level.'], ['Heels lifting', 'Keep the whole foot down.']],
  kin: [['Knee flexion', 'About 90 degrees at the bottom (clinical opinion)', ['straub2024']], ['Hip flexion', 'About 90 degrees with the thighs turned out (clinical opinion)', []],
    ['Feet from the wall', 'Far enough that the shins stay about vertical (common coaching)', []], ['Ball', 'Pinned at the lower back, rolling down with the hips (common coaching)', []], ['Tempo', 'About 2 s down, 1-1.5 s up (clinical opinion)', []]],
  sources: ['straub2024'],
  safety: { cautions: ['Use a burst-resistant ball on a non-slip floor.', 'Knee or groin pain: narrower stance or less depth (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shallower squat'], regressions: ['Bodyweight ball wall sumo squat'], progressions: ['Heavier dumbbell', 'Pause at the bottom'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
}, { stance: 28, toe: 30, kneeBottom: 92, d: 65, hold: 'sumo', ballY: 92 });
