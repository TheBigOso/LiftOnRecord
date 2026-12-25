// Lying Floor 6 Inch Hold.
// Supine on a mat, arms by the sides palms down (planted hands), legs straight and together. Lift both heels about
// 15 cm (6 inches) off the mat and hold them still with the low back down, breathing steadily (small settles of a
// centimetre or so), then lower. The head and upper back stay down. Built on core-a (supine base, straight-leg setter).
const L = require('./lib');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/lying-floor-6-inch-hold.json');

const { pose: base, HC } = K.supineHands({ kneeFlex: 0 });
const LEG = { knee: 2, dorsi: -28 };
const heel = (h) => C.setLegs(base, Object.assign({ heel: h }, LEG));
const poses = { rest: C.setLegs(base, { heel: 0.2, knee: 2, dorsi: -22 }), half: heel(8), hold: heel(15), inB: heel(14), outB: heel(16) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const h = T.hold, d = (h.end - h.start) / 6;
const keyframes = K.keysFrom([['rest', 0], ['rest', T.lift.start], ['half', (T.lift.start + T.lift.end) / 2], ['hold', T.lift.end],
  ['inB', h.start + d], ['outB', h.start + 2 * d], ['inB', h.start + 3 * d], ['outB', h.start + 4 * d], ['inB', h.start + 5 * d], ['hold', h.end],
  ['half', (T.lower.start + T.lower.end) / 2], ['rest', T.lower.end], ['rest', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
const Wh = L.fk(poses.hold, HC);
K.finish('lying-floor-6-inch-hold', ex, { lo: 4, hi: 4, fns: { heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'foot_l', 'calf_l']) } });
console.log('  hold heel', C.minOf(Wh, ['foot_r', 'calf_r']).toFixed(1), 'hip', poses.hold.ch.hip_r.flex);
