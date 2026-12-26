// Kettlebell Goblet Carry:
// one kettlebell held by the horns against the chest (goblet), elbows down,
// standing tall with the ribs down. Walk forward with short, controlled steps (a half step, full steps and a closing step,
// about 1.1 m), trunk upright and the bell pinned to the chest, then stand with the feet together; the loop restarts at
// the start mark. Planted feet use flat contacts; each step rolls the back foot onto its ball before it swings through.
// Bilateral. Built from the dumbbell farmers carry (b4-power gait) with the kettlebell horns hold of b7-10 goblet
// (build/families/b8-39.js).
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('dumbbell-farmers-carry', {
  id: 'kettlebell-goblet-carry', name: 'Kettlebell Goblet Carry', url: '',
  aliases: ['Goblet carry', 'Kettlebell goblet walk', 'Front-loaded kettlebell carry'],
  exercise: { equipment: ['Kettlebell'], bodyPart: 'Thighs and core (front-loaded carry)', secondaryBodyParts: ['Waist (core)', 'Upper back', 'Upper arms (biceps, isometric)', 'Forearms (grip)'],
    muscles: { target: ['core', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'spinal_extensors_r', 'spinal_extensors_l'], synergist: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'glute_med_r', 'glute_med_l', 'biceps_r', 'biceps_l', 'ant_deltoid_r', 'ant_deltoid_l', 'upper_traps_r', 'upper_traps_l'], stabilizer: ['obliques_r', 'obliques_l', 'forearm_flexors_r', 'forearm_flexors_l', 'calves_r', 'calves_l'] } },
  labels: ['Stand tall, kettlebell at the chest', 'Walk', 'Stop, feet together'],
  cues: [
    'Hold a kettlebell by the horns against your chest, elbows down and close, shoulders down, ribs down.',
    'Walk forward with short, even steps, heel to toe; keep the bell pinned to the chest and the trunk upright.',
    'Stop with the feet together, still tall; set the bell down with a squat, not a bend.',
  ],
  mistakes: [
    ['Leaning back to balance the bell', 'Stand tall with the ribs down and the glutes on.'],
    ['Bell drifting away from the chest', 'Keep the elbows down and the bell against the sternum.'],
    ['Shrugging', 'Shoulders down and back.'],
    ['Long, bouncing strides', 'Short, smooth steps.'],
    ['Holding the breath for the whole walk', 'Brace and breathe behind the brace.'],
  ],
  safety: { regressions: ['Lighter kettlebell, shorter distance.'], progressions: ['Heavier kettlebell.', 'Longer distance or time.', 'Goblet carry with a squat hold at each end.'] },
});
// make sure the muscle ids exist in the rig
{ const ids = new Set(require('./lib').rigDef.muscles.flatMap((m) => (m.id === 'core' ? ['core'] : [`${m.id}_r`, `${m.id}_l`]))); for (const k of Object.keys(meta.exercise.muscles)) meta.exercise.muscles[k] = meta.exercise.muscles[k].filter((x) => ids.has(x)); }
for (const s of ['r', 'l']) { B.actFrom(meta, `biceps_${s}`, 'core', 0.6); B.actFrom(meta, `ant_deltoid_${s}`, 'core', 0.5); }
B.saveMeta(meta);
const ex = D.rebase(D.runAuthor('dumbbell-farmers-carry'), meta);
ex.timeline = Object.assign({}, meta.timeline, { duration: ex.keyframes[ex.keyframes.length - 1].t });
B.gobletAll(ex, 'stand');
ex.props = [T.kbGoblet()];
ex.exercise.kinematics.forEach((k) => { if (/^Arms/.test(k.measure)) { k.setup = 'Kettlebell by the horns at the sternum, elbows down'; k.peak = 'Unchanged through the walk (the bell rides with the chest)'; } });
B.gateAll(ex, { planted: ex.checks.plantedContacts, holds: [{ type: 'goblet' }] });
