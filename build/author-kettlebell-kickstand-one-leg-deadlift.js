// Kettlebell Kickstand One Leg Deadlift:
// a B-stance (kickstand) Romanian deadlift with a kettlebell in each
// hand. The right foot is flat and carries most of the weight with a soft knee; the left foot is set back with its toes
// about level with the right heel, heel up, as a kickstand. Push the hips back with a flat back, the bells sliding down
// the front of the legs to about mid-shin, then drive the right hip forward to stand tall. Both feet planted. Authored on
// the right leg (the player mirrors). Built from the dumbbell staggered stance Romanian deadlift author with two
// kettlebells (handle grip) in place of the dumbbells (build/families/b8-11.js).
const B = require('./families/b8-11');
const meta = B.meta('dumbbell-staggered-stance-romanian-deadlift', {
  id: 'kettlebell-kickstand-one-leg-deadlift', name: 'Kettlebell Kickstand One Leg Deadlift',
  aliases: ['Kettlebell kickstand RDL', 'Kettlebell B-stance Romanian deadlift', 'Kettlebell staggered-stance deadlift'],
  exercise: { equipment: ['Kettlebells (2)'] }, swap: B.DB2KB,
  cues: [
    'Right foot flat; left foot back with its toes about level with the right heel, heel up. A kettlebell in each hand in front of the thighs, palms facing you. Most of the weight on the right foot.',
    'Push the hips back, keep the back flat and let the bells slide down the front of the legs; the back leg only steadies you.',
    'Stop at about mid-shin, or where the right hamstrings are stretched with the back still flat.',
    'Drive the right hip forward to stand tall, bells close to the legs.',
    'Stand tall without leaning back; repeat, then switch legs.',
  ],
});
const ex = B.D.rebase(B.D.runAuthor('dumbbell-staggered-stance-romanian-deadlift'), meta);
ex.props = [B.D.kb('r'), B.D.kb('l')];
B.done(ex, 'Kettlebell Kickstand One Leg Deadlift', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }, { side: 'l' }] });
