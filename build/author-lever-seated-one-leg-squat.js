// Machine Seated One Leg Squat:
// the seated squat machine of author-lever-seated-squat.js (hack-squat
// sled drawn with a strongly reclined back pad, shoulder pads, angled foot platform) worked one leg at a time: the right
// foot in the middle of the platform, the left leg held up off the platform with the knee bent. From the right leg nearly
// straight the carriage slides down until the knee bends to about 100 degrees, then drives back up. Authored on the right
// leg (the player mirrors). Families gear-g3lower.js (hackAuthor), b8-32.js (hackFamily, free left leg).
const F = require('./families/b8-32');
F.hackFamily({
  id: 'lever-seated-one-leg-squat', name: 'Machine Seated One Leg Squat', aliases: ['Seated single-leg machine squat', 'One-leg seated squat machine', 'Reclined machine single-leg squat'],
  ref: F.gv(3437, 'lever-seated-one-leg-squat', 'Machine Seated One Leg Squat', 'animated-gifs'), equipment: ['Seated squat machine (reclined back pad and shoulder pads on a carriage, angled foot platform)'],
  single: true, topLabel: 'Top, one leg',
  setupText: 'Sit back into the reclined pad with the shoulders under the pads, right foot in the middle of the platform, left leg lifted and bent; hands on the handles, right leg nearly straight.',
  downText: 'Brace and let the carriage slide down on the right leg until you are almost sitting.',
  upText: 'Breathe out and drive through the right foot back to the top.',
  backNorm: 'Back on a strongly reclined pad, about 50 degrees from vertical (machine design)',
  kneeNorm: 'Down to about 95-105 degrees of knee flexion on the working leg (common coaching)', band: [95, 108],
  extraMistakes: [['Pushing off with the free foot', 'Keep the free foot clear of the platform the whole set.']],
  opt: { lean: 50, beta: 50, kBot: 100, pf: 18, stance: 8, toe: 8 },
  free: { dHip: 30, knee: 95 },
});
