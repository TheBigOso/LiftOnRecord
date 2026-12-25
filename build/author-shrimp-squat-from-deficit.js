// Shrimp Squat from Deficit: the
// hands-free shrimp squat standing on a 15 cm box. Balance on the right foot on the box with the left knee bent so that
// heel is up behind; sit the hips back and down until the left knee drops beside the box to about its top level (well
// below where the floor version stops), then stand tall. The box adds range. Built by b8-60 shrimpRun (author-shrimp-squat.js
// scheme lifted onto the box). Authored on the right leg (the player mirrors).
const { derive } = require('./families/b8-60');
const { shrimpRun } = require('./families/b8-60-shrimp');
const meta = derive('shrimp-squat', {
  id: 'shrimp-squat-from-deficit', name: 'Shrimp Squat from Deficit', url: '',
  aliases: ['Deficit shrimp squat', 'Elevated shrimp squat', 'Shrimp squat on a box', 'Deficit shrimp pistol'],
  equipment: ['Plyo box or step (about 15 cm)', 'Body weight'], difficulty: 'Advanced',
  cues: [['setup', 'Stand on the right foot on the edge of a low box, left knee bent with the heel up behind, arms forward.'], ['lower', 'Sit back and down on the standing leg, chest forward for balance.'], ['bottom', 'Let the back knee drop beside the box close to the level of its top, without touching anything.'], ['rise', 'Drive through the whole standing foot to stand tall.'], ['reset', 'Balance, then repeat; switch legs.']],
  mistakes: [['Back knee crashing down', 'Lower under control and stop at about the box-top level.'], ['Standing knee caving in', 'Push the knee out over the middle toes.'], ['Heel lifting off the box', 'Keep the whole foot planted; sit the hips back.'], ['Using the deficit before owning the floor version', 'Master the shrimp squat on the floor first.']],
});
module.exports = { ex: shrimpRun(meta, { kb: 110, pb: 56, box: 15 }) };
