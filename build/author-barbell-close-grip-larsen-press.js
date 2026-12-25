// Barbell Close Grip Larsen Press:
// close-grip bench press with no leg drive. Lying flat with the glutes near the end of the seat, upper back and
// head on the pad, legs held straight out and off the floor (no foot contacts; the legs stay still; b4-benchpress
// larsenBase). Overhand grip about shoulder width (36 cm between the handle centres); the bar lowers to the lower chest with
// the elbows tucked about 25 degrees from the trunk, pauses lightly on it and presses back up over the shoulders.
// Bench-press stands at the head end. Bilateral. Family b5-bbpress.js lyingPress (larsen base) + b7-11.js benchFinish.
const L = require('./lib');
const { V, r1 } = L;
const P4 = require('./families/b4-benchpress');
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const meta = require('./meta/barbell-close-grip-larsen-press.json');
const GW = 36;
const lying = P4.larsenBase({ hipX: +(process.env.HIPX ?? 34), hipExt: +(process.env.HIPEXT ?? -12) });
const W0 = L.fk(lying.base, []);
const P = F.lyingPress(meta, { GW, bottomDX: 16, flare: 22, dip: 38, foreW: 1.0, wristBot: -15, wristTop: -8, base: Object.assign({ foot: null }, lying) });
K.benchFinish(meta, P, { GW, planted: [], rows: (set) => {
  const thigh = V.sub(W0.knee_r.p, W0.hip_r.p), tilt = Math.asin(-thigh[1] / V.len(thigh)) / L.R.DEG;
  set('Leg position', 'setup', `Legs straight, ${K.d(tilt)} below horizontal, heels ${r1(W0.ankle_r.p[1] - 5)} cm off the floor`); set('Leg position', 'peak', 'Unchanged: no foot contact and no leg drive');
} });
