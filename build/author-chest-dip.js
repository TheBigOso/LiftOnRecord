// Chest Dip:
// parallel bars, forward lean growing from about 10 to 30 degrees, knees bent, elbows a little out; lower to upper arms about parallel, press up.
// Built by g3-benches.dips (generalized from author-triceps-dip.js: hands planted on the parallel bars, each key solves
// the root for a shoulder height and trunk lean). Bilateral. GYM-242: tilt 55 turns on gear-benches.dipHands' wrap (palms
// down on top of the bars, hands closed round them); the grip helper prop makes the player close the hands.
const L = require('./lib');
const GB = require('./families/gear-benches');
const meta = require('./meta/chest-dip.json');
const ex = require('./families/g3-benches').dips(meta, { lean0: 10, lean1: 30, dx1: 24, hip: 20, knee: 85, pole: 0.8, tilt: 55, leanNote: 'forward lean: chest emphasis' });
ex.props.push(GB.dipHands(GB.dipStation({ x: 0 }), { tilt: 55 }).grip);
L.write(ex);
module.exports = { ex };
