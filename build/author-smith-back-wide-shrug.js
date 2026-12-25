// Smith Back Wide Shrug: the behind-the-back
// Smith shrug with a wide overhand grip (78 cm between the bar grips, well outside the hips): standing tall with the bar
// behind the thighs, arms long, the shoulders rise straight up (clavicle elevation about 22 degrees), hold, and lower
// slowly; vertical rails behind the legs. Feet planted. Bilateral. Family b8-01.js behindShrug.
const X = require('./families/b8-01');
X.meta({
  id: 'smith-back-wide-shrug', name: 'Smith Back Wide Shrug', base: 'dumbbell-shrug',
  url: '',
  aliases: ['Smith machine wide-grip behind-the-back shrug', 'Smith wide behind-back shrug'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'camera.default': 'back',
    'exercise.muscleNotes.upper_traps_r': 'Elevate the shoulder girdle; the arms hang a little out to the sides with the wide grip (Pizzari 2014 found about 30 degrees of abduction raised trapezius activity).',
    'exercise.muscleNotes.upper_traps_l': 'Elevate the shoulder girdle; the arms hang a little out to the sides with the wide grip (Pizzari 2014 found about 30 degrees of abduction raised trapezius activity).',
  },
  cues: ['Stand tall with your back to the Smith bar, bar behind the thighs, overhand grip well outside the hips, arms long; turn the bar off the pegs.', 'Breathe out and lift the shoulders straight up toward the ears; the bar slides up the backs of the thighs.', 'Pause at the top for a second; arms stay straight.', 'Breathe in and lower slowly to a full stretch.', 'Stay tall and repeat; after the set turn the bar back onto the pegs.'],
  mistakes: [['Rolling the shoulders in circles', 'Lift straight up and lower straight down.'], ['Bending the elbows to help', 'Keep the arms long; only the shoulders move.'], ['Grip so wide the shoulders feel pinched', 'Bring the hands in until the shoulders move freely.'], ['Poking the head forward', 'Keep the chin level and the neck long.']],
  extraKin: [['Grip width', 'Wide overhand, well outside the hips (common coaching); arms about 20-30 degrees out from the sides (Pizzari 2014 abduction variation)', ['pizzari2014']], ['Bar path', 'Fixed by the rails: straight up and down behind the thighs (machine design)']],
});
X.behindShrug('smith-back-wide-shrug', { GW: 78, elevTop: 22, protract: -15 });
