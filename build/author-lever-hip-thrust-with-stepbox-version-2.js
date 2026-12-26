// Machine Hip Thrust (with stepbox) (VERSION 2):
// hip thrust under a plate-loaded lever (prop kind 'lever_machine', a single lever arm running outside the athlete, its
// roller pad across the front of the hips, pivot level with the support edge), the shoulder blades on the edge of a long
// 42 cm step box, arms spread on the box top (planted), feet flat about hip width. The hips drop toward the floor, then
// drive up until the trunk is level with the shins vertical, the lever riding up with the hips; squeeze, lower under
// control. The body motion is the authored bodyweight hip thrust with a shallower bottom (each pose blended 30% toward
// the top: about 70 degrees of hip flexion, where the roller meets the thighs). Bilateral. Family build/families/b8-06.js hipLever.
const F = require('./families/b8-06');
const ID = 'lever-hip-thrust-with-stepbox-version-2';
F.meta({
  id: ID, name: 'Machine Hip Thrust (with stepbox) (VERSION 2)', base: 'hip-thrusts', url: F.gv('animated-gifs', 6090, 'lever-hip-thrust-with-stepbox-version-2-female'),
  aliases: ['Lever hip thrust on a step box', 'Plate-loaded lever hip thrust, back on a box', 'Hip thrust lever with step box'],
  equipment: ['Plate-loaded hip thrust lever (hip roller)', 'Step box (about knee height)', 'Weight plates'],
  cues: ['Shoulder blades on the edge of the step box, arms spread on the box, feet flat about hip width; the lever roller across the front of the hips.', 'Breathe out and drive through the heels to lift the hips and the lever.', 'Hips level with the shoulders, shins vertical, chin tucked. Squeeze the glutes.', 'Breathe in and lower the hips toward the floor under control, the lever riding down with you.', 'Stay on the box edge and repeat.'],
  kin: [['Bench height', 'Knee-height step box, about 40-45 cm (common setup; clinical opinion)'], ['Hip flexion', 'Hip reaches neutral at the top, trunk level with the floor (clinical opinion)'], ['Knee flexion', 'About 90 degrees at the top (shins vertical) (common coaching)'], ['Trunk inclination', 'Level at the top; the trunk pivots on the shoulder blades (clinical opinion)'], ['Lever pad', 'Roller across the front of the hips, carried by a lever arm (machine design)'], ['Tempo', 'About 1 s up, a short pause, about 2 s down (clinical opinion)']],
  set: { 'exercise.safety.regressions': ['Bodyweight hip thrust.', 'Glute bridge.'], 'exercise.safety.progressions': ['Heavier plates with a 2 s squeeze.', 'Staggered-stance lever hip thrust.'], 'checks.measure': { name: 'rootTravel', min: 20, max: 32 } },
});
F.hipLever(ID, 'hip-thrusts', { support: 'box', armZ: +(process.env.AZ ?? 84), rollerLen: 30, rollerR: 4.5, ahead: 17, up: 8, depth: +(process.env.DEPTH ?? 0.7) });
