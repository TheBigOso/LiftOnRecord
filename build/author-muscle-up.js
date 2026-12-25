// Muscle-up: a strict bar
// muscle-up. From a dead hang with an overhand grip a little wider than the shoulders, set the shoulder blades and pull
// hard, leaning back a little, until the bar reaches the lower chest; turn the wrists over the bar and drive the chest
// over it (the transition) into the bottom of a straight-bar dip, then press to straight-arm support above the bar; lower
// back the same way to the hang. Bilateral. Hands on the bar with arm IK contacts whose wrist targets and hand
// orientation roll round the bar through the transition (grip points stay on the bar); keys from b8-28 muscleUp.
const W8 = require('./families/b8-28');
const meta = require('./families/b8-28-meta').fresh(require('./families/b8-28-meta').muSpec({
  id: 'muscle-up', name: 'Muscle-up', url: '',
  aliases: ['Bar muscle-up', 'Strict muscle-up', 'Pull-up to dip over the bar'],
  breathing: { pattern: 'Breathe in at the hang, breathe out through the pull and the press; breathe in on the way down.', cadence: 'About one breath per rep' },
  rx: { sets: '3-5', reps: '1-5', tempo: 'Explosive pull, quick transition, controlled press and lowering', frequency: '2 times a week', progression: 'More reps, then slow or weighted muscle-ups' },
  tempoNorm: 'About 1 s pull, quick transition, about 0.8 s press, about 2 s down (clinical opinion)',
  phases: [
    ['setup', 'Dead hang', 0.6, 'inhale', 'Hang from the bar, hands a little wider than the shoulders, arms straight, body tight.'],
    ['pull', 'Pull to the chest', 1.0, 'exhale', 'Set the shoulder blades and pull hard, leaning back a little, until the bar reaches the lower chest.'],
    ['transition', 'Over the bar', 0.6, 'exhale', 'Roll the wrists over the bar and drive the chest over it, elbows going back.'],
    ['press', 'Press to support', 0.8, 'exhale', 'From the bottom of the dip, press to straight arms above the bar.'],
    ['support', 'Support', 0.5, 'natural', 'Straight-arm support: shoulders down, hips at the bar, body tight.'],
    ['lower', 'Lower to the hang', 2.0, 'inhale', 'Lower back through the dip, over the bar and down to a dead hang under control.'],
    ['reset', 'Dead hang', 0.4, 'natural', 'Hang from the bar, hands a little wider than the shoulders, arms straight, body tight.'],
  ],
  tracks: { w: [0.3, 0.3, 0.8, 1, 0.9, 0.6, 0.6, 0.3], pull: [0.1, 0.15, 1, 0.8, 0.3, 0.1, 0.5, 0.1], press: [0.05, 0.05, 0.3, 0.8, 1, 0.4, 0.5, 0.05] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: 0.6, to: 3.0, label: 'Up to the bar, over it and up to support' }],
}));
W8.muAuthor(meta, [['setup', 'hang', 'hang'], ['pull', 'hang', 'top'], ['transition', 'top', 'dip'], ['press', 'dip', 'sup'], ['support', 'sup', 'sup'], ['lower', 'sup', 'hang'], ['reset', 'hang', 'hang']], { label: 'muscle-up' });
