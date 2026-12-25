// Barbell Pin Close Grip Bench Press:
// close-grip flat bench press inside a power rack with the safety pins set so the bar rests 5 cm above the lower
// chest. Lying on the bench (glutes on the seat, upper back and head on the pad, shoulder blades set, feet planted);
// overhand grip about shoulder width (36 cm between the handle centres), elbows tucked about 22 degrees from the trunk.
// Each rep lowers under control onto the pins, settles there for a dead stop and presses back to straight arms. Bilateral.
// Family b5-bbpress.js lyingPress + b7-11.js benchFinish (as author-barbell-pin-bench-press-conventional-grip.js).
const L = require('./lib');
const { r1 } = L;
const EQ = require('./families/equip');
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const meta = require('./meta/barbell-pin-close-grip-bench-press.json');
const GW = 36, GAP = 5;
const P = F.lyingPress(meta, { GW, bottomDX: 16, flare: 22, dip: 38, foreW: 1.0, wristBot: -15, wristTop: -8, touch: GAP, settleDY: 0.3 });
const pinTop = r1(P.cb[1] - EQ.BAR.shaftR), safetyY = r1(pinTop - 2);
K.benchFinish(meta, P, { GW, props: (Px) => [EQ.rack({ x: r1(Px.cb[0]), depth: 70, width: 120, height: 210, hookY: Math.round(Px.ct[1] - 5), safetyY, id: 'power_rack' }).prop], rows: (set) => {
  set('Pin height', 'setup', `Pins set ${GAP} cm above the chest: their tops ${pinTop} cm above the floor (bench top ${P.B.top} cm)`); set('Pin height', 'peak', 'The bar settles on the pins for about 1 s each rep (dead stop)');
} });
