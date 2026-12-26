// Barbell Pin Bench Press Conventional grip:
// flat bench press inside a power rack, the safety pins set so the bar rests 5 cm above the lower chest. Lying
// on the bench (glutes on the seat, upper back and head on the pad, shoulder blades set, feet planted); conventional
// overhand grip, 78 cm between the handle centres. Each rep starts from straight arms over the shoulders, lowers under
// control onto the pins, settles there for a dead stop (the bar sinks onto the pins a few mm), then presses back up. The
// pins run front to back at the rack uprights (60 cm either side of the midline), under the bar's inner shaft. Bilateral.
// Family b5-bbpress.js lyingPress + b7-11.js benchFinish.
const L = require('./lib');
const { r1 } = L;
const EQ = require('./families/equip');
const F = require('./families/b5-bbpress');
const K = require('./families/b7-11');
const meta = require('./meta/barbell-pin-bench-press-conventional-grip.json');
const GW = 78, GAP = +(process.env.GAP ?? 5);
const P = F.lyingPress(meta, { GW, bottomDX: 16, flare: 55, dip: 35, foreW: 1.2, wristBot: -20, wristTop: -10, touch: GAP, settleDY: 0.3 });
// pins: the bar's shaft rests on top of the safeties at the bottom (safety box 4 cm tall, centred on safetyY)
const pinTop = r1(P.cb[1] - EQ.BAR.shaftR), safetyY = r1(pinTop - 2);
K.benchFinish(meta, P, { GW, props: (Px) => [EQ.rack({ x: r1(Px.cb[0]), depth: 70, width: 120, height: 210, hookY: Math.round(Px.ct[1] - 5), safetyY, id: 'power_rack' }).prop], rows: (set) => {
  set('Pin height', 'setup', `Pins set ${GAP} cm above the chest: their tops ${pinTop} cm above the floor (bench top ${P.B.top} cm)`); set('Pin height', 'peak', 'The bar settles on the pins for about 1 s each rep (dead stop)');
} });
