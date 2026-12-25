// Sled Wide Hack Squat: squat on a plate-loaded hack
// squat sled (prop kind 'sled', type hack_squat, src/gear/g3lower-sled.js) with a wide stance: the back on the carriage pad
// reclined 30 degrees, shoulders under the pads, hands on the carriage handles; the feet stand wider than the shoulders
// (ankle centres 40 cm apart) and turned out 18 degrees on the fixed platform, so the knees travel out over the toes. The
// body slides down the rails without tipping while the knees bend to about 100 degrees, then drives back up. Bilateral.
// Family build/families/gear-g3lower.js (hackSquat / hackAuthor).
const G = require('./families/gear-g3lower');
G.hackAuthor('sled-wide-hack-squat', { lean: 30, beta: 42, kBot: 100, pf: 10, stance: 20, toe: 18, kTop: 14 });
