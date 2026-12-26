// Barbell Standing Bradford Press:
// standing tall, feet about hip width and planted, knees soft. Overhand grip wider than the shoulders (64 cm
// between the handle centres). The bar starts at the front of the shoulders, is pressed just high enough to clear the head
// (elbows stay bent), lowered behind the neck toward the upper traps, then pressed back over the head to the front, never
// locking out. b8-41.js bradford (half-ellipse bar path solved for head clearance; both hands on the bar via
// b5-bbpress.js armKey with continuity) on the b3-curls.js standing base. Bilateral.
const W8 = require('./families/b8-41');
W8.bradford(require('./meta/barbell-standing-bradford-press.json'), { seated: false, GW: +(process.env.GW ?? 64), name: 'Barbell Standing Bradford Press' });
