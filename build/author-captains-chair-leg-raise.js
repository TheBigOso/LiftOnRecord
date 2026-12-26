// Captain's Chair Leg Raise:
// captain's chair (gear pack dip_station variant 'captain', fitted to the body), back on the pad, forearms on the rests,
// hands on the handles (planted, world-locked). Legs: knees-to-chest; the pelvis tilts back at the top under a still upper trunk.
// Built by g3-benches.captain. Bilateral.
const meta = require('./meta/captains-chair-leg-raise.json');
module.exports = { ex: require('./families/g3-benches').captain(meta, { legs: 'bent' }) };
