// Seated Decline Chest Press on a Chair:
// a no-equipment chest press done sitting tall near the front of a chair, feet flat (planted). Both fists start
// beside the chest with the elbows down and back at about 45 degrees; squeezing the chest, both arms press out on a
// straight line forward and down (about 25 degrees below horizontal, a decline press path) to arms'
// length, pause, then draw back to the chest under control. Built with build/families/b7-19-press.js. Bilateral.
const Y = require('./families/b7-19');
const P = require('./families/b7-19-press');

const ID = 'seated-decline-chest-press-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Decline Chest Press on a Chair', aliases: ['Chair decline press', 'Seated decline air press', 'No-equipment seated decline press'],
  ref: ['', '', 'Seated Decline Chest Press on a Chair', false],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Compound (shoulder flexion / horizontal adduction, elbow extension)', plane: 'Sagittal',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*', 'serratus*'], stabilizer: ['lat_deltoid*', 'core'], lengthened: ['pec*'] },
  notes: { pec: 'Presses the arms forward (lower chest fibres lead on the decline path).', ant_deltoid: 'Raises the arms forward.', triceps: 'Straightens the elbows.', serratus: 'Reaches the shoulder blades forward at the end.', lat_deltoid: 'Steadies the shoulders.', core: 'Keeps the trunk tall.' },
  breathing: ['Breathe out as you press, breathe in as you draw back.', 'About 1 s out, 1.5 s back'],
  rx: ['2-3', '12-20', '1-1-2-0', '3 times a week', 'Squeeze harder at full reach, then add a light band behind the back or light dumbbells'],
  phases: [
    ['setup', 'Fists at the chest', 0, 0.6, 'inhale', 0.25, 'Sit tall near the front of the chair, feet flat. Fists beside the chest, elbows down and back.'],
    ['press', 'Press', 0.6, 1.7, 'exhale', 0.85, 'Breathe out and press both fists forward and down until the arms are long.'],
    ['hold', 'Squeeze', 1.7, 2.1, 'hold', 1, 'Squeeze the chest with the arms long; shoulders stay down.'],
    ['lower', 'Draw back', 2.1, 3.5, 'inhale', 0.45, 'Breathe in and draw the fists back to the chest under control.'],
    ['reset', 'Fists at the chest', 3.5, 4.0, 'natural', 0.25, 'Stay tall; repeat.'],
  ],
  mistakes: [['Snapping the elbows straight', 'Stop just short of locking out.'], ['Shrugging as the arms reach', 'Keep the shoulders down.'], ['Leaning back', 'Sit tall; the trunk stays still.'], ['Flaring the elbows straight out', 'Elbows start about 45 degrees from the sides.']],
  kin: [['Press angle', 'Decline path, about 15-30 degrees below horizontal (clinical opinion)', ['welsch2005']], ['Elbow flexion', 'From about 100-120 degrees at the chest to nearly straight (clinical opinion)'], ['Hand path', 'A straight line out from beside the chest (clinical opinion)'], ['Tempo', 'About 1 s out, 0.4 s squeeze, 1.4 s back (clinical opinion)']],
  sources: ['welsch2005'],
  safety: { cautions: ['Use a stable chair without wheels.', 'Shoulder pain: keep the elbows closer to the sides (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Smaller range', 'One arm at a time'], regressions: ['Seated pec dec on a chair'], progressions: ['Band around the back', 'Light dumbbells', 'Wall or incline push-up'] },
  camera: 'side', planted: ['leg_r', 'leg_l'],
});
P.press(meta, { ang: -25 });
