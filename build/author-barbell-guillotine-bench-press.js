// Barbell Guillotine Bench Press: the
// neck press. Flat bench, feet planted; wide overhand grip (90 cm between the handle centres). The bar lowers toward the
// base of the neck with the elbows flared out to the sides (upper arms about 85 degrees from the trunk), stopping a few
// centimetres above the throat (it never touches), then presses straight back up over the shoulders. Light load and a
// spotter (safety notes). Bilateral. Family b8-13.js press with the touch point over the neck.
const F = require('./families/b8-13');
const meta = require('./meta/barbell-guillotine-bench-press.json');
F.press(meta, { GW: 90, bottomDX: +(process.env.BDX ?? -9), flare: +(process.env.FL ?? 85), dip: 10, foreW: 1.2, touch: +(process.env.TOUCH ?? 3.5), chestSkip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_/, minBody: 2 });
