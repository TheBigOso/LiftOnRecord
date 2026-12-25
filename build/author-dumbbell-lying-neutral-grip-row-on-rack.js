// Dumbbell Lying Neutral Grip Row on Rack:
// a dumbbell seal row. Lying face down on a high flat bench (84 cm pad) set up inside a power rack, chest and
// thighs on the pad, chin past the end, legs straight. The dumbbells hang straight down with a neutral grip (palms
// facing); both are rowed with the elbows close to the sides until they reach the sides of the bench, squeeze, lower
// slowly. Bilateral. Family b8-21-back.js sealRow (b6-02 proneOnPad body + b3-back rowArm).
const S = require('./families/b8-21-back');
const meta = require('./meta/dumbbell-lying-neutral-grip-row-on-rack.json');
S.sealRow(meta, { padY: +(process.env.PAD ?? 84) });
