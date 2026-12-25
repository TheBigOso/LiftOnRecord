// Barbell Front Step Up:
// a step-up onto a box of about knee height with the barbell in the front rack (across the
// front delts, in the fingers, elbows up). Place the whole right foot on the box, drive through it to stand tall on the box,
// step the left foot down behind under control, then the right. Authored right leg leading. Built from the step-up author
// (planted feet, rolling back foot, box) with the b5-extra front-rack arms solved once relative to the upper trunk.
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('step-up', {
  id: 'barbell-front-step-up', name: 'Barbell Front Step Up', url: '',
  aliases: ['Barbell front rack step-up', 'Front-loaded barbell step-up', 'Front squat grip step-up'],
  exercise: { equipment: ['Barbell', 'Box (about 40 cm)', 'Squat rack (to unrack the bar)'], difficulty: 'Intermediate',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'ant_deltoid_r', 'ant_deltoid_l'] } },
  labels: ['Stand facing the box, bar in the front rack'],
  cues: [
    'Stand tall facing the box with the bar in the front rack: across the front of the shoulders, in the fingers, elbows forward and up.',
    'Place the whole right foot on the box, knee over the middle of the foot; keep the elbows up.',
    'Breathe out and drive through the right heel to stand up, chest tall; let the left foot follow without pushing hard off the floor.',
    'Stand tall on the box, hips and knees straight, bar still on the shoulders.',
    'Breathe in and step the left foot down behind you slowly; the right leg does the lowering.',
    'Bring the right foot down beside the left.',
    'Reset the rack position and repeat on the same leg, then switch legs.',
  ],
  mistakes: [
    ['Elbows dropping', 'Keep the elbows up so the bar stays on the shoulders.'],
    ['Pushing off the floor with the back foot', 'Keep the back foot light; the lead leg does the work.'],
    ['Lead knee caving inward', 'Keep the knee over the 2nd-3rd toe.'],
    ['Leaning forward over the box', 'Stay tall; the front rack needs an upright trunk.'],
    ['Dropping down off the box', 'Lower under control; the lead leg bends to let the back foot reach the floor.'],
  ],
  safety: { cautions: ['Use a stable box that cannot slide or tip.', 'Start light: a missed step with a bar on the shoulders is hard to save; use bumper plates and dump the bar forward if balance is lost.', 'Unrack and rerack the bar in a squat rack.', 'Stop if sharp pain, numbness or giving-way occurs.'], regressions: ['Bodyweight step-up.', 'Goblet step-up.', 'Lower box.'], progressions: ['Heavier bar.', 'Higher box (up to knee height).', 'Slower lowering (3 s).'] },
});
const ex = G.rebase(G.runAuthor('step-up'), meta);
const rack = G.frontRackAll(ex, 'stand');
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Front rack', setup: `Bar across the front delts in the fingers, ${Math.round(rack.width)} cm between the hands; elbows up and forward`, peak: 'Unchanged: the bar rides with the trunk', norm: 'Elbows high so the bar rests on the shoulders (common coaching)', sources: [] });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep, { grip: rack.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/, rest: /^(hand|thumb|forearm)_/ });
if (rack.gripErr > 1.5) rep.bad.push('front rack hands off the bar');
G.finish(ex, rep, 'Barbell Front Step Up');
