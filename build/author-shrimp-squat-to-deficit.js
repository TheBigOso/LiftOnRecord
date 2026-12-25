// Shrimp Squat to Deficit: the
// hands-free shrimp squat to a raised target. Balance on the right foot on the floor with the left knee bent so that heel
// is up behind; sit the hips back and down until the left knee touches a low pad set behind (a reduced range), then stand
// tall. Read as the shortened-range partner of the shrimp squat from deficit. Built by b8-60 shrimpRun (author-shrimp-
// squat.js scheme with a knee pad). Authored on the right leg (the player mirrors).
const { derive } = require('./families/b8-60');
const { shrimpRun } = require('./families/b8-60-shrimp');
const meta = derive('shrimp-squat', {
  id: 'shrimp-squat-to-deficit', name: 'Shrimp Squat to Deficit', url: '',
  aliases: ['Shrimp squat to a pad', 'Elevated-knee shrimp squat', 'Shrimp squat to box', 'Partial shrimp squat to target'],
  equipment: ['Pad or low step behind', 'Body weight'], difficulty: 'Intermediate',
  cues: [['setup', 'Stand on the right foot with a pad behind you, left knee bent with the heel up behind, arms forward.'], ['lower', 'Sit back and down on the standing leg, chest forward for balance.'], ['bottom', 'Touch the back knee lightly to the pad; do not rest on it.'], ['rise', 'Drive through the whole standing foot to stand tall.'], ['reset', 'Balance, then repeat; switch legs.']],
  mistakes: [['Dropping onto the pad', 'Touch it lightly and drive straight back up.'], ['Standing knee caving in', 'Push the knee out over the middle toes.'], ['Heel lifting', 'Keep the whole foot planted; sit the hips back.'], ['Pad too high to be a challenge', 'Lower the pad as you get stronger.']],
  safety: { regressions: ['Higher pad.', 'Hold a support with one hand.'], progressions: ['Lower pad, then the floor shrimp squat.', 'Shrimp squat from deficit.'] },
});
module.exports = { ex: shrimpRun(meta, { kb: 92, pb: 50, pad: true }) };
