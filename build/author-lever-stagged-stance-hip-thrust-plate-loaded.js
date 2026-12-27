// Machine Staggered Stance Hip Thrust (plate loaded):
// staggered-stance hip thrust on a plate-loaded hip thrust lever (prop kind 'lever_machine', a single lever arm whose
// roller pad rides across the front of the hips, pivot low toward the feet, plates on the horn). Upper back on the 45 cm pad edge,
// the right (working) foot flat under the knee, the left foot flat a step further forward with the leg straighter, hands
// on the roller. The hips drop toward the floor (to about 70 degrees of hip flexion: the roller meets the thighs), then
// drive up until the trunk is level, the lever riding up with the hips. The body motion is the authored dumbbell hip
// thrust with the left foot moved 16 cm forward and its bottom made shallower (each pose blended 30% toward the top). Authored on the right
// (working) leg. Family build/families/b8-06.js hipLever (leverFromBase copy).
const F = require('./families/b8-06');
const ID = 'lever-stagged-stance-hip-thrust-plate-loaded';
F.meta({
  id: ID, name: 'Machine Staggered Stance Hip Thrust (plate loaded)', base: 'dumbbell-hip-thrust', url: F.gv('videos', 24188, 'lever-stagged-stance-hip-thrust-plate-loaded-female'),
  aliases: ['Staggered-stance machine hip thrust', 'Plate-loaded hip thrust, staggered stance', 'Lever hip thrust (B-stance)'], difficulty: 'Intermediate',
  equipment: ['Plate-loaded hip thrust machine (lever with hip roller, back pad)', 'Weight plates'],
  set: { 'exercise.laterality': 'Bilateral, staggered (right leg working)', 'exercise.authoredSide': 'right', 'exercise.safety.regressions': ['Lever hip thrust, feet even.', 'Glute bridge.'], 'exercise.safety.progressions': ['Single-leg hip thrust.', 'Heavier plates with a 2 s squeeze.'] },
  cues: ['Upper back on the pad edge, roller across the front of the hips; right foot flat under the knee, left foot a step further forward, heel down. Hands on the roller.', 'Breathe out and drive mostly through the right heel to lift the hips and the lever.', 'Hips level with the shoulders and right knee, right shin vertical, chin tucked. Squeeze.', 'Breathe in and lower the hips toward the floor under control, the lever riding down with you.', 'Keep the pelvis level and repeat; switch the front foot after the set.'],
  kin: [['Bench height', 'Knee-height pad, about 40-45 cm (common setup; clinical opinion)'], ['Hip flexion', 'Hip reaches neutral at the top, trunk level with the floor (clinical opinion)'], ['Knee flexion', 'About 90 degrees at the top on the working side (shin vertical); foot position changes muscle use (Collazo García 2020)', ['collazo2020']], ['Trunk inclination', 'Level at the top; the trunk pivots on the shoulder blades (clinical opinion)'], ['Lever pad', 'Roller across the hip crease, carried by a lever arm (machine design)'], ['Tempo', 'About 1 s up, a short pause, about 2 s down (clinical opinion)']],
});
F.hipLever(ID, 'dumbbell-hip-thrust', { depth: +(process.env.DEPTH ?? 0.7), handsOnPad: true, rollerR: +(process.env.RR ?? 4.5), rollerLen: +(process.env.RL ?? 30), stagger: +(process.env.ST ?? 16), ahead: +(process.env.AH ?? 17), up: +(process.env.UP ?? 8) });
