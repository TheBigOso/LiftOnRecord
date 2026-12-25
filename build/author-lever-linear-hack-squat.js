// Machine Linear Hack Squat: squat on a plate-loaded linear
// hack squat (modelled with the hack squat sled, prop kind 'sled', type hack_squat): the carriage runs on straight, steeper
// rails (back pad reclined 20 degrees), the platform flat; shoulders under the pads, hands on the carriage handles, feet hip
// width. The body slides straight down the rails without tipping while the knees bend to about 100 degrees, then drives
// back up. Bilateral. Family build/families/gear-g3lower.js (hackSquat / hackAuthor).
const G = require('./families/gear-g3lower');
G.hackAuthor('lever-linear-hack-squat', { lean: 20, beta: 30, kBot: 100, pf: 0, stance: 14, toe: 10 });
