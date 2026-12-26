// Smith Staggered Stance Deadlift: the B-stance
// (kickstand) Romanian deadlift of the authored module dumbbell-staggered-stance-romanian-deadlift (right foot flat and
// working, left foot back on the ball steadying) turned into a Smith machine move (build/families/gear-g3lower.js smithify,
// mode 'arms'): the rail line is fitted to the hands' path (incline clamped to 8 degrees), and every dense key is corrected
// so the hands' midpoint sits on the rail line with the grip width held constant (the arms re-solved onto the line). The
// overhand grip in front of the thighs comes from the base. Authored on the right side (the player mirrors it).
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'smith-staggered-stance-deadlift', name: 'Smith Staggered Stance Deadlift', base: 'dumbbell-staggered-stance-romanian-deadlift',
  url: '',
  aliases: ['Smith machine B-stance Romanian deadlift', 'Smith kickstand deadlift', 'Smith staggered-stance RDL'],
  set: {
    'exercise.bodyPart': 'Hips', 'exercise.equipment': ['Smith machine'],
    'exercise.prescription.load': 'Smith bar load is user-chosen: pick a weight you can move with a flat back for every rep, with 1-3 reps in reserve.',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Set the safety stops just under the lowest bar position; unhook and rehook the bar with a small turn of the wrists.', 'The rails fix the bar path: stand so the bar runs close to the legs, and do not force range.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Low-back pain: shorten the range and keep the spine neutral; seek advice if pain persists.'],
    'exercise.safety.regressions': ['Smith Romanian deadlift (both feet flat).', 'Dumbbell staggered-stance Romanian deadlift.', 'Hip hinge with a dowel.'],
    'exercise.safety.progressions': ['Heavier bar.', 'Smith single-leg deadlift.'],
  },
  cues: ['Stand under the Smith bar with the right foot flat and the left foot back, toes about level with the right heel, heel up. Overhand grip just outside the thighs; unhook the bar and stand tall, most of the weight on the right foot.', 'Push the hips back, keep the back flat and let the bar slide down the front of the legs along the rails; the back leg just steadies you.', null, 'Drive the right hip forward to stand tall, bar close to the legs.', 'Stand tall without leaning back; repeat, then switch legs.'],
  extraKin: [['Bar path', 'Fixed by the Smith rails close to the legs (common coaching)', []]],
});
const G = require('./families/gear-g3lower');
G.smithAuthor('smith-staggered-stance-deadlift', 'dumbbell-staggered-stance-romanian-deadlift', { mode: 'arms', fail: { barBody: -0.5 } });
