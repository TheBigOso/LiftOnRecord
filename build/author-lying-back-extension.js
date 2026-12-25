// Lying Back Extension: prone on a
// mat, legs straight, hands lifted beside the shoulders with the elbows bent back (the hand position of g3-benches floorExt's
// band variant, without the band). Lift the head and chest a few centimetres by spine extension, hold briefly, lower.
// Built by g3-benches.floorExt (prone pose of author-superman.js; pelvis fixed, the chest lifts). Bilateral.
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('lying-back-extension');
const ex = require('./families/g3-benches').floorExt(meta, { arms: 'shoulders', kf: [['rest', 0], ['rest', 0.8], ['up1', 1.15], ['up2', 1.5], ['top', 1.8], ['topHold', 2.6], ['up2', 3.1], ['up1', 3.6], ['rest', 4.1], ['rest', 5.1]] });
K.measureFit(ex, 'trunkFlexion', 3);
require('./lib').write(ex);
module.exports = { ex };
