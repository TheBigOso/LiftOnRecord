// Glute Ham Single Leg Hyperextension:
// back extension on a glute-ham developer with one foot hooked. Face down, the right sole on the foot plate
// (planted), the left leg held straight a little behind it, upper thighs on the round pad, arms crossed on the chest.
// Hinge down at the hips to about 75 degrees and rise back to a straight body. Authored on the right leg (the player
// mirrors). Built by build/families/b8-61.js ghd (mode 'ext', oneLeg).
const meta = require('./meta/glute-ham-single-leg-hyperextension.json');
module.exports = { ex: require('./families/b8-61').ghd(meta, { mode: 'ext', oneLeg: true }) };
