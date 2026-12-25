// Dumbbell Seated W Press:
// seated on the adjustable bench (back pad 85 degrees, back on the pad, feet planted). Start in a W: elbows bent and
// tucked down and out below shoulder height, forearms vertical, dumbbells beside the ears, palms forward. Press both
// dumbbells up and slightly in to nearly straight arms overhead, pause, lower back to the W. Bilateral. Family b8-47.js
// wPress (same seated bench and arm solve as the seated Arnold press).
const X = require('./families/b8-47');
const meta = X.derive({
  base: 'dumbbell-arnold-press', id: 'dumbbell-seated-w-press', name: 'Dumbbell Seated W Press', url: '',
  aliases: ['Seated W press', 'Seated dumbbell W-press', 'W to Y press, seated', 'Seated low-elbow dumbbell press'],
  equipment: ['Dumbbell', 'Adjustable bench'], mechanics: 'Compound (overhead press from a low-elbow W)', plane: 'Frontal', difficulty: 'Beginner',
  breathing: { pattern: 'Breathe out as you press, breathe in as you lower back to the W.', cadence: 'About 1.6 s up, 0.4 s at the top, 2.2 s down' },
  phases: [['setup', 'W position', 0.8, 'natural', 'Sit tall with your back on the pad, feet flat. Dumbbells beside the ears, palms forward, elbows tucked down and out in a W.', 0.2],
    ['press', 'Press up', 1.6, 'exhale', 'Breathe out and press both dumbbells up and slightly in until the arms are nearly straight overhead.', 1],
    ['top', 'Top', 0.4, 'hold', 'Arms nearly straight over the shoulders, back still on the pad.', 0.9],
    ['lower', 'Lower to the W', 2.2, 'inhale', 'Breathe in and lower slowly, drawing the elbows down and out back into the W.', 0.35],
    ['reset', 'Reset', 0.8, 'natural', 'Brief pause in the W, shoulder blades down; repeat.', 0.2]],
  mistakes: [['Flaring the elbows straight out to the sides at the start', 'Tuck them down and a little forward so the arms form a W.'], ['Arching off the pad', 'Keep the back and head on the pad, ribs down.'], ['Pressing forward of the head', 'Finish with the dumbbells over the shoulders.'], ['Shrugging at the bottom', 'Draw the shoulder blades down into the W.']],
  dropKin: ['Forearm rotation'], kin: X.W_KIN, notes: Object.assign({}, X.W_NOTES, { core: 'Holds the trunk against the pad. Core activity is lower seated than standing (Saeterbakken 2012).' }),
  safety: { modify: ['Shoulder pain overhead: press to just below full extension.'], regressions: ['Lighter dumbbells.', 'Back fully supported, smaller range.'], progressions: ['Standing W press.', 'Slower 3 s lowering.'] },
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'From the W up and slightly in' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [5, 20], label: 'Nearly straight at the top' }],
  replace: [[/Arnold press/g, 'W press'], [/[Tt]urn(ing)? the palms[^.]*\./g, '']],
});
X.wPress(meta, { seated: true, label: 'Dumbbell Seated W Press' });
