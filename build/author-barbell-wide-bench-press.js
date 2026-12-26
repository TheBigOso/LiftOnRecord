// Barbell Wide Bench Press: flat
// barbell bench press with a wide overhand grip (92 cm between the handle centres, about twice the rig's shoulder-joint
// width) so the forearms stay about vertical over the elbows at the bottom. Feet planted, glutes on the seat, shoulder
// blades set. The bar lowers to the mid chest (12 cm toward the feet from the shoulder joints) with the elbows about 70
// degrees from the trunk, touches lightly and presses back up over the shoulders; the wide grip shortens the bar travel.
// Bilateral. Family b8-13.js press.
const F = require('./families/b8-13');
const meta = require('./meta/barbell-wide-bench-press.json');
F.press(meta, { GW: +(process.env.GW ?? 92), bottomDX: 12, flare: +(process.env.FL ?? 70), dip: 25, foreW: 1.2 });
