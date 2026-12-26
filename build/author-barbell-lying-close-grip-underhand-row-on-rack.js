// Barbell Lying Close Grip Underhand Row on Rack:
// lying face down on a high flat bench (88 cm pad) set inside a power rack, chest and thighs on the
// pad, chin past the end, legs straight; underhand grip (palms toward the head, right thumb out) a little inside shoulder
// width (34 cm between the handle centres). Each rep starts with the bar resting on the rack's safety pins under straight
// arms, rows it up with the elbows close to the sides driving back toward the hips until it touches the underside of the
// bench below the lower chest, squeezes, lowers slowly and sets it back on the pins. Only the arms and the shoulder
// blades move. b6-02.js proneRow (the author-barbell-lying-row-on-rack.js set-up with an underhand close grip). Bilateral.
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-lying-close-grip-underhand-row-on-rack.json');
const ENV = (k, d) => +(process.env[k] ?? d);
W6.proneRow(meta, { name: 'Barbell Lying Close Grip Underhand Row on Rack', padY: ENV('PAD', 88), gw: ENV('GW', 34), thumb: [0, 0, 1], topDX: ENV('TDX', -14), elbow: [ENV('EU', -20), ENV('EZ', 9)], pins: true, slack: ENV('SL', -1), pron: ENV('PR', 40), FS: [0, 0.015, 0.03, 0.05, 0.065, 0.08, 0.095, 0.11, 0.13, 0.15, 0.18, 0.22, 0.26, 0.3, 0.37, 0.45, 0.52, 0.6, 0.7, 0.8, 0.9, 1] });
