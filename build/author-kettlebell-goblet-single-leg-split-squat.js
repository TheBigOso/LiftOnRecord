// Kettlebell Goblet Single Leg Split Squat:
// rear-foot-elevated (Bulgarian) split squat with a goblet hold. The
// top of the left foot rests on a flat bench behind, the right foot planted about a leg length ahead; one kettlebell held by
// the horns against the chest, elbows down. Drop the hips straight down until the front thigh is about parallel, then
// drive up through the front foot. Both feet planted. Right leg working (the player mirrors). Built from the dumbbell
// Bulgarian split squat (hips / b3-legs) with the kettlebell horns hold of b7-10 goblet (build/families/b8-39.js).
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('dumbbell-bulgarian-split-squat', {
  id: 'kettlebell-goblet-single-leg-split-squat', name: 'Kettlebell Goblet Single Leg Split Squat', url: '',
  aliases: ['Kettlebell goblet Bulgarian split squat', 'Goblet rear-foot-elevated split squat', 'Kettlebell goblet single-leg squat, rear foot on a bench'],
  exercise: { equipment: ['Kettlebell', 'Flat bench'] },
  labels: ['Set up, kettlebell at the chest', 'Lower', 'Bottom: front thigh about parallel', 'Drive up', 'Top, reset'],
  cues: [
    'Rear foot laces-down on a bench behind you, front foot about a leg length ahead. Hold a kettlebell by the horns against your chest, elbows down.',
    'Breathe in and drop the hips straight down, front knee tracking over the toes, chest tall.',
    'Front thigh about parallel, rear knee just above the floor; kettlebell stays pinned to the chest.',
    'Breathe out and drive up through the whole front foot.',
    'Stand tall over the front leg; repeat, then switch legs.',
  ],
  mistakes: [
    ['Pushing off the back foot', 'The back foot only balances; drive through the front foot.'],
    ['Front foot too close to the bench', 'Step out far enough that the front shin stays fairly vertical at the bottom.'],
    ['Kettlebell pulling the chest forward', 'Keep it pinned to the sternum, elbows down.'],
    ['Front knee caving in', 'Keep the knee over the middle toes.'],
    ['Hips twisting', 'Keep the pelvis square to the front.'],
  ],
  safety: { regressions: ['Rear foot on the floor (split squat).', 'Lighter kettlebell or body weight.'], progressions: ['Heavier kettlebell.', 'Pause 2 s at the bottom.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-bulgarian-split-squat'), meta);
B.gobletAll(ex, Object.keys(ex.poses)[0]);
ex.props = [...ex.props.filter((p) => p.kind !== 'dumbbell'), T.kbGoblet()];
B.gateAll(ex, { planted: ex.checks.plantedContacts, holds: [{ type: 'goblet' }] });
