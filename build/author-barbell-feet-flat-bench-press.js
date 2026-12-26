// Barbell Feet Flat Bench Press:
// flat barbell bench press with the whole foot flat on the floor and no heel lift: the feet sit further forward than in
// the regular bench press set-up (knees bent about 70 degrees, feet 60 cm apart), glutes on the seat, upper back and head
// on the pad, shoulder blades set. Overhand grip, 78 cm between the handle centres; the bar lowers to the lower chest with
// the elbows about 55 degrees from the trunk, touches lightly and presses back up over the shoulders. Feet planted with
// leg contacts. Bilateral. Family b5-bbpress.js lyingPress (with a b3-chest benchBase) + b7-11.js benchFinish.
const L = require('./lib');
const C = require('./families/b3-chest');
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const meta = require('./meta/barbell-feet-flat-bench-press.json');
const GW = 78, KNEE = +(process.env.KNEE ?? 70), FZ = 30;
const base = C.benchBase(0, { knee: KNEE, footZ: FZ });
const P = F.lyingPress(meta, { GW, bottomDX: 16, flare: 55, dip: 35, foreW: 1.2, wristBot: -20, wristTop: -10, base });
K.benchFinish(meta, P, { GW, rows: (set) => {
  set('Knee flexion', 'setup', `${K.d(L.R.measures(P.W0).knee ?? 0)} knee angle, feet flat ${2 * FZ} cm apart and ${L.r1(P.foot[0] - P.W0.knee_r.p[0])} cm in front of the knees`); set('Knee flexion', 'peak', 'Unchanged: heels stay down (feet planted)');
} });
