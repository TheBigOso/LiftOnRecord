// Machine Seated Wide Squat:
// the seated squat machine of author-lever-seated-squat.js (hack-squat sled drawn with a
// strongly reclined back pad) with a wide stance, toes turned out about 25 degrees, so the adductors and glutes share
// more of the work. From the legs nearly straight the carriage slides down until the knees bend to about 100 degrees, the
// knees tracking out over the toes, then drive back up. Bilateral. Families gear-g3lower.js (hackAuthor), b8-32.js.
const F = require('./families/b8-32');
F.hackFamily({
  id: 'lever-seated-wide-squat', name: 'Machine Seated Wide Squat', aliases: ['Wide-stance seated squat machine', 'Seated machine sumo squat', 'Reclined machine wide squat'],
  ref: F.gv(22816, 'lever-seated-wide-squat', 'Machine Seated Wide Squat'), equipment: ['Seated squat machine (reclined back pad and shoulder pads on a carriage, angled foot platform)'],
  secondary: ['Thighs (adductors)', 'Hips (glutes)'],
  notes: { adductors: 'Work harder in the wide stance: extend the hips and steady the knees.', glute_max: 'Extend the hips; the wide, turned-out stance shares more of the work.' },
  setupText: 'Sit back into the reclined pad with the shoulders under the pads, feet wide on the platform with the toes turned out, hands on the handles; legs nearly straight.',
  downText: 'Brace and let the carriage slide down, pushing the knees out over the toes.',
  backNorm: 'Back on a strongly reclined pad, about 50 degrees from vertical (machine design)',
  footNorm: 'Wide stance, toes out about 20-30 degrees, knees tracking over the toes (common coaching; Escamilla 1998 compared squat and leg press knee loads)',
  kneeNorm: 'Down to about 95-105 degrees of knee flexion (common coaching)', band: [95, 110],
  opt: { lean: 50, beta: 50, kBot: 100, pf: 18, stance: 20, toe: 25, kTop: 14 },
});
