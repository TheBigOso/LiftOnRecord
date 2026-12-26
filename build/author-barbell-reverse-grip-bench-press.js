// Barbell Reverse Grip Bench Press:
// flat barbell bench press with an underhand (supinated) grip, palms toward the face, thumbs pointing out, a little wider
// than the shoulders (60 cm between the handle centres). Feet planted, glutes on the seat, shoulder blades set. The bar
// lowers to the lower chest (22 cm toward the feet from the shoulder joints) with the elbows tucked about 20 degrees from
// the trunk, touches lightly and presses back up over the shoulders. Bilateral. Family b8-13.js press (underhand hands as
// author-barbell-incline-reverse-grip-press.js, on the flat bench).
const L = require('./lib');
const F = require('./families/b8-13');
const meta = require('./meta/barbell-reverse-grip-bench-press.json');
const GW = 60;
F.press(meta, { GW, grip: 'under', bottomDX: +(process.env.BDX ?? 22), flare: 20, dip: 40, wristTop: -10, rows: (set, i) => {
  set('Hand orientation', 'setup', 'Underhand: palms toward the face, thumbs pointing out'); set('Hand orientation', 'peak', `Held through the loop; elbows ${Math.round(require('./families/b3-chest').elbowFlare(i.Wb))}° from the trunk at the bottom`);
} });
