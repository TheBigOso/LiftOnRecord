// Barbell Bench Press Catch: a
// drop-and-catch bench press drill. Lying on a flat bench (glutes on the seat, upper back and head on the pad, shoulder
// blades set, feet planted), overhand grip 78 cm between the handle centres. From straight arms over the shoulders the bar
// is let fall quickly (about 0.55 s) toward the lower chest and caught hard 3 cm above it: it dips a few millimetres as the
// arms absorb it, is held still for a moment, then pressed back up over the shoulders. The hands never leave the bar (the
// bar is attached to the hands; a release-and-catch throw is not shown). Bilateral. Family b5-bbpress.js lyingPress +
// b7-11.js benchFinish.
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const L = require('./lib');
const meta = require('./meta/barbell-bench-press-catch.json');
const GW = 78, CATCH = 3;
const P = F.lyingPress(meta, { GW, bottomDX: 15, flare: 55, dip: 33, foreW: 1.2, wristBot: -20, wristTop: -10, touch: CATCH, settleDY: 0.8 });
K.benchFinish(meta, P, { GW, minBody: 1.0, rows: (set, i) => {
  set('Catch height', 'setup', `Fast drop: ${L.r1(P.ct[1] - P.cb[1])} cm in ${L.r1(P.T.b - P.T.h)} s`); set('Catch height', 'peak', `Caught ${CATCH} cm above the chest (dips 0.8 cm, then holds ${L.r1(P.T.p - P.T.b)} s); the bar comes no closer than ${i.sw.barBody} cm`);
} });
