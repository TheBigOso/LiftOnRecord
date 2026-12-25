// Smith Toe Raise: standing calf raise ("toe raise") in
// a Smith machine. The authored free-barbell module barbell-standing-leg-calf-raise (feet hip width on the floor, bar on
// the upper traps, both heels rising onto the balls of the feet, knees straight but soft) turned into a Smith machine move
// (build/families/gear-g3lower.js smithify, mode 'root'): the guide-rail line is fitted to the bar path and every key is
// corrected so the hands' midpoint sits on the rail line (the body shifts fore-aft over the feet, as the bar rests on the
// back). Same timing, stance and grip as the base otherwise; pegs a few cm under the top bar height, safety stops below.
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'smith-toe-raise', name: 'Smith Toe Raise', base: 'barbell-standing-leg-calf-raise',
  url: '',
  aliases: ['Smith machine standing calf raise', 'Smith machine heel raise', 'Smith calf raise'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'checks.measure': { name: 'rootTravel', min: 4, max: 12 },
    'exercise.safety.cautions': ['Set the safety stops just below the bar height with the heels down, and unhook the bar by turning it off the pegs; re-hook it after the set.', 'The rails take care of balance, so the load can be heavier than with a free bar: still build up gradually.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Achilles or calf pain: smaller range, slower lowering, lighter load.'],
    'exercise.safety.regressions': ['Bodyweight standing calf raise.', 'Smith seated calf raise.'],
    'exercise.safety.progressions': ['Balls of the feet on a low step under the bar for a deeper stretch.', 'Heavier load.', 'Slower lowering (3 s).'],
  },
  cues: ['Step under the Smith bar and set it on the upper traps, hands just outside the shoulders; feet hip width under the bar, toes forward, knees straight but soft. Turn the bar off the pegs.', 'Push through the balls of the feet and lift both heels as high as you can, the bar riding straight up the rails.', null, null, null],
  mistakes: [['Bouncing out of the bottom', 'Lower under control and pause briefly with the heels down.'], ['Rolling onto the little toes', 'Press through the big-toe side; keep the ankles in line with the knees.'], ['Bending the knees to help', 'Keep the knees straight but soft the whole rep.'], ['Feet too far in front of the bar', 'Stand with the balls of the feet under the bar so you rise straight up.']],
});
const G = require('./families/gear-g3lower');
G.smithAuthor('smith-toe-raise', 'barbell-standing-leg-calf-raise', { mode: 'root', skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
