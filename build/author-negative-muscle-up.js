// Negative Muscle Up: the
// eccentric half of the bar muscle-up. Start in straight-arm support above the bar (jumped or stepped up into place),
// then lower as slowly as possible: down into the dip, back over the bar with the wrists rolling under it, and down
// through the pull to a dead hang; then get back up to the support (a jump or a step; shown as a quick return along the
// same path) for the next rep. Same key path as author-muscle-up.js (b8-28 muscleUp), run in reverse with a slow tempo.
const W8 = require('./families/b8-28');
const MM = require('./families/b8-28-meta');
const meta = MM.fresh(MM.muSpec({
  id: 'negative-muscle-up', name: 'Negative Muscle Up', url: '',
  aliases: ['Eccentric muscle-up', 'Muscle-up negative', 'Slow lowering muscle-up'],
  difficulty: 'Intermediate', mechanics: 'Compound eccentric (straight-bar dip, transition under the bar, pull-up lowering)',
  breathing: { pattern: 'Breathe in at the top, breathe out slowly through the lowering.', cadence: 'One long breath out per lowering' },
  rx: { sets: '3-4', reps: '3-5', tempo: 'About 5 s down, reset to the top', frequency: '2 times a week', progression: 'Slower lowering, then full muscle-ups' },
  tempoNorm: 'Slow lowering, about 5 s from support to hang (clinical opinion)',
  phases: [
    ['support', 'Support', 1.0, 'inhale', 'Start in straight-arm support above the bar (jump or step up into it), shoulders down, body tight.'],
    ['lower', 'Slow lowering', 5.0, 'exhale', 'Lower as slowly as you can: into the dip, back over the bar as the wrists roll under it, and down through the pull.'],
    ['hang', 'Dead hang', 0.6, 'natural', 'Finish in a dead hang, arms straight.'],
    ['reset', 'Back to the top', 1.2, 'inhale', 'Jump or step back up into the straight-arm support for the next rep.'],
    ['hold', 'Support', 0.4, 'natural', 'Start in straight-arm support above the bar (jump or step up into it), shoulders down, body tight.'],
  ],
  tracks: { w: [0.6, 0.6, 1, 0.3, 0.6, 0.6], pull: [0.2, 0.2, 0.9, 0.1, 0.3, 0.2], press: [0.5, 0.5, 0.6, 0.05, 0.4, 0.5] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 1.0, to: 6.0, label: 'Slowly down from support to the hang' }],
  mistakes: [['Dropping fast through the transition', 'Fight the descent most where it gets hard: the bottom of the dip and the turn under the bar.'], ['Elbows flaring wide', 'Keep the elbows back and the bar close to the body.'], ['Letting the shoulders shrug up in the hang', 'Finish under control and reset the shoulders.']],
  checks: { plantedContacts: [], stillJoints: [], measure: { name: 'rootTravel', min: 0, max: 0 } },
}));
W8.muAuthor(meta, [['support', 'sup', 'sup'], ['lower', 'sup', 'hang'], ['hang', 'hang', 'hang'], ['reset', 'hang', 'sup'], ['hold', 'sup', 'sup']], { label: 'negative-muscle-up' });
