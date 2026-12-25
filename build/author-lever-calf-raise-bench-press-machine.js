// Machine Calf Raise (Bench Press Machine): a standing
// calf raise using the lever of a plate-loaded press machine as the load: standing under the lever, its handle bar across
// the upper back (prop kind 'lever_machine', type calf_raise re-fitted as the press machine's single lever with handles,
// pivot ahead of and below the shoulders), hands on the handles. The body motion is the authored barbell standing calf raise
// (feet hip width, rising onto the balls of both feet and lowering the heels to the floor), resampled densely; the lever end
// follows the bar position across the upper back and each key's root is shifted (about 1 cm at most) so it stays exactly on
// its arc. Bilateral. Family gear-g3lower.js leverFromBase (model: author-lever-standing-single-leg-calf-raise.js); meta from
// the barbell standing calf raise (b7-01 metaFrom).
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'lever-calf-raise-bench-press-machine', name: 'Machine Calf Raise (Bench Press Machine)', base: 'barbell-standing-leg-calf-raise',
  url: '',
  aliases: ['Standing calf raise on a press machine', 'Lever standing calf raise (press machine)', 'Plate-loaded lever calf raise'],
  cues: ['Stand under the press machine lever with its handle bar across the upper back, hands on the handles; feet hip width, toes forward, knees straight but soft.',
    'Push through the balls of the feet and lift both heels as high as you can, body tall; the lever rises with you.',
    'Pause at the top and squeeze the calves.',
    'Lower the heels slowly all the way to the floor.',
    'Heels down, re-brace before the next rep.'],
  mistakes: [['Bouncing out of the bottom', 'Pause with the heels down before each rep.'], ['Rolling onto the little toes', 'Press through the big-toe side of the ball of the foot.'], ['Bending the knees to help', 'Keep the knees straight but soft.'], ['Leaning back into the lever', 'Stay stacked over the balls of the feet.']],
  set: {
    'exercise.equipment': ['Plate-loaded press machine (lever with handles)', 'Weight plates'],
    'exercise.safety.cautions': ['Set the lever height so you can step under it with the knees slightly bent and stand up into the start.', 'Keep the handle bar on the muscle of the upper back, never on the neck.', 'Return the lever to its stops after the set.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.progressions': ['Balls of the feet on a low step for a deeper stretch.', 'Single-leg lever calf raise.', 'Heavier plates.'],
  },
});
const G = require('./families/gear-g3lower');
G.leverFromBase('lever-calf-raise-bench-press-machine', 'barbell-standing-leg-calf-raise', {
  type: 'calf_raise', follow: { grip: 'bar' }, pivotRel: [47, -60],
  params: { armZ: 52, endKind: 'handles', endSize: [12, 1.8], handleZ: 40, pads: [], range: [-25, 25] },
  skipClear: /^(hand|thumb|forearm)_|^traps_|^neck$|^chest$/,
});
