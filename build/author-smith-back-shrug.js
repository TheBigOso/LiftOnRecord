// Smith Back Shrug: standing tall in front of the
// Smith bar with the bar behind the thighs, overhand grip about shoulder width (68 cm between the bar grips, just outside the hips, palms facing
// back), arms long. The shoulders rise straight up toward the ears (clavicle elevation about 20 degrees, shoulder blades drawn back), hold, and lower
// slowly; the elbows stay straight and the bar slides up and down the backs of the thighs on vertical rails. Feet planted.
// Bilateral. Family b8-01.js behindShrug (b5-bbsquat behindBar arms, smithified with gear-g3lower.js, mode 'arms').
const X = require('./families/b8-01');
X.meta({
  id: 'smith-back-shrug', name: 'Smith Back Shrug', base: 'dumbbell-shrug',
  url: '',
  aliases: ['Smith machine behind-the-back shrug', 'Smith behind-back shrug', 'Smith rear shrug'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'camera.default': 'back',
    'exercise.muscleNotes.rhomboids_midtrap_r': 'Hold the shoulder blades slightly back; the behind-the-back bar keeps them from rolling forward.',
    'exercise.muscleNotes.rhomboids_midtrap_l': 'Hold the shoulder blades slightly back; the behind-the-back bar keeps them from rolling forward.',
  },
  cues: ['Stand tall with your back to the Smith bar, bar behind the thighs, overhand grip about shoulder width, arms long; turn the bar off the pegs.', 'Breathe out and lift the shoulders straight up toward the ears; the bar slides up the backs of the thighs.', 'Pause at the top for a second; arms stay straight.', 'Breathe in and lower slowly to a full stretch.', 'Stay tall and repeat; after the set turn the bar back onto the pegs.'],
  mistakes: [['Rolling the shoulders in circles', 'Lift straight up and lower straight down.'], ['Bending the elbows to help', 'Keep the arms long; only the shoulders move.'], ['Leaning forward away from the bar', 'Stand tall with the bar brushing the backs of the thighs.'], ['Poking the head forward', 'Keep the chin level and the neck long.']],
  extraKin: [['Grip width', 'Overhand, about shoulder width (common coaching)'], ['Bar path', 'Fixed by the rails: straight up and down behind the thighs (machine design)']],
});
X.behindShrug('smith-back-shrug', { GW: 68, elevTop: 20 });
