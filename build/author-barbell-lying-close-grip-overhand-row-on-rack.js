// Barbell Lying Close Grip Overhand Row on Rack:
// lying face down on a high flat bench (88 cm pad) set inside a power rack, chest and thighs on the pad,
// chin past the end, legs straight; overhand grip with the hands close together (32 cm between the handle centres, inside
// shoulder width). Each rep starts with the bar on the rack's safety pins under straight arms, rows it up with the elbows
// driving back close to the sides of the bench until it touches the underside of the bench below the lower chest,
// squeezes, lowers slowly and sets it back on the pins. Only the arms and the shoulder blades move. b6-02.js proneRow, as
// author-barbell-lying-row-on-rack.js with the close grip. Bilateral.
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-lying-close-grip-overhand-row-on-rack.json');
const ENV = (k, d) => +(process.env[k] ?? d);
W6.proneRow(meta, { name: 'Barbell Lying Close Grip Overhand Row on Rack', padY: ENV('PAD', 88), gw: ENV('GW', 32), topDX: ENV('TDX', -12), elbow: [ENV('EU', -18), ENV('EZ', 4)], pins: true, slack: ENV('SL', -1), pron: ENV('PR', 150), benchW: ENV('BW', 22) });
