// Machine Pure Rear Kick: standing on the left leg in a
// quarter squat with the chest forward about 25 degrees, hands on the hips, the right sole against the foot pad of a
// standing rear kick machine (prop kind 'lever_machine', one lever arm behind the athlete). From the knee bent under the
// hip the right foot drives the pad back until the thigh is about 15 degrees behind vertical, pause, and return under
// control. The motion is the authored standing balance glute kickback; the pivot is fitted to the sole's path and each
// key's right knee is nudged a little so the pad stays exactly on the sole. Authored on the right leg.
// Family build/families/b7-02.js footLever.
const F = require('./families/b7-02');
const L = require('./lib');
F.footLever('lever-pure-rear-kick', 'resistance-band-standing-balance-glute-kickback', { fit: { x: [-40, 60], y: [-40, 80] }, keepProps: /^$/, gate: { maxOffArc: 1.5 },
  edit: (ex, { M, rep, piv, Rr, nudge }) => { F.kinRow(ex, 'Lever', `Foot pad on the right sole; pivot (${piv[0]}, ${piv[1]} cm), arm ${L.r1(Rr)} cm`, `Lever swings ${L.r1(rep.arms.arm_r.range[1] - rep.arms.arm_r.range[0])}°; pad within ${rep.arms.arm_r.offArc} cm of the sole (knee nudged at most ${nudge.toFixed(1)}°)`); } });
