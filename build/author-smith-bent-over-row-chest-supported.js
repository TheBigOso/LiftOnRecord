// Smith Bent Over Row (chest supported): an
// adjustable bench at 40 degrees set under the Smith bar, straddling the seat with the chest on the pad, chin just over the
// top, the balls of the feet planted behind (the body solve of author-chest-supported-dumbbell-row.js, b6-02.js
// inclineRow). Overhand grip a little wider than the shoulders (56 cm between the bar grips); the bar hangs from straight
// arms in front of the pad and is rowed straight up until it nears the underside of the pad, elbows about 45 degrees from
// the trunk, shoulder blades squeezing; pause; lower slowly. The chest stays on the pad. The free-bar loop is then turned
// into a Smith move (gear-g3lower.js smithify, mode 'arms': rail line fitted to the bar path, arms re-solved onto it; the
// bench stays). Bilateral.
const X = require('./families/b8-01');
const W6 = require('./families/b6-02');
const G = require('./families/gear-g3lower');
const ID = 'smith-bent-over-row-chest-supported';
const meta = X.meta({
  id: ID, name: 'Smith Bent Over Row (chest supported)', base: 'barbell-reverse-grip-incline-bench-row',
  url: '',
  aliases: ['Smith machine chest-supported row', 'Smith incline bench row', 'Smith prone incline row'],
  set: {
    'exercise.equipment': ['Smith machine', 'Adjustable bench'],
    'exercise.muscles': { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core'] },
  },
  cues: ['Set an incline bench at about 40 degrees under the Smith bar. Straddle the seat with the chest on the pad, chin just over the top, balls of the feet planted. Overhand grip a little wider than the shoulders, turn the bar off the pegs, arms long.', 'Breathe out and row the bar straight up the rails toward the pad, elbows about 45 degrees out, shoulder blades squeezing.', 'Pause with the bar just under the pad; chest stays down.', 'Breathe in and lower slowly to long arms.', 'Let the shoulder blades spread at the bottom, then repeat; after the set turn the bar back onto the pegs.'],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest on the pad; only the arms and shoulder blades move.'], ['Shrugging the shoulders up', 'Draw the shoulder blades back and down.'], ['Jerking the bar', 'Row smoothly and lower slowly.'], ['Bench too far from the bar', 'Set the bench so the bar hangs straight under the shoulders.']],
});
W6.inclineRow(meta, { name: 'Smith Bent Over Row (chest supported), free-bar pass', gw: 56, thumb: [0, 0, -1], elbow: [-14, 16], back: 0.1, slack: -1, dx: 6,
  guesses: [[60, 20, 30, 5, 150], [80, 40, 0, 5, 100], [40, 10, 20, 5, 160], [0, 10, 0, 5, 90]] });
process.exitCode = 0;
delete require.cache[require.resolve(`../src/exercises/${ID}.json`)];
G.smithAuthor(ID, ID, { mode: 'arms', dt: 0.05, edit: (ex) => { const k = ex.exercise.kinematics.find((x) => /^Elbow/.test(x.measure)); if (k) k.setup = k.setup.replace('underhand', 'overhand'); } });
