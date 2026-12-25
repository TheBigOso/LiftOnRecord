// Machine Seated Squat:
// a seated-start squat machine (drawn with the hack-squat sled, prop kind 'sled', type
// hack_squat): the back on a strongly reclined pad (about 50 degrees from vertical) with the shoulder pads over the
// shoulders, feet on a platform tilted toes-up in front, hands on the carriage handles. From the legs nearly straight the
// carriage slides down until the athlete is almost sitting (knees about 105 degrees), pause, then drive back up. The
// recline keeps the hips open and the knees in charge. Bilateral. Families build/families/gear-g3lower.js (hackAuthor) and
// b8-32.js (hackFamily).
const F = require('./families/b8-32');
F.hackFamily({
  id: 'lever-seated-squat', name: 'Machine Seated Squat', aliases: ['Seated squat machine', 'Reclined machine squat', 'Plate-loaded seated squat'],
  ref: F.gv(22796, 'lever-seated-squat', 'Machine Seated Squat'), equipment: ['Seated squat machine (reclined back pad and shoulder pads on a carriage, angled foot platform)'],
  setupText: 'Sit back into the reclined pad with the shoulders under the pads, feet hip width on the platform, hands on the handles; press up until the legs are nearly straight.',
  downText: 'Brace and let the carriage slide down until you are almost sitting, back flat on the pad.',
  backNorm: 'Back on a strongly reclined pad, about 50 degrees from vertical (machine design)',
  kneeNorm: 'Down to about 100-110 degrees of knee flexion (common coaching)', band: [100, 115],
  opt: { lean: 50, beta: 50, kBot: 106, pf: 18, stance: 14, toe: 10 },
});
