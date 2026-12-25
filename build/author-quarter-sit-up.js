// Quarter Sit-up: a partial
// sit-up with the hands sliding up the thighs. Supine on a mat, knees bent about 90 degrees, feet flat (planted), hands
// resting on the thighs. Curl the head and shoulders up and roll the trunk about a quarter of the way up while the hands
// slide toward the knees; pause; lower slowly. The buttocks and feet stay down. Built on the b7-37 sit-up frame (spine
// curl plus a small pelvis roll about the buttocks, legs refitted to the planted feet).
const L = require('./lib');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/quarter-sit-up.json');

const S = K.situpFrame({ curl: { l5: 3, t12: 20, t6: 15 }, pitch: 12, neck: 26 });
let errMax = 0; const errs = [];
const hands = (p, u) => { const q = K.handsOverThighs(p, 0.12 + 0.48 * u, 8.5, S.contacts); errMax = Math.max(errMax, q.__err); errs.push([u, q.__err]); delete q.__err; return q; };
const poses = { lie: S.at(0, hands), up1: S.at(0.45, hands), top: S.at(1, hands), hold: S.at(1.04, hands), down1: S.at(0.5, hands) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = K.keysFrom([['lie', 0], ['lie', T.up.start], ['up1', (T.up.start + T.up.end) / 2], ['top', T.up.end], ['hold', T.pause.end], ['down1', (T.down.start + T.down.end) / 2], ['lie', T.down.end], ['lie', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, S.contacts);
K.finish('quarter-sit-up', ex, { lo: 4, hi: 4, fns: { upper: (W) => C.upperFromFloor(W), trunk: (W) => C.trunkFromFloor(W), butt: S.butt, handThigh: (W) => C.minOf(W, ['hand_r']) }, extra: [errMax > 2.5 && `hands miss the thighs by ${errMax}`] });
console.log('  hand err', JSON.stringify(errs));
