// Machine Single Leg Squat on Hack Squat Machine:
// a plate-loaded hack squat (prop kind 'sled', type hack_squat; back
// pad reclined about 30 degrees, shoulders under the pads, hands on the handles). Only the right foot is on the platform,
// near its middle; the left leg is held up and forward off the platform, knee bent, and rides along with the carriage. The
// body slides down the rails on the right leg until the knee bends to about 95 degrees, then drives back up. Authored on
// the right leg (the player mirrors). Families build/families/gear-g3lower.js (hackAuthor) and b8-32.js (hackFamily with
// the free left leg).
const F = require('./families/b8-32');
F.hackFamily({
  id: 'lever-single-leg-squat-on-hack-squat-machine', name: 'Machine Single Leg Squat on Hack Squat Machine', aliases: ['Single-leg hack squat', 'One-leg machine hack squat', 'Unilateral hack squat'],
  ref: F.gv(21856, 'lever-single-leg-squat-on-hack-squat-machine', 'Machine Single Leg Squat on Hack Squat Machine'), equipment: ['Hack squat machine (plate loaded)'], bodyPart: 'Hips (glutes)', secondary: ['Thighs (quadriceps)'],
  single: true, topLabel: 'Top, one leg',
  setupText: 'Back on the pad, shoulders under the pads, right foot in the middle of the platform; lift the left foot off and hold the leg bent in front; hands on the handles.',
  downText: 'Brace and slide down on the right leg, knee tracking over the toes, the left foot staying off the platform.',
  upText: 'Breathe out and drive through the right foot back to the top.',
  kneeNorm: 'Down to about 90-100 degrees of knee flexion on the working leg (common coaching)', band: [88, 102],
  extraMistakes: [['Pushing off with the free foot', 'Keep the free foot clear of the platform the whole set.']],
  opt: { lean: 30, beta: 40, kBot: 95, pf: 10, stance: 8, toe: 8 },
  free: { dHip: 30, knee: 75 },
});
