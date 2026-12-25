// Kettlebell Contralateral Reverse Lunge:
// standing tall, one kettlebell held by the handle in the left
// hand at the side (contralateral: opposite the working front leg), the right arm hanging free. Step the left foot
// straight back onto the ball of the foot and drop the back knee toward the floor, front (right) knee over the foot, then
// drive through the front heel and step back in. The offset load makes the front hip's glute medius and the trunk work
// to stay level. Right front leg authored (the player mirrors). Built from the bodyweight rear lunge author (step path,
// planted contacts) with the hands off the hips, arms hanging, and a kettlebell in the left hand (build/families/b7-09.js).
const L = require('./lib');
const D = require('./families/b7-09');

const meta = D.mkMeta('bodyweight-rear-lunge', {
  id: 'kettlebell-contralateral-reverse-lunge', name: 'Kettlebell Contralateral Reverse Lunge', url: '',
  aliases: ['Kettlebell offset reverse lunge', 'Single kettlebell reverse lunge, opposite hand', 'Contralateral-loaded rear lunge'],
  exercise: { equipment: ['Kettlebell'], laterality: 'Unilateral (right front leg authored, bell in the left hand; switch sides)', authoredSide: 'right',
    muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'quads_l', 'glute_max_l'], stabilizer: ['glute_med_r', 'obliques_r', 'obliques_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_l', 'upper_traps_l'] } },
  cues: [
    'Stand tall, feet hip width, a kettlebell in the left hand at your side, the right arm relaxed.',
    'Shift onto the right foot and step the left foot straight back, landing on the ball of the foot.',
    'Breathe in and drop the back knee toward the floor, front knee over the foot; shoulders stay level.',
    'Breathe out, drive through the front heel and bring the back foot in to stand.',
    'Stand tall and reset; switch the bell to the other hand to train the other leg.',
  ],
  mistakes: [
    ['Leaning toward the kettlebell', 'Keep the shoulders and hips level; brace the trunk.'],
    ['Front knee caving in', 'Push the front knee out over the middle of the foot (the offset load pulls it in).'],
    ['Short step (front heel lifts)', 'Step far enough back that the front shin stays fairly upright.'],
    ['Pushing off the back foot', 'Drive up through the front heel.'],
    ['Back knee slamming down', 'Lower under control and hover just off the floor.'],
  ],
  safety: { cautions: ['Knee pain: shorten the range and keep the front knee over the foot (clinical opinion).', 'Balance: start light and step back slowly.'], regressions: ['Bodyweight reverse lunge.', 'Hold a support with the free hand.'], progressions: ['Heavier kettlebell.', 'Pause at the bottom.'] },
});
for (const id of ['quads_l', 'glute_max_l']) if (meta.activation[id]) meta.activation[id] = meta.activation[id].map(([t, v]) => [t, +(v * 0.6).toFixed(2)]);
const T = (meta.activation.quads_r || meta.activation.core).map(([t]) => t);
const curve = (a) => T.map((t) => [t, a]);
Object.assign(meta.activation, { obliques_r: curve(0.3), obliques_l: curve(0.2), forearm_flexors_l: curve(0.4), upper_traps_l: curve(0.25) });
for (const k of Object.keys(meta.activation)) if (/_l$/.test(k) && !Object.values(meta.exercise.muscles).flat().includes(k)) delete meta.activation[k];
const ex = D.rebase(D.runAuthor('bodyweight-rear-lunge'), meta);
const ABD = +(process.env.ABD ?? 14);
const hang = { shoulder: { plane: 0, elev: ABD, axial: 0 }, elbow: { flex: 8 }, wrist: { pron: 85, flex: 0, dev: 0 }, sc: { protract: 0, elevate: 0 } };
D.setArmAll(ex, 'l', hang); D.setArmAll(ex, 'r', Object.assign({}, hang, { shoulder: { plane: 10, elev: 8, axial: 0 } }));
ex.props = [D.kb('l', 'kb')];
const rep = D.check(ex, { planted: ex.checks.plantedContacts, kbs: [{ side: 'l' }] });
D.finish(ex, rep, 'Kettlebell Contralateral Reverse Lunge');
