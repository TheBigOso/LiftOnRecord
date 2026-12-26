// Negative Crunch: an
// eccentric partial sit-up. Start partly up, knees bent, feet flat (planted), arms reaching forward over the thighs,
// trunk about 45 degrees from the mat. Roll down slowly for about 3 s, low back first, until the shoulder blades nearly
// touch the mat; pause; curl back up to the top in about a second. Built on the b7-37 sit-up frame (spine curl plus a
// pelvis roll about the buttocks, legs refitted to the planted feet); hands kept over the thighs, reaching forward.
const L = require('./lib');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/negative-crunch.json');

const S = K.situpFrame({ curl: { l5: 8, t12: 24, t6: 18 }, pitch: 32, neck: 26 });
const errs = [];
const hands = (p, u) => { const q = K.handsOverThighs(p, 0.05 + 0.75 * u, 13, S.contacts); errs.push([u, q.__err]); delete q.__err; return q; };
const poses = { top: S.at(1, hands), d1: S.at(0.72, hands), d2: S.at(0.45, hands), bottom: S.at(0.12, hands), bHold: S.at(0.11, hands), u1: S.at(0.55, hands) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const lw = T.lower, dl = lw.end - lw.start;
const keyframes = K.keysFrom([['top', 0], ['top', lw.start], ['d1', lw.start + dl * 0.33], ['d2', lw.start + dl * 0.66], ['bottom', lw.end], ['bHold', T.bottom.end], ['u1', (T.up.start + T.up.end) / 2], ['top', T.up.end], ['top', T.top.end]]);
const ex = C.buildModule(meta, poses, keyframes, S.contacts);
const errMax = Math.max(...errs.map((e) => e[1]));
K.finish('negative-crunch', ex, { lo: 4, hi: 4, fns: { upper: (W) => C.upperFromFloor(W), trunk: (W) => C.trunkFromFloor(W), butt: S.butt, scap: (W) => C.minOf(W, ['traps_r', 'traps_l', 'chest']) }, extra: [errMax > 2.5 && `hands miss by ${errMax}`] });
console.log('  hand err', JSON.stringify(errs));
