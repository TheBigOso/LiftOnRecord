// Barbell Decline Wide Grip Press:
// bench press on a 20-degree decline bench (gear pack decline_bench) with a free barbell. Lying with the head at
// the low end, knees bent about 90 degrees with the feet hooked under the ankle roller near the high end (planted
// contacts), shoulder blades drawn back (b8-14.js declineBase: the set-up of author-smith-decline-bench-press.js without the
// Smith machine). Wide overhand grip, 90 cm between the handle centres (about twice the shoulder-joint width). From straight
// arms over the shoulders the bar lowers to touch the lower chest (elbows about 70 degrees from the trunk at the bottom)
// and is pressed back up. Bar path and arm keys from b5-bbpress.js lyingPress on the decline base; stands at the head end
// (b7-11.js benchFinish). Bilateral.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const C3 = require('./families/b3-chest');
const H = require('./families/hips');
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-decline-wide-grip-press.json');
const GW = +(process.env.GW ?? 90);
const L0 = Z.declineBase({ angle: 20 });
const P = F.lyingPress(meta, { GW, bottomDX: +(process.env.BDX ?? 12), topDX: 2, flare: +(process.env.FLARE ?? 70), dip: 25, foreW: 1.0, wristBot: -15, wristTop: -8, base: L0 });
K.benchFinish(meta, P, { GW, rows: (set, i) => {
  set('Bench angle', 'setup', `${L0.angle}° decline, head at the low end`); set('Bench angle', 'peak', 'Upper back and head on the board (rig shapes)');
  set('Elbow flare', 'setup', 'Arms reaching up to the bar'); set('Elbow flare', 'peak', `≈${Math.round(C3.elbowFlare(i.Wb))}° from the trunk at the bottom (wide grip)`);
  set('Legs', 'setup', `Knees ≈${Math.round(H.kneeOf(L0.W0, 'r'))}°, feet under the roller`); set('Legs', 'peak', 'Unchanged (feet planted)');
  set('Bar path', 'setup', `Top: over the shoulder joints, ${r1(P.ct[1] - L0.B.top)} cm above the board`);
} });
