// Kettlebell One Legged Deadlift:
// standing on the right leg with a soft knee, one kettlebell in the left
// hand (contralateral load). Hinge at the right hip: the chest goes down as the free left leg reaches back in line with the
// trunk, the bell hanging under the shoulder toward the floor, until the trunk is about level; hips square. Drive the right
// hip forward to stand tall and bring the free leg back under the body. Right foot planted, left foot off the floor the
// whole loop. Authored on the right leg (the player mirrors). Built from the single-leg dumbbell Romanian deadlift author
// with a kettlebell (handle grip) in place of the dumbbell (build/families/b8-11.js).
const B = require('./families/b8-11');
const meta = B.meta('single-leg-dumbbell-romanian-deadlift', {
  id: 'kettlebell-one-legged-deadlift', name: 'Kettlebell One Legged Deadlift',
  aliases: ['Kettlebell single-leg deadlift', 'Kettlebell single-leg RDL', 'One-leg kettlebell deadlift'],
  exercise: { equipment: ['Kettlebell'] }, swap: B.DB2KB,
  cues: [
    'Stand on the right leg, knee soft, the kettlebell in the left hand, left foot just off the floor.',
    'Hinge at the right hip: the chest goes down as the left leg reaches back, one straight line from head to heel; the bell hangs straight down.',
    'Stop when the trunk is about level or the hamstring is stretched; hips stay square to the floor.',
    'Drive the right hip forward and stand tall, bringing the free leg under you.',
    'Balance tall on the right leg for a breath, then repeat.',
  ],
});
const ex = B.D.rebase(B.D.runAuthor('single-leg-dumbbell-romanian-deadlift'), meta);
ex.props = [B.D.kb('l')];
B.done(ex, 'Kettlebell One Legged Deadlift', { planted: ['leg_r'], kbs: [{ side: 'l' }] });
