// Slow Muscle Up: a strict bar
// muscle-up done slowly with no swing or kip: a slow pull from the dead hang to the lower chest, a slow, controlled
// transition with the wrists rolling over the bar and the chest passing over it, a slow press out of the dip to support,
// a pause, and a slow lowering back to the hang. Same key path as author-muscle-up.js (b8-28 muscleUp), longer phases.
const W8 = require('./families/b8-28');
const MM = require('./families/b8-28-meta');
const meta = MM.fresh(MM.muSpec({
  id: 'slow-muscle-up', name: 'Slow Muscle Up', url: '',
  aliases: ['Slow strict muscle-up', 'Tempo muscle-up', 'Controlled muscle-up'],
  breathing: { pattern: 'Breathe out slowly through the pull and the press, breathe in on the way down; never hold the breath for long.', cadence: 'About two breaths per rep' },
  rx: { sets: '3-4', reps: '1-3', tempo: 'About 2.5 s pull, 1.5 s transition, 2 s press, 1 s hold, 3 s down', frequency: '2 times a week', progression: 'Longer pauses at the chest and in the dip, then a weight belt' },
  tempoNorm: 'Slow throughout: about 2.5 s pull, 1.5 s transition, 2 s press, 3 s down (clinical opinion)',
  phases: [
    ['setup', 'Dead hang', 0.8, 'inhale', 'Hang from the bar, hands a little wider than the shoulders, arms straight, legs still.'],
    ['pull', 'Slow pull', 2.5, 'exhale', 'Pull slowly and strictly, no kip, until the bar reaches the lower chest.'],
    ['transition', 'Slow transition', 1.5, 'exhale', 'Slowly roll the wrists over the bar and lean the chest over it, elbows travelling back.'],
    ['press', 'Slow press', 2.0, 'exhale', 'Press slowly out of the dip to straight arms.'],
    ['support', 'Support', 1.0, 'inhale', 'Pause in straight-arm support, shoulders down, body still.'],
    ['lower', 'Slow lowering', 3.0, 'inhale', 'Lower slowly through the dip, back over the bar and down to the hang.'],
    ['reset', 'Dead hang', 0.6, 'natural', 'Hang from the bar, hands a little wider than the shoulders, arms straight, legs still.'],
  ],
  tracks: { w: [0.3, 0.3, 0.85, 1, 0.9, 0.6, 0.65, 0.3], pull: [0.1, 0.15, 1, 0.85, 0.3, 0.1, 0.55, 0.1], press: [0.05, 0.05, 0.3, 0.85, 1, 0.45, 0.55, 0.05] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.8, to: 6.8, label: 'Slowly up to the bar, over it and up to support' }],
  mistakes: [['Speeding up through the transition', 'Keep the same slow speed; the transition is the hardest part.'], ['Kicking the legs', 'Legs still and together; strict from start to finish.'], ['Pulling only to the chin', 'Pull to the lower chest before turning over the bar.'], ['Dropping into the dip', 'Control the bottom of the dip; shoulders stay above the elbows.']],
}));
W8.muAuthor(meta, [['setup', 'hang', 'hang'], ['pull', 'hang', 'top'], ['transition', 'top', 'dip'], ['press', 'dip', 'sup'], ['support', 'sup', 'sup'], ['lower', 'sup', 'hang'], ['reset', 'hang', 'hang']], { label: 'slow-muscle-up' });
