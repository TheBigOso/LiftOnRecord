// Barbell Stiff Leg Good Morning:
// a standing good morning with the barbell across the upper back (high
// bar) and the knees kept almost straight: feet about hip width, push the hips back and tip the trunk forward with a flat
// back until it is close to level, then drive the hips forward to stand tall. Bilateral. Built from the safety bar good
// morning author (b3-back hinge balanced over mid-foot, planted feet) run with nearly straight knees, the safety bar
// replaced by a straight barbell and the arms re-solved onto it (b5-bbsquat backBar, one solve relative to the upper trunk).
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('safety-bar-good-morning', {
  id: 'barbell-stiff-leg-good-morning', name: 'Barbell Stiff Leg Good Morning', url: '',
  aliases: ['Barbell good morning (straight legs)', 'Stiff-legged good morning', 'Standing barbell good morning', 'Straight-leg good morning'],
  exercise: { equipment: ['Barbell', 'Squat rack (to unrack the bar)'], difficulty: 'Intermediate', bodyPart: 'Hips',
    muscles: { target: ['hamstrings_r', 'hamstrings_l', 'glute_max_r', 'glute_max_l', 'spinal_extensors_r', 'spinal_extensors_l'], synergist: ['adductors_r', 'adductors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l', 'quads_r', 'quads_l'], lengthened: ['hamstrings_r', 'hamstrings_l'] } },
  labels: ['Standing, bar on the upper back'],
  cues: [
    'Bar on the upper back (on the traps, not the neck), hands just outside the shoulders, elbows down. Feet hip width, knees straight but not locked, brace.',
    'Push the hips back and tip the trunk forward with a flat back; the knees stay almost straight, so the stretch is felt in the hamstrings.',
    'Stop when the trunk is close to level or the back starts to round; pause.',
    'Drive the hips forward and stand tall, squeezing the glutes; breathe out at the top.',
    'Re-brace and go again.',
  ],
  mistakes: [
    ['Rounding the back', 'Stop the hinge where the back stays flat; reduce the range or the load.'],
    ['Bending the knees into a squat', 'Keep a fixed, slight knee bend; the hips move back, not down.'],
    ['Bar rolling onto the neck', 'Squeeze the shoulder blades together and hold the bar firmly on the traps.'],
    ['Weight on the toes', 'Keep the weight over the middle of the feet as the hips go back.'],
    ['Going too heavy', 'The good morning loads the lower back at long leverage; start very light.'],
  ],
  safety: { cautions: ['Start with an empty bar: the lever arm on the lower back is long.', 'Unrack and rerack in a squat rack with the safety arms set at about hip height when bent over.', 'Avoid with acute low back pain or a disc injury unless cleared by a clinician.', 'Stop if sharp pain, numbness or tingling down the legs occurs.'], regressions: ['Bodyweight good morning (hands behind the head).', 'Dumbbell good morning.', 'Romanian deadlift.'], progressions: ['Heavier bar in small steps.', 'Pause at the bottom.', 'Seated good morning.'] },
});
const ex = G.rebase(G.runAuthor('safety-bar-good-morning', { K: 7 }), meta);
const g = G.backBarAll(ex);
// muscle notes inherited from the safety bar source: reword for the straight bar
const NOTE_FIX = [[/under a bar that sits further forward than a straight bar/, 'under the bar on the upper back'], [/Shelf for the padded yoke\./, 'Shelf for the bar on the upper back.'], [/Hold the handles down in front\./, 'Help the hands pin the bar to the upper back.']];
for (const k of Object.keys(ex.exercise.muscleNotes || {})) for (const [re, to] of NOTE_FIX) ex.exercise.muscleNotes[k] = ex.exercise.muscleNotes[k].replace(re, to);
// backBarAll only drops wrist-held props: also drop the source safety squat bar (attached to the trunk) so one bar remains
ex.props = ex.props.filter((p) => p.id !== 'safety_bar' && !(p.params && /^ssb/.test(p.params.shape || '')));
if (ex.props.filter((p) => p.kind === 'barbell').length !== 1) throw new Error('expected exactly one barbell prop');
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Bar position', setup: 'High bar on the upper traps, 80 cm grip (handle centres)', peak: 'Unchanged: the bar rides with the trunk', norm: 'Bar on the upper back, not the neck (common coaching)', sources: [] });
G.measureRange(ex, meta, { pad: 8 });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/, rest: /^$/ });
rep.grip = +g.st.worst.toFixed(2); if (g.st.worst > 0.5) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Stiff Leg Good Morning');
