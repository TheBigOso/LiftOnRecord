// Smith Reverse Calf Raises: taken, as triaged, as a
// standing calf raise with the Smith bar across the upper back (the authored module barbell-standing-leg-calf-raise turned
// into a Smith machine move with gear-g3lower.js smithify, mode 'root': the body shifts fore-aft over the planted balls of
// the feet so the bar rides straight up and down the rails). Feet hip width on the floor, knees straight but soft; both
// heels rise onto the balls of the feet, pause, and lower slowly. Bilateral.
const G = require('./families/gear-g3lower');
const X = require('./families/b8-01');
X.meta({
  id: 'smith-reverse-calf-raises', name: 'Smith Reverse Calf Raises', base: 'barbell-standing-leg-calf-raise',
  url: '',
  aliases: ['Smith machine standing calf raise', 'Smith calf raise, bar on the back'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'exercise.safety.cautions': ['Unhook the bar at about shoulder height and hook it again after the set; the rails take the balance demand away, so start with a moderate load.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Step under the Smith bar, bar on the upper traps, hands just outside the shoulders. Feet hip width under the bar, toes forward, knees straight but soft; turn the bar off the pegs.', 'Push through the balls of the feet and lift both heels as high as you can, the bar rising straight up the rails.', 'Pause at the top and squeeze the calves.', 'Lower the heels slowly all the way to the floor.', 'Heels down, re-brace before the next rep.'],
});
G.smithAuthor('smith-reverse-calf-raises', 'barbell-standing-leg-calf-raise', { mode: 'root', incline: 0, skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
