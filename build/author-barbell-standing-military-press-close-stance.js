// Barbell Standing Military Press (close stance):
// the strict standing barbell military press with the feet close together (ankle centres 12 cm apart,
// toes nearly straight), which narrows the base and makes the trunk and hips work harder to stay still. Overhand grip just
// outside the shoulders (58 cm between the handle centres). The bar starts at the front of the shoulders, is pressed past
// the face (head back a little) to straight arms overhead with the bar over the shoulders; short hold, slow lower.
// Shoulder blades rise and rotate up. b8-14.js standPress (the press of author-barbell-half-kneeling-shoulders-press.js on
// a standing base). Bilateral.
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-standing-military-press-close-stance.json');
const E = (k, v) => +(process.env[k] ?? v);
Z.standPress(meta, { name: 'Barbell Standing Military Press (close stance)', GW: E('GW', 58), stance: 6, toeOut: 3, drop: 0.4, bx: E('BX', 13), by: E('BY', 7), rows: (set) => {
  set('Stance', 'setup', 'Feet close together (ankle centres 12 cm apart), toes nearly straight, knees straight but soft'); set('Stance', 'peak', 'Unchanged (feet planted, no lean or knee dip)');
} });
