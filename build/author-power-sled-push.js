// Power Sled Push: pushing a plate-loaded power sled
// (prop kind 'sled', type power_sled, style push; src/gear/g3lower-sled.js) across the floor. The body leans far forward
// (root pitched 62 degrees, trunk about 57 degrees from vertical, so about 33 degrees above level; GYM-242) with the
// knees well bent (about 40 degrees, near 60 in the swing), hands on the sled's upright poles at a constant height just
// below the shoulders and an arm's length ahead, arms straight; short driving steps (b4-power.js gait: a half step, full 45 cm steps and a closing step, each back
// foot rolling onto its ball). The sled follows the hands' midpoint along the floor; the loop restarts at the start mark.
// 0.73 s per step makes the clip 5.0 s, the length of the meta timeline. Bilateral. Family gear-g3lower.js sledWalk.
const G = require('./families/gear-g3lower');
G.sledWalk('power-sled-push', { style: 'push', step: 45, period: 0.73, pitch: -62, knee: 40, fwd: 49, handY: 95 });
