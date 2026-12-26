// Barbell Seated Bradford Rocky Press:
// seated tall on the end of a flat 45 cm bench, feet flat and planted. Overhand grip wider than the shoulders
// (64 cm between the handle centres). The bar starts at the front of the shoulders, is pressed just high enough to clear
// the head (elbows stay bent), lowered behind the neck toward the upper traps, then pressed back over the head to the front:
// one front-to-back and back-to-front pass per rep, never locking out. b8-41.js bradford (half-ellipse bar path solved
// for head clearance; both hands on the bar via b5-bbpress.js armKey with continuity). Bilateral.
const W8 = require('./families/b8-41');
W8.bradford(require('./meta/barbell-seated-bradford-rocky-press.json'), { seated: true, GW: +(process.env.GW ?? 64), name: 'Barbell Seated Bradford Rocky Press' });
