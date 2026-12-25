// Dumbbell W Press: standing
// tall, feet hip width (planted), knees soft, glutes and core braced. Start in a W: elbows bent and
// tucked down and out below shoulder height, forearms vertical, dumbbells beside the ears, palms forward. Press both
// dumbbells up and slightly in to nearly straight arms overhead, pause, lower back to the W. Bilateral. Family b8-47.js
// wPress (b3-shoulders standing base; arm solve as the seated Arnold press).
const X = require('./families/b8-47');
const meta = X.derive({
  base: 'dumbbell-arnold-press', id: 'dumbbell-w-press', name: 'Dumbbell W Press', url: '',
  aliases: ['Standing W press', 'Dumbbell W-press', 'W to overhead press', 'Standing low-elbow dumbbell press'],
  equipment: ['Dumbbell'], mechanics: 'Compound (overhead press from a low-elbow W)', plane: 'Frontal', difficulty: 'Beginner',
  breathing: { pattern: 'Breathe out as you press, breathe in as you lower back to the W.', cadence: 'About 1.6 s up, 0.4 s at the top, 2.2 s down' },
  phases: [['setup', 'W position', 0.8, 'natural', 'Stand tall, feet hip width, knees soft, glutes and core braced. Dumbbells beside the ears, palms forward, elbows tucked down and out in a W.', 0.2],
    ['press', 'Press up', 1.6, 'exhale', 'Breathe out and press both dumbbells up and slightly in until the arms are nearly straight overhead.', 1],
    ['top', 'Top', 0.4, 'hold', 'Arms nearly straight over the shoulders, ribs down, no lean back.', 0.9],
    ['lower', 'Lower to the W', 2.2, 'inhale', 'Breathe in and lower slowly, drawing the elbows down and out back into the W.', 0.35],
    ['reset', 'Reset', 0.8, 'natural', 'Brief pause in the W, shoulder blades down; repeat.', 0.2]],
  mistakes: [['Flaring the elbows straight out to the sides at the start', 'Tuck them down and a little forward so the arms form a W.'], ['Leaning back to press', 'Squeeze the glutes and keep the ribs down.'], ['Pressing forward of the head', 'Finish with the dumbbells over the shoulders.'], ['Shrugging at the bottom', 'Draw the shoulder blades down into the W.']],
  dropKin: ['Forearm rotation'], kin: X.W_KIN, notes: Object.assign({}, X.W_NOTES, { core: 'Braces the trunk against leaning back; core activity is higher standing than seated (Saeterbakken 2012).' }), muscles: { stabilizer: ['infraspinatus_r', 'infraspinatus_l', 'post_deltoid_r', 'post_deltoid_l', 'core', 'glute_max_r', 'glute_max_l'] }, act: { glute_max_r: [0.08, 0.2], glute_max_l: [0.08, 0.2] },
  safety: { modify: ['Shoulder pain overhead: press to just below full extension.'], regressions: ['Seated W press with back support.', 'Lighter dumbbells.'], progressions: ['Heavier dumbbells.', 'Slower 3 s lowering.'], cautions: ['Stop if sharp pain, a pinching feeling in the shoulder, numbness or tingling occurs.', 'The dumbbell load is user-chosen: pick a weight you can control for every rep with good form.', 'Low back discomfort: do the seated version with back support.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'] },
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'From the W up and slightly in' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [5, 20], label: 'Nearly straight at the top' }],
  replace: [[/Arnold press/g, 'W press'], [/[Tt]urn(ing)? the palms[^.]*\./g, '']],
});
Object.assign(meta.exercise.muscleNotes, { glute_max_r: 'Squeezes to stop the low back arching.', glute_max_l: 'Squeezes to stop the low back arching.' });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/dumbbell-w-press.json'), JSON.stringify(require('./clean-meta')(meta), null, 1) + '\n');
X.wPress(meta, { seated: false, label: 'Dumbbell W Press' });
