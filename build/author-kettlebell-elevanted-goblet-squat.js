// Kettlebell Elevanted Goblet Squat:
// heel-elevated goblet squat. Both heels on a low board (balls of the
// feet on the floor), feet a little narrower than shoulder width, toes out; one kettlebell held by the horns against the
// chest, elbows down. The raised heels let the knees travel forward so the squat sinks deep with an upright trunk: 2 s down
// to thighs below parallel, short pause, 1.2 s up. Both feet planted. Bilateral. Built from the dumbbell elevated-heel
// goblet squat (b6-03 squat with the heel board) with the kettlebell horns hold of b7-10 goblet (build/families/b8-39.js).
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('dumbbell-elevated-heel-goblet-squat', {
  id: 'kettlebell-elevanted-goblet-squat', name: 'Kettlebell Elevanted Goblet Squat', url: '',
  aliases: ['Kettlebell heel-elevated goblet squat', 'Kettlebell elevated goblet squat', 'Heels-raised kettlebell goblet squat'],
  exercise: { equipment: ['Kettlebell', 'Heel wedge or low board'] },
  labels: ['Stand tall, kettlebell at the chest', 'Lower', 'Bottom: thighs below parallel', 'Drive up', 'Stand, reset'],
  cues: [
    'Heels on a low board or wedge, feet a little narrower than shoulder width, toes slightly out. Hold a kettlebell by the horns against your chest, elbows down.',
    'Breathe in and sit straight down between your heels, knees travelling forward over the toes, chest tall.',
    'Pause with the thighs below parallel, elbows inside the knees, kettlebell still against the chest.',
    'Breathe out and drive up through the whole foot, hips and chest rising together.',
    'Stand tall without leaning back; reset and repeat.',
  ],
  mistakes: [
    ['Kettlebell drifting away from the chest', 'Keep it pinned to the sternum with the elbows down.'],
    ['Heels slipping off the board', 'Set both heels fully on the board before the first rep.'],
    ['Knees caving in', 'Push the knees out over the toes.'],
    ['Rounding the back at the bottom', 'Stay tall; go only as deep as you can keep a flat back.'],
    ['Bouncing out of the bottom', 'Pause briefly, then drive up under control.'],
  ],
  safety: { regressions: ['Lighter kettlebell or no weight.', 'Squat to a box.'], progressions: ['Heavier kettlebell.', 'Pause 2 s at the bottom.', 'Slower lowering (4 s).'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-elevated-heel-goblet-squat'), meta);
B.gobletAll(ex, 'stand');
const board = ex.props.find((p) => p.kind !== 'dumbbell');
ex.props = [board, T.kbGoblet()];
ex.exercise.kinematics.forEach((k) => { if (/^Dumbbell/.test(k.measure)) { k.measure = 'Kettlebell'; k.setup = 'By the horns against the sternum, elbows down'; k.peak = 'Rides with the chest; clear of the thighs at the bottom'; } });
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], holds: [{ type: 'goblet' }] });
