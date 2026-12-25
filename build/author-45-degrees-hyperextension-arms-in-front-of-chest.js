// 45 Degrees Hyperextension (arms in front of chest): 45-degree
// back extension bench (gear pack hyperextension_bench), soles on the foot plate under the heel roller, legs straight,
// thighs on the hip pad just below the hip crease. Arms: cross. The trunk hinges down to nearly vertical and rises back
// to the leg line. Built by g3-benches.hyper45 (same body and pad fit as author-hyperextension.js). Bilateral.
const meta = require('./meta/45-degrees-hyperextension-arms-in-front-of-chest.json');
module.exports = { ex: require('./families/g3-benches').hyper45(meta, { arms: 'cross' }) };
