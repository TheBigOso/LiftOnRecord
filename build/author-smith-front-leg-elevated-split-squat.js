// Smith Front Leg Elevated Split Squat: the authored
// free-barbell module barbell-front-foot-elevated-split-squat (right foot on a 15 cm step, left foot back on its ball, bar
// on the upper traps) turned into a Smith machine move (build/families/gear-g3lower.js smithify, mode 'root'): the rail
// line is fitted to the bar path (incline clamped to 8 degrees) and every dense key moves the whole body (the feet stay on
// their targets) so the bar sits on the rail line. Same timing, stance and depth as the base otherwise. Authored on the
// right side (the player mirrors it).
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'smith-front-leg-elevated-split-squat', name: 'Smith Front Leg Elevated Split Squat', base: 'barbell-front-foot-elevated-split-squat',
  url: '',
  aliases: ['Smith machine front-foot-elevated split squat', 'Smith FFE split squat', 'Smith deficit split squat'],
  set: {
    'exercise.equipment': ['Smith machine', 'Low step (about 15 cm)'],
    'exercise.safety.cautions': ['Set the safety stops just under the lowest bar position; unhook and rehook the bar with a small turn of the wrists.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'Set the step so it cannot slide.', 'The deficit takes the back knee very low: build depth over several sessions.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Smith split squat (both feet on the floor).', 'Bodyweight front-foot-elevated split squat.'],
    'exercise.safety.progressions': ['Heavier bar.', 'Higher step (up to about 20 cm).', 'Barbell front-foot-elevated split squat (free bar).'],
  },
  cues: ['Step under the Smith bar and set it on the upper traps, hands just outside the shoulders. Unhook it, then put the whole right foot on a low step and the left foot back on its ball, feet hip width apart sideways.', 'Brace and drop the hips straight down along the rails; the front knee travels forward over the toes and the chest stays up under the bar.', null, null, null],
  extraKin: [['Bar path', 'Fixed by the Smith rails over the middle of the stance (common coaching)', []]],
});
const G = require('./families/gear-g3lower');
G.smithAuthor('smith-front-leg-elevated-split-squat', 'barbell-front-foot-elevated-split-squat', { mode: 'root', skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
