// Machine Vertical Squat:
// a vertical squat machine (drawn with the hack-squat sled, prop kind 'sled', type
// hack_squat): shoulders under the pads and the back against an almost upright pad, the carriage running on steep, nearly
// vertical rails over a flat foot platform; hands on the carriage handles, feet about hip width a little ahead of the hips.
// The body slides straight down without tipping until the knees bend to about 100 degrees, then drives back up. The
// trunk stays nearly vertical, so the movement looks like an upright front-squat path with the load on the shoulders.
// Bilateral. Families build/families/gear-g3lower.js (hackAuthor) and b8-32.js (hackFamily: meta, checks).
const F = require('./families/b8-32');
F.hackFamily({
  id: 'lever-vertical-squat', name: 'Machine Vertical Squat', aliases: ['Vertical squat machine', 'Machine V-squat (upright)', 'Upright plate-loaded squat machine'],
  ref: F.gv(13746, 'lever-vertical-squat', 'Machine Vertical Squat'), equipment: ['Vertical squat machine (shoulder pads on a carriage, near-vertical rails, foot platform)'],
  setupText: 'Stand on the platform with the shoulders under the pads and the back against the upright pad, feet hip width a little ahead of the hips, hands on the handles, knees soft.',
  downText: 'Brace and sit straight down; the trunk stays upright against the pad while the knees bend.',
  backNorm: 'Trunk almost upright against the pad; near-vertical rails (machine design)',
  opt: { lean: 8, beta: 22, kBot: 100, pf: 0, stance: 14, toe: 10 },
});
