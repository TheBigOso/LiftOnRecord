// Leg Drop Pulse. Supine on a
// mat, arms by the sides palms down (planted hands), straight legs vertical over the hips. Lower both legs together to
// about 30 degrees from the floor, make three small up-down pulses there, raise the legs back to vertical. The pelvis
// and upper back stay on the mat. Built on core-a (supine base, straight-leg setter).
const L = require('./lib');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/leg-drop-pulse.json');

const { pose: base, HC } = K.supineHands({ kneeFlex: 0 });
const LEG = { knee: 3, dorsi: -25 };
const at = (deg) => C.setLegs(base, Object.assign({ deg }, LEG));
const LOW = 30, AMP = 8;
const poses = { up: at(86), mid: at(58), low: at(LOW), hi: at(LOW + AMP) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const pt = (T.pulse.end - T.pulse.start) / 6;
const keyframes = K.keysFrom([['up', 0], ['up', T.lower.start], ['mid', (T.lower.start + T.lower.end) / 2], ['low', T.lower.end],
  ['hi', T.pulse.start + pt], ['low', T.pulse.start + 2 * pt], ['hi', T.pulse.start + 3 * pt], ['low', T.pulse.start + 4 * pt], ['hi', T.pulse.start + 5 * pt], ['low', T.pulse.end],
  ['mid', (T.raise.start + T.raise.end) / 2], ['up', T.raise.end], ['up', T.top.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
K.finish('leg-drop-pulse', ex, { fns: { legs: (W) => C.legFromFloor(W, 'r'), heel: (W) => C.minOf(W, ['foot_r', 'calf_r']) }, extra: (rep) => [rep.heel[0] < 2 && 'heels touch the mat'] });
