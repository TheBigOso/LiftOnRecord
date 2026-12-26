// Barbell Front Rack Rear Lunge:
// the bar in the front rack (across the front delts, in the fingers,
// elbows up); step the left foot straight back onto its ball, lower until the front (right) knee is about 90 degrees and
// the back knee is just above the floor, trunk upright, drive up through the front foot and step back in. Authored right
// leg working (the left steps back). Built from the bodyweight rear lunge author (planted front foot, rolling back foot)
// with the b5-extra front-rack arms solved once relative to the upper trunk, so the bar rides with the trunk.
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('bodyweight-rear-lunge', {
  id: 'barbell-front-rack-rear-lunge', name: 'Barbell Front Rack Rear Lunge', url: '',
  aliases: ['Barbell front rack reverse lunge', 'Front-loaded barbell reverse lunge', 'Front rack back lunge'],
  exercise: { equipment: ['Barbell', 'Squat rack (to unrack the bar)'], difficulty: 'Intermediate', laterality: 'Unilateral', authoredSide: 'right',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'ant_deltoid_r', 'ant_deltoid_l'] } },
  labels: ['Stand tall, bar in the front rack', 'Step back', 'Lower', 'Drive up and step in', 'Stand, reset'],
  cues: [
    'Unrack the bar into the front rack: across the front of the shoulders, in the fingers just outside the shoulders, elbows forward and up, chest tall.',
    'Step one foot straight back, about a long stride, and land on the ball of the foot; keep the elbows up.',
    'Lower straight down until the front knee is about 90 degrees and the back knee is just above the floor; trunk upright, weight on the front foot.',
    'Drive up through the whole front foot and step the back foot in beside it; breathe out as you rise.',
    'Stand tall, elbows up, reset the brace before the next rep.',
  ],
  mistakes: [
    ['Elbows dropping', 'Lift the elbows so the bar stays on the shoulders; drop them and the bar rolls forward.'],
    ['Leaning forward', 'Keep the chest up and the trunk upright; the front rack punishes a forward lean.'],
    ['Pushing off the back foot', 'Drive through the front foot; the back foot only balances.'],
    ['Back knee slamming down', 'Lower under control and stop just above the floor.'],
    ['Stepping onto a tightrope', 'Step back in line with the hip, feet hip-width apart, for a stable base.'],
  ],
  safety: { cautions: ['Unrack and rerack the bar in a squat rack with the safety arms set.', 'If balance is lost, step the back foot in and keep the bar on the shoulders, or dump it forward away from the feet with bumper plates.', 'Knee pain: shorten the depth (clinical opinion).', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], regressions: ['Bodyweight rear lunge.', 'Goblet reverse lunge.'], progressions: ['Heavier bar.', 'Deficit rear lunge (front foot on a low plate).'] },
});
const ex = G.rebase(G.runAuthor('bodyweight-rear-lunge'), meta);
const rack = G.frontRackAll(ex, 'stand');
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Front rack', setup: `Bar across the front delts in the fingers, ${Math.round(rack.width)} cm between the hands; elbows up and forward`, peak: 'Unchanged: the bar rides with the trunk', norm: 'Elbows high so the bar rests on the shoulders, not the wrists (common coaching)', sources: [] });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep, { grip: rack.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/, rest: /^(hand|thumb|forearm)_/ });
rep.rack = { cost: rack.cost, err: rack.gripErr };
if (rack.gripErr > 1.5) rep.bad.push('front rack hands off the bar');
G.finish(ex, rep, 'Barbell Front Rack Rear Lunge');
