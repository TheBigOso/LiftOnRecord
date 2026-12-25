// Cable Incline Single Arm Y Raise with Back Support: seated back on an adjustable bench set to about
// 55 degrees (back and head on the pad, feet planted: leg contacts) facing low pulleys at the foot end; the right arm (authored right; the player mirrors it), the left hand resting by the seat;
// a D-handle in each working hand. From beside the thighs the arm rises forward and up into a Y about 30 degrees out from the trunk line,
// palms forward and thumbs up, elbow soft, then lowers along the same path. Family build/families/b7-06.js (yRaise).
const K = require('./families/b7-06');

const ID = 'cable-incline-single-arm-y-raise-with-back-support';
const meta = K.writeMeta(K.yRaiseSpec({ id: ID, name: 'Cable Incline Single Arm Y Raise with Back Support', url: '', two: false, strap: false }));
const { ex, rep } = K.yRaise({ meta, id: ID, two: false, strap: false });
console.log(K.summary('Cable Incline Single Arm Y Raise with Back Support', ex, rep));
