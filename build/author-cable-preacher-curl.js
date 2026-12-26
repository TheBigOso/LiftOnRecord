// Cable Preacher Curl:
// seated at a 45-degree preacher bench facing a low pulley on the pad line, straight cable bar in an underhand grip 42 cm wide, both upper arms on the pad; curl to forearms vertical, lower to nearly straight. Bilateral.
// Built by g3-benches.preacher (seated base and pad fit of author-barbell-preacher-curl.js; the hand swings about the
// elbow pinned on the pad).
const meta = require('./meta/cable-preacher-curl.json');
const L = require('./lib');
const ex = require('./families/g3-benches').preacher(meta, { item: 'cable-bar', grip: 'under' });
// GYM-242: close the grip. The player wraps a thumb round a held bar only on a hand with arm IK weight, and only then moves
// the hand onto the solved (mirrored, so level) grip point. Each gripping hand gets an arm contact whose chain is only the
// hand tip, with its target at the wrist: the solved arm, wrist and grip stay exactly as authored, the thumb closes round
// the handle and both hands sit at the same height. The held item sits in the curled fingers (attach.offset in the hand
// frame: toward the fingers, out of the palm, little-finger side) instead of the heel of the palm.
const gripHands = (e, sides = ['r', 'l'], offset = [9.5, 3, 0]) => {
  const legs = e.contacts.filter((c) => !/^arm_/.test(c.id));
  for (const s of sides) e.contacts.push({ id: `arm_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand grip`, chain: [`handtip_${s}`, `handtip_${s}`, `handtip_${s}`], pole: [0, 1, 0] });
  for (const k in e.poses) { const W = L.fk(e.poses[k], legs); e.poses[k].ik = e.poses[k].ik || {}; for (const s of sides) e.poses[k].ik[`arm_${s}`] = { target: W[`wrist_${s}`].p.map((v) => +v.toFixed(2)), weight: 1 }; }
  for (const p of e.props) if (p.attach && p.attach.joint && /^wrist_/.test(p.attach.joint)) p.attach.offset = offset;
  return L.write(e);
};
console.log('  grip:', gripHands(ex));
module.exports = { ex };
