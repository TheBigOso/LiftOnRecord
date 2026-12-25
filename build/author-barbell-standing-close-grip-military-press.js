// Barbell Standing Close Grip Military Press:
// standing tall, feet about hip width and planted, glutes and trunk braced. Overhand close grip, the hands about
// shoulder-joint width (40 cm between the handle centres), so the elbows sit well in front of the bar at the bottom. The bar
// starts at the front of the shoulders, is pressed past the face (head back a little, bar path pushed forward just enough to
// clear the chin and nose) to straight arms overhead with the bar over the shoulders and the head coming back through;
// short hold, slow lower. Shoulder blades rise and rotate up as the arms go overhead. b8-14.js standPress (the press of
// author-barbell-half-kneeling-shoulders-press.js on a standing base). Bilateral.
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-standing-close-grip-military-press.json');
const E = (k, v) => +(process.env[k] ?? v);
Z.standPress(meta, { name: 'Barbell Standing Close Grip Military Press', GW: E('GW', 40), stance: 11, bx: E('BX', 14), by: E('BY', 6), elbowDir: [0.55, -0.75, 0.3], rows: (set, i) => {
  set('Stance', 'setup', 'Feet about hip width (ankle centres 22 cm apart), knees straight but soft, glutes braced'); set('Stance', 'peak', 'Unchanged (feet planted, no knee dip)');
} });
